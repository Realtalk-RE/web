#!/usr/bin/env node
/**
 * Downloads FBI crime counts for every law enforcement agency (FBI Crime Data Explorer API) and
 * adds them up by county, for the market research build (scripts/research/build.mjs).
 *
 *   node scripts/research/crime.mjs            # resume: only asks for agencies not yet saved
 *   node scripts/research/crime.mjs --refresh  # start over
 *
 * Needs DATA_GOV_API_KEY in .env (free key from https://api.data.gov/signup/). There's no bulk
 * file, so it asks about each agency (about 18,000, twice each: violent and property crime).
 * Each answer is saved in .cache/research/fbi/, so it can stop and pick up again. When it
 * finishes it writes .cache/research/crime-by-county.json, which build.mjs reads.
 *
 * The window is the latest 12 months the FBI has. An agency counts when it reported at least
 * MIN_MONTHS of them; its total is scaled to a full year.
 */
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE = join(ROOT, '.cache', 'research');
const DIR = join(CACHE, 'fbi');
const OUT = join(CACHE, 'crime-by-county.json');
const API = 'https://api.usa.gov/crime/fbi/cde';
const REFRESH = process.argv.includes('--refresh');
const PARALLEL = 2;
/** At most one request every GAP_MS across all workers (about 2 a second). Faster got blocked. */
const GAP_MS = 500;
/** When the FBI refuses (blocked or down), wait this long, up to BLOCK_TRIES times. */
const BLOCK_WAIT_MS = 10 * 60_000;
const BLOCK_TRIES = 12;
const MIN_MONTHS = 6;
const KINDS = ['violent-crime', 'property-crime'];

const STATES =
	'AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(
		' '
	);

try {
	process.loadEnvFile(join(ROOT, '.env'));
} catch {
	// no .env
}
const KEY = process.env.DATA_GOV_API_KEY;
if (!KEY) {
	console.error('DATA_GOV_API_KEY is missing from .env (free key: https://api.data.gov/signup/)');
	process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const exists = (p) =>
	stat(p).then(
		() => true,
		() => false
	);

let nextAt = 0;
async function turn() {
	const now = Date.now();
	const at = Math.max(now, nextAt);
	nextAt = at + GAP_MS;
	if (at > now) await sleep(at - now);
}

/**
 * GET with the key, paced to GAP_MS. A refusal (403, 429, 5xx, network) waits BLOCK_WAIT_MS and
 * tries again, so a temporary block pauses the download instead of ending it.
 */
async function get(path) {
	for (let attempt = 0; ; attempt++) {
		await turn();
		const sep = path.includes('?') ? '&' : '?';
		let res;
		try {
			res = await fetch(`${API}${path}${sep}API_KEY=${KEY}`);
		} catch {
			res = null;
		}
		if (res?.ok) return res.json();
		if (res && (res.status === 404 || res.status === 400)) return null;
		if (attempt >= BLOCK_TRIES) throw new Error(`${res?.status ?? 'network'} for ${path}`);
		console.log(
			`  FBI answered ${res?.status ?? 'nothing'}; waiting ${BLOCK_WAIT_MS / 60_000} min (${new Date().toLocaleTimeString()})`
		);
		nextAt = Date.now() + BLOCK_WAIT_MS;
		await sleep(BLOCK_WAIT_MS);
	}
}

/** "MM-YYYY" for the latest 12 months the FBI has data for (saved, so a resume keeps it). */
async function window() {
	const file = join(DIR, 'window.json');
	if (await exists(file)) return JSON.parse(await readFile(file, 'utf8'));
	const span = await askWindow();
	await writeFile(file, JSON.stringify(span));
	return span;
}

async function askWindow() {
	const sample = await get('/summarized/state/GA/violent-crime?from=01-2025&to=12-2025');
	const [m, y] = sample.cde_properties.max_data_date.UCR.split('/').map(Number);
	const end = { m, y };
	const start = m === 12 ? { m: 1, y } : { m: m + 1, y: y - 1 };
	const fmt = ({ m, y }) => `${String(m).padStart(2, '0')}-${y}`;
	return { from: fmt(start), to: fmt(end) };
}

/** "LaSalle County" or the FBI's "LA SALLE" → "LASALLE" (same as build.mjs's countyKey). */
const countyKey = (name) =>
	name
		.toUpperCase()
		.replace(/ (COUNTY|PARISH|BOROUGH|CENSUS AREA|MUNICIPALITY|CITY AND BOROUGH)$/, '')
		.replace(/[^A-Z]/g, '');

/** "ST|COUNTYKEY" for every county inside a metro or micro area (from build.mjs's download). */
async function marketCounties() {
	const file = join(CACHE, 'cbsa-est2025.csv');
	if (!(await exists(file))) return null;
	const out = new Set();
	for (const line of (await readFile(file, 'utf8')).split(/\r?\n/).slice(1)) {
		const m = line.match(/^\d+,\d*,\d{5},"([^"]+)"/);
		if (!m) continue;
		const [county, st] = m[1].split(/,\s*/);
		out.add(`${st}|${countyKey(county)}`);
	}
	return out;
}

