#!/usr/bin/env node
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE = join(ROOT, '.cache', 'research', 'schools');
const MARKETS = join(ROOT, 'src', 'lib', 'server', 'research', 'markets.json');
const HOODS = join(ROOT, 'src', 'lib', 'server', 'research', 'hoods.json');
const REFRESH = process.argv.includes('--refresh');
const YEAR = 2018;
const API = 'https://educationdata.urban.org/api/v1/schools';

export const SCHOOL_SOURCE = {
	name: `U.S. Department of Education EDFacts state test results and NCES school directory, ${YEAR}-${(YEAR + 1) % 100} school year, via the Urban Institute Education Data Portal`,
	url: 'https://educationdata.urban.org/'
};

async function exists(path) {
	try {
		return (await stat(path)).size > 0;
	} catch {
		return false;
	}
}

async function pages(name, path) {
	const file = join(CACHE, `${name}-${YEAR}.json`);
	if (!REFRESH && (await exists(file))) return JSON.parse(await readFile(file, 'utf8'));
	const rows = [];
	let url = `${API}/${path}?limit=10000`;
	while (url) {
		process.stdout.write(`  ${name} ${rows.length} … `);
		const res = await fetch(url, { headers: { 'user-agent': 'realtalk-research-build' } });
		if (!res.ok) throw new Error(`${res.status} for ${url}`);
		const body = await res.json();
		rows.push(...body.results);
		url = body.next;
	}
	console.log(`${rows.length} rows`);
	await writeFile(file, JSON.stringify(rows));
	return rows;
}

const valid = (n) => typeof n === 'number' && n >= 0;

function proficiency(r) {
	const parts = [
		[r.read_test_pct_prof_midpt, r.read_test_num_valid],
		[r.math_test_pct_prof_midpt, r.math_test_num_valid]
	].filter(([p, n]) => valid(p) && valid(n) && n > 0);
	const tested = parts.reduce((s, [, n]) => s + n, 0);
	if (tested < 10) return null;
	return { pct: parts.reduce((s, [p, n]) => s + p * n, 0) / tested, tested };
}

export async function readSchools() {
	await mkdir(CACHE, { recursive: true });
	const tests = await pages('tests', `edfacts/assessments/${YEAR}/grade-99/`);
	const directory = await pages('directory', `ccd/directory/${YEAR}/`);
	const where = new Map(
		directory.map((d) => [
			String(d.ncessch).padStart(12, '0'),
			{
				zip: String(d.zip_location ?? '').slice(0, 5),
				cbsa: String(d.cbsa ?? ''),
				state: d.state_location
			}
		])
	);

	const schools = [];
	for (const r of tests) {
		const p = proficiency(r);
		const w = where.get(String(r.ncessch ?? r.ncessch_num).padStart(12, '0'));
		if (p && w?.state) schools.push({ ...p, ...w });
	}

	const byState = new Map();
	for (const s of schools) {
		if (!byState.has(s.state)) byState.set(s.state, []);
		byState.get(s.state).push(s);
	}
	for (const list of byState.values()) {
		list.sort((a, b) => a.pct - b.pct);
		const total = list.reduce((sum, s) => sum + s.tested, 0);
		let below = 0;
		for (const s of list) {
			s.rank = ((below + s.tested / 2) / total) * 100;
			below += s.tested;
		}
	}

	const group = (key) => {
		const out = new Map();
		for (const s of schools) {
			const k = s[key];
			if (!k) continue;
			const g = out.get(k) ?? { sum: 0, tested: 0, count: 0 };
			g.sum += s.rank * s.tested;
			g.tested += s.tested;
			g.count += 1;
			out.set(k, g);
		}
		return new Map(
			[...out].map(([k, g]) => [
				k,
				{ rank: Math.round(g.sum / g.tested), count: g.count, tested: g.tested }
			])
		);
	};
	return { zips: group('zip'), metros: group('cbsa'), schools: schools.length };
}

function apply(metrics, s) {
	if (!s) return false;
	metrics.school_rank = s.rank;
	metrics.schools_counted = s.count;
	metrics.school_year = `${YEAR}-${String((YEAR + 1) % 100).padStart(2, '0')}`;
	return true;
}

export async function addSchools(data, hoodData) {
	const { zips, metros, schools } = await readSchools();
	let markets = 0;
	let hoods = 0;
	const fromZips = (list = []) => {
		const parts = list.map((h) => zips.get(h.id)).filter(Boolean);
		const tested = parts.reduce((t, p) => t + p.tested, 0);
		if (!tested) return null;
		return {
			rank: Math.round(parts.reduce((t, p) => t + p.rank * p.tested, 0) / tested),
			count: parts.reduce((t, p) => t + p.count, 0)
		};
	};
	for (const m of data.markets) {
		const s = metros.get(m.cbsa) ?? fromZips(hoodData.hoods[m.id]);
		if (apply((m.metrics ??= {}), s)) markets++;
	}
	for (const list of Object.values(hoodData.hoods))
		for (const h of list) if (apply((h.metrics ??= {}), zips.get(h.id))) hoods++;
	data.sources = [...data.sources.filter((s) => !s.name.includes('EDFacts')), SCHOOL_SOURCE];
	console.log(
		`  schools: ${schools} schools scored; ${markets} markets and ${hoods} zip codes have scores`
	);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const data = JSON.parse(await readFile(MARKETS, 'utf8'));
	const hoodData = JSON.parse(await readFile(HOODS, 'utf8'));
	await addSchools(data, hoodData);
	hoodData.sources = [
		...(hoodData.sources ?? []).filter((s) => !s.name.includes('EDFacts')),
		SCHOOL_SOURCE
	];
	await writeFile(MARKETS, JSON.stringify(data));
	await writeFile(HOODS, JSON.stringify(hoodData));
	console.log('wrote markets.json and hoods.json');
}
