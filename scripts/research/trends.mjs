#!/usr/bin/env node
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE = join(ROOT, '.cache', 'research');
const MARKETS = join(ROOT, 'src', 'lib', 'server', 'research', 'markets.json');
const OUT = join(ROOT, 'src', 'lib', 'server', 'research', 'trends.json');
const REFRESH = process.argv.includes('--refresh');

const MONTHS = 25;

const URLS = {
	zhvi: 'https://files.zillowstatic.com/research/public_csvs/zhvi/Metro_zhvi_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv',
	zori: 'https://files.zillowstatic.com/research/public_csvs/zori/Metro_zori_uc_sfrcondomfr_sm_month.csv',
	realtor:
		'https://econdata.s3-us-west-2.amazonaws.com/Reports/Core/RDC_Inventory_Core_Metrics_Metro_History.csv'
};

async function exists(path) {
	try {
		return (await stat(path)).size > 0;
	} catch {
		return false;
	}
}

async function download(url, file) {
	const path = join(CACHE, file);
	if (!REFRESH && (await exists(path))) return path;
	process.stdout.write(`  downloading ${file} … `);
	const res = await fetch(url, { headers: { 'user-agent': 'realtalk-research-build' } });
	if (!res.ok) throw new Error(`${res.status} for ${url}`);
	await writeFile(path, Buffer.from(await res.arrayBuffer()));
	console.log('done');
	return path;
}

function csvLine(line) {
	const out = [];
	let cur = '';
	let quoted = false;
	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		if (c === '"') quoted = !quoted;
		else if (c === ',' && !quoted) {
			out.push(cur);
			cur = '';
		} else cur += c;
	}
	out.push(cur);
	return out;
}

async function csvRows(url, file) {
	const body = await readFile(await download(url, file), 'utf8');
	const lines = body.replace(/^\uFEFF/, '').split(/\r?\n/);
	const head = csvLine(lines[0]);
	return lines
		.slice(1)
		.filter(Boolean)
		.map((l) => {
			const r = csvLine(l);
			return Object.fromEntries(head.map((h, i) => [h, r[i]]));
		});
}

function num(v) {
	if (v === undefined || v === '' || v === null) return null;
	const n = Number(String(v).replace(/[,+]/g, ''));
	return Number.isFinite(n) && n >= 0 ? n : null;
}

function slug(s) {
	return s
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

const zillowKey = (city, st) => `${slug(city)}|${(st ?? '').trim()}`;

async function readZillow(url, file) {
	const rows = await csvRows(url, file);
	const months = Object.keys(rows[0]).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k));
	const out = new Map();
	for (const r of rows) {
		if (r.RegionType !== 'msa') continue;
		const [city, st] = r.RegionName.split(/,\s*/);
		const series = new Map();
		for (const m of months) {
			const v = num(r[m]);
			if (v !== null) series.set(m.slice(0, 7), Math.round(v));
		}
		out.set(zillowKey(city.split('-')[0], st), series);
	}
	return out;
}

async function readRealtor() {
	const rows = await csvRows(URLS.realtor, 'realtor-metro-history.csv');
	const dom = new Map();
	const inventory = new Map();
	for (const r of rows) {
		if (!/^\d{6}$/.test(r.month_date_yyyymm ?? '') || !r.cbsa_code) continue;
		const month = `${r.month_date_yyyymm.slice(0, 4)}-${r.month_date_yyyymm.slice(4)}`;
		const add = (map, value) => {
			if (value === null) return;
			if (!map.has(r.cbsa_code)) map.set(r.cbsa_code, new Map());
			map.get(r.cbsa_code).set(month, Math.round(value));
		};
		add(dom, num(r.median_days_on_market));
		add(inventory, num(r.active_listing_count));
	}
	return { dom, inventory };
}

function lastMonths(series) {
	if (!series?.size) return null;
	const months = [...series.keys()].sort().slice(-MONTHS);
	if (months.length < 2) return null;
	return { start: months[0], values: months.map((m) => series.get(m)) };
}

function latestMonth(maps) {
	const months = maps.flatMap((map) => [...map.values()].flatMap((s) => [...s.keys()]));
	return months.sort().at(-1) ?? null;
}

async function main() {
	await mkdir(CACHE, { recursive: true });
	const { markets } = JSON.parse(await readFile(MARKETS, 'utf8'));
	const [zhvi, zori, realtor] = [
		await readZillow(URLS.zhvi, 'zillow-zhvi-metro.csv'),
		await readZillow(URLS.zori, 'zillow-zori-metro.csv'),
		await readRealtor()
	];

	const out = {};
	const matched = { price: 0, rent: 0, dom: 0, inventory: 0 };
	for (const m of markets) {
		const keys = [
			zillowKey(m.full_name.split(/,\s*/)[0].split(/--|-/)[0].split('/')[0], m.state),
			zillowKey(m.name, m.state)
		];
		const fromZillow = (z) => keys.map((k) => z.get(k)).find(Boolean);
		const lines = {
			price: lastMonths(fromZillow(zhvi)),
			rent: lastMonths(fromZillow(zori)),
			dom: lastMonths(realtor.dom.get(m.cbsa)),
			inventory: lastMonths(realtor.inventory.get(m.cbsa))
		};
		const kept = Object.fromEntries(Object.entries(lines).filter(([, v]) => v));
		for (const k of Object.keys(kept)) matched[k]++;
		if (Object.keys(kept).length) out[m.id] = kept;
	}

	const zillowMonth = latestMonth([zhvi, zori]);
	const realtorMonth = latestMonth([realtor.dom]);
	const body = {
		built: new Date().toISOString().slice(0, 10),
		as_of: { zillow: zillowMonth, realtor: realtorMonth },
		sources: {
			price: { name: 'Zillow Home Value Index', url: 'https://www.zillow.com/research/data/' },
			rent: { name: 'Zillow Observed Rent Index', url: 'https://www.zillow.com/research/data/' },
			dom: { name: 'Realtor.com Economic Research', url: 'https://www.realtor.com/research/data/' },
			inventory: {
				name: 'Realtor.com Economic Research',
				url: 'https://www.realtor.com/research/data/'
			}
		},
		markets: out
	};
	await writeFile(OUT, JSON.stringify(body));
	console.log(
		`Lines for ${Object.keys(out).length} of ${markets.length} markets: price ${matched.price}, rent ${matched.rent}, days on market ${matched.dom}, homes for sale ${matched.inventory}. Zillow through ${zillowMonth}, Realtor.com through ${realtorMonth}.`
	);
	console.log(`Wrote ${OUT.replace(ROOT + '/', '')}`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