/** Every agency in a county that's part of a market (all of them if that list is missing). */
async function agencies() {
	const keep = await marketCounties();
	const all = [];
	for (const st of STATES) {
		const file = join(DIR, `agencies-${st}.json`);
		let body;
		if (await exists(file)) body = JSON.parse(await readFile(file, 'utf8'));
		else {
			body = (await get(`/agency/byStateAbbr/${st}`)) ?? {};
			await writeFile(file, JSON.stringify(body));
		}
		for (const list of Object.values(body))
			for (const a of list) {
				const county = (a.counties ?? '').split(',')[0].trim();
				if (!keep || keep.has(`${st}|${countyKey(county)}`)) all.push(a);
			}
	}
	return all;
}

/** { months, offenses, population } for one agency and kind, or null if it reported too little. */
function summarize(body, name) {
	const counts = body?.offenses?.actuals?.[`${name} Offenses`];
	const pops = body?.populations?.population?.[name];
	if (!counts || !pops) return null;
	const reported = Object.entries(counts).filter(([, v]) => typeof v === 'number');
	if (reported.length < MIN_MONTHS) return null;
	const total = reported.reduce((n, [, v]) => n + v, 0);
	const population = Math.max(...Object.values(pops).filter((v) => typeof v === 'number'), 0);
	return {
		months: reported.length,
		offenses: (total * 12) / reported.length,
		population
	};
}

async function main() {
	if (REFRESH) await rm(DIR, { recursive: true, force: true });
	await mkdir(DIR, { recursive: true });
	const span = await window();
	console.log(`FBI crime, ${span.from} to ${span.to}`);
	const list = await agencies();
	console.log(`${list.length} agencies`);

	let done = 0;
	let started = Date.now();
	const queue = [...list];
	async function worker() {
		while (queue.length) {
			const a = queue.shift();
			const file = join(DIR, `${a.ori}.json`);
			if (await exists(file)) {
				done++;
				continue;
			}
			const out = {};
			for (const kind of KINDS) {
				const body = await get(
					`/summarized/agency/${a.ori}/${kind}?from=${span.from}&to=${span.to}`
				);
				out[kind] = summarize(body, a.agency_name);
			}
			await writeFile(file, JSON.stringify(out));
			done++;
			if (done % 250 === 0) {
				const rate = done / ((Date.now() - started) / 1000);
				const left = Math.round((list.length - done) / Math.max(rate, 0.01) / 60);
				console.log(`  ${done} of ${list.length} agencies (about ${left} min left)`);
			}
		}
	}
	started = Date.now();
	await Promise.all(Array.from({ length: PARALLEL }, worker));

	// Add up by county (an agency in several counties counts toward the first one listed).
	const byCounty = {};
	for (const a of list) {
		const file = join(DIR, `${a.ori}.json`);
		if (!(await exists(file))) continue;
		const saved = JSON.parse(await readFile(file, 'utf8'));
		const v = saved['violent-crime'];
		const p = saved['property-crime'];
		if (!v || !p || !v.population) continue;
		const county = (a.counties ?? '').split(',')[0].trim();
		if (!county) continue;
		const key = `${a.state_abbr}|${county.toUpperCase()}`;
		const c = (byCounty[key] ??= { violent: 0, property: 0, population: 0, agencies: 0 });
		c.violent += v.offenses;
		c.property += p.offenses;
		c.population += v.population;
		c.agencies++;
	}
	await writeFile(OUT, JSON.stringify({ from: span.from, to: span.to, counties: byCounty }));
	const files = (await readdir(DIR)).filter((f) => !f.startsWith('agencies-')).length;
	console.log(
		`Saved ${files} agencies; ${Object.keys(byCounty).length} counties → ${OUT.replace(ROOT + '/', '')}`
	);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
