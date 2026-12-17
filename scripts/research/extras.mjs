#!/usr/bin/env node
import { URLS as ZILLOW_URLS } from '../../src/lib/server/research/trendBuild.js';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { typicalRental } from '../../src/lib/learn/markets/cashflow.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE = join(ROOT, '.cache', 'research', 'extras');
const OUT = join(ROOT, 'src', 'lib', 'server', 'research', 'markets.json');
const REFRESH = process.argv.includes('--refresh');

const POP_YEAR = 2025;
const MIN_SALES = 20;
const REDFIN = 'https://redfin-public-data.s3.us-west-2.amazonaws.com';
const FEMA =
	'https://services.arcgis.com/XG15cJAlne2vxtgt/arcgis/rest/services/National_Risk_Index_Counties/FeatureServer/0/query';
const CFPB = 'https://files.consumerfinance.gov/data/mortgage-performance/downloads';
const CFPB_THRU = '2026-03';
const IPEDS_YEAR = 2023;
const ACS5_YEAR = 2024;
const TRENDS = join(ROOT, 'src', 'lib', 'server', 'research', 'trends.json');

const URLS = {
	zhvi: ZILLOW_URLS.zhvi,
	zori: ZILLOW_URLS.zori,
	pop: `https://www2.census.gov/programs-surveys/popest/datasets/2020-${POP_YEAR}/metro/totals/cbsa-est${POP_YEAR}-alldata.csv`,
	redfinMetros: `${REDFIN}/redfin_data_center/housing_market/monthly/all_metros.csv`,
	redfinCash: `${REDFIN}/redfin_data_center/all_cash_loan_types/all_metros.csv`,
	redfinInvestors: `${REDFIN}/redfin_html_public_dashboards/investor_home_purchases.csv.gz`,
	cfpbMetro: `${CFPB}/MetroAreaMortgagesPercent-90-plusDaysLate-thru-${CFPB_THRU}.csv`,
	cfpbCounty: `${CFPB}/CountyMortgagesPercent-90-plusDaysLate-thru-${CFPB_THRU}.csv`,
	oz: 'https://www.cdfifund.gov/system/files/2026-11/final_oz2_designations.xlsx',
	evictions:
		'https://eviction-lab-data-downloads.s3.amazonaws.com/estimating-eviction-prevalance-across-us/county_eviction_estimates_2000_2018.csv',
	ipedsDirectory: `https://nces.ed.gov/ipeds/datacenter/data/HD${IPEDS_YEAR}.zip`,
	ipedsEnrollment: `https://nces.ed.gov/ipeds/datacenter/data/EF${IPEDS_YEAR}A.zip`,
	ipedsOnline: `https://nces.ed.gov/ipeds/datacenter/data/EF${IPEDS_YEAR}A_DIST.zip`,
	armedForces: `https://www2.census.gov/programs-surveys/acs/summary_file/${ACS5_YEAR}/table-based-SF/data/5YRData/acsdt5y${ACS5_YEAR}-b23025.dat`
};

export const EXTRA_SOURCES = [
	{
		name: 'Zillow Research: home values since 2000 and rents since 2015',
		url: 'https://www.zillow.com/research/data/'
	},
	{
		name: `Redfin Data Center: sale-to-list, homes sold over asking, months of supply, all-cash and investor purchases`,
		url: 'https://www.redfin.com/news/data-center/'
	},
	{
		name: 'FEMA National Risk Index, county hazard risk scores',
		url: 'https://hazards.fema.gov/nri/'
	},
	{
		name: `CFPB Mortgage Performance Trends, mortgages 90 or more days late (through ${CFPB_THRU})`,
		url: 'https://www.consumerfinance.gov/data-research/mortgage-performance-trends/'
	},
	{
		name: 'Princeton University Eviction Lab, Estimating Eviction Prevalence across the United States (Gromis et al., 2022), 2018 county estimates, ODC-BY 1.0',
		url: 'https://data-downloads.evictionlab.org/#estimating-eviction-prevalance-across-us/'
	},
	{
		name: 'U.S. Treasury CDFI Fund, Qualified Opportunity Zones designated for 2027 onward',
		url: 'https://www.cdfifund.gov/opportunity-zones'
	},
	{
		name: `IPEDS (National Center for Education Statistics), fall ${IPEDS_YEAR} college enrollment, not counting online-only students`,
		url: 'https://nces.ed.gov/ipeds/'
	},
	{
		name: `U.S. Census Bureau American Community Survey ${ACS5_YEAR - 4}–${ACS5_YEAR}, people serving in the armed forces`,
		url: 'https://www.census.gov/programs-surveys/acs.html'
	}
];

const HAZARDS = {
	flood_risk: ['IFLD_ALR_NPCTL', 'CFLD_ALR_NPCTL'],
	wildfire_risk: 'WFIR_ALR_NPCTL',
	hurricane_risk: 'HRCN_ALR_NPCTL',
	tornado_risk: 'TRND_ALR_NPCTL',
	earthquake_risk: 'ERQK_ALR_NPCTL'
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
	const res = await fetch(url, {
		headers: { 'user-agent': 'Mozilla/5.0 (compatible; realtalk-research-build)' }
	});
	if (!res.ok) throw new Error(`${res.status} for ${url}`);
	let body = Buffer.from(await res.arrayBuffer());
	if (url.endsWith('.gz')) body = (await import('node:zlib')).gunzipSync(body);
	await writeFile(path, body);
	console.log('done');
	return path;
}

function csvLine(line) {
	const out = [];
	let cur = '';
	let quoted = false;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (quoted) {
			if (ch === '"' && line[i + 1] === '"') {
				cur += '"';
				i++;
			} else if (ch === '"') quoted = false;
			else cur += ch;
		} else if (ch === '"') quoted = true;
		else if (ch === ',') {
			out.push(cur);
			cur = '';
		} else cur += ch;
	}
	out.push(cur);
	return out;
}

async function csv(path) {
	const lines = (await readFile(path, 'utf8'))
		.replace(/^\uFEFF/, '')
		.split(/\r?\n/)
		.filter(Boolean);
	const head = csvLine(lines[0]);
	return lines.slice(1).map((line) => {
		const r = csvLine(line);
		return Object.fromEntries(head.map((h, i) => [h, r[i]]));
	});
}

const num = (v) => {
	if (v === undefined || v === null || v === '' || v === 'NA') return undefined;
	const n = Number(v);
	return Number.isFinite(n) ? n : undefined;
};
const round = (n, places = 1) => Math.round(n * 10 ** places) / 10 ** places;

async function readCounties() {
	const rows = await csv(await download(URLS.pop, `cbsa-est${POP_YEAR}.csv`));
	const counties = new Map();
	for (const r of rows) {
		if (!r.STCOU) continue;
		counties.set(r.STCOU, { cbsa: r.CBSA, people: num(r[`POPESTIMATE${POP_YEAR}`]) ?? 0 });
	}
	return counties;
}

function byCbsa(counties, values) {
	const sums = new Map();
	for (const [fips, { cbsa, people }] of counties) {
		const v = values.get(fips);
		if (!v || !people) continue;
		const into = sums.get(cbsa) ?? { people: 0, totals: {} };
		into.people += people;
		for (const [k, n] of Object.entries(v)) {
			if (n === undefined) continue;
			const t = (into.totals[k] ??= { sum: 0, people: 0 });
			t.sum += n * people;
			t.people += people;
		}
		sums.set(cbsa, into);
	}
	const out = new Map();
	for (const [cbsa, { totals }] of sums) {
		out.set(
			cbsa,
			Object.fromEntries(Object.entries(totals).map(([k, t]) => [k, t.sum / t.people]))
		);
	}
	return out;
}

async function readRedfin() {
	const rows = await csv(await download(URLS.redfinMetros, 'redfin-metros.csv'));
	const nsa = rows.filter((r) => r['IS SEASONALLY ADJUSTED'] === 'false');
	const latest = nsa.reduce((a, r) => (r['PERIOD END'] > a ? r['PERIOD END'] : a), '');
	const out = new Map();
	const nameToCbsa = new Map();
	const byName = new Map();
	for (const r of nsa) {
		if (r['PERIOD END'] !== latest) continue;
		const cbsa = r['REGION ID'];
		const name = r['REGION NAME'].replace(/ metro area$/, '');
		nameToCbsa.set(name, cbsa);
		byName.set(name, cbsa);
		const sold = num(r['HOMES SOLD']);
		const inventory = num(r.INVENTORY);
		out.set(cbsa, {
			sale_to_list: num(r['AVERAGE SALE TO LIST RATIO (%)']),
			sold_above_list_share: num(r['SHARE SOLD ABOVE ORIGINAL LIST (%)']),
			homes_sold_month: sold,
			months_of_supply: sold >= MIN_SALES && inventory ? round(inventory / sold, 1) : undefined
		});
	}

	const cash = await csv(await download(URLS.redfinCash, 'redfin-cash.csv'));
	const cashLatest = cash.reduce((a, r) => (r['PERIOD END'] > a ? r['PERIOD END'] : a), '');
	for (const r of cash) {
		if (r['PERIOD END'] !== cashLatest) continue;
		const cbsa = nameToCbsa.get(r['REGION NAME']);
		if (!cbsa || !out.has(cbsa)) continue;
		out.get(cbsa).all_cash_share = num(r['PERCENT ALL CASH (%)']);
	}

	const inv = await csv(await download(URLS.redfinInvestors, 'redfin-investors.csv'));
	for (const r of inv) {
		if (r.IS_LATEST_PERIOD !== 'True') continue;
		const cbsa = nameToCbsa.get(r.REDFIN_METRO);
		const share = num(r.INVESTOR_MARKET_SHARE);
		if (!cbsa || !out.has(cbsa) || share === undefined) continue;
		out.get(cbsa).investor_share = round(share * 100, 1);
	}
	return { metros: out, byName, month: latest.slice(0, 7) };
}

async function readFema() {
	const file = join(CACHE, 'fema-nri-counties.json');
	if (REFRESH || !(await exists(file))) {
		process.stdout.write('  downloading FEMA National Risk Index counties … ');
		const fields = ['STCOFIPS', 'EAL_VALB', 'BUILDVALUE', ...Object.values(HAZARDS).flat()];
		const all = [];
		for (let offset = 0; ; offset += 2000) {
			const q = new URLSearchParams({
				where: '1=1',
				outFields: fields.join(','),
				returnGeometry: 'false',
				resultOffset: String(offset),
				resultRecordCount: '2000',
				f: 'json'
			});
			const res = await fetch(`${FEMA}?${q}`);
			if (!res.ok) throw new Error(`${res.status} from FEMA`);
			const body = await res.json();
			if (body.error) throw new Error(body.error.message);
			all.push(...body.features.map((f) => f.attributes));
			if (!body.exceededTransferLimit && body.features.length < 2000) break;
		}
		await writeFile(file, JSON.stringify(all));
		console.log(`${all.length} counties`);
	}
	const rows = JSON.parse(await readFile(file, 'utf8'));
	const rate = (c) => (num(c.BUILDVALUE) ? (num(c.EAL_VALB) ?? 0) / num(c.BUILDVALUE) : undefined);
	const rates = rows
		.map(rate)
		.filter((n) => n !== undefined)
		.sort((a, b) => a - b);
	const percentile = (n) => {
		let lo = 0;
		let hi = rates.length;
		while (lo < hi) {
			const mid = (lo + hi) >> 1;
			if (rates[mid] < n) lo = mid + 1;
			else hi = mid;
		}
		return (lo / rates.length) * 100;
	};
	const values = new Map();
	for (const c of rows) {
		const r = rate(c);
		const v = { natural_hazard_risk: r === undefined ? undefined : percentile(r) };
		for (const [key, field] of Object.entries(HAZARDS)) {
			const got = (Array.isArray(field) ? field : [field]).map((f) => num(c[f]));
			const known = got.filter((n) => n !== undefined);
			v[key] = known.length ? Math.max(...known) : undefined;
		}
		values.set(String(c.STCOFIPS).padStart(5, '0'), v);
	}
	return values;
}

function level(score) {
	if (score === undefined) return undefined;
	if (score < 20) return 'very_low';
	if (score < 40) return 'low';
	if (score < 60) return 'moderate';
	if (score < 80) return 'high';
	return 'very_high';
}

async function readCfpb(counties) {
	const latestOf = (rows) =>
		Object.keys(rows[0])
			.filter((k) => /^\d{4}-\d{2}$/.test(k))
			.pop();
	const metro = await csv(await download(URLS.cfpbMetro, `cfpb-metro-${CFPB_THRU}.csv`));
	const month = latestOf(metro);
	const out = new Map();
	for (const r of metro) {
		const n = num(r[month]);
		if (r.CBSACode && n !== undefined) out.set(r.CBSACode, n);
	}
	const county = await csv(await download(URLS.cfpbCounty, `cfpb-county-${CFPB_THRU}.csv`));
	const countyMonth = latestOf(county);
	const values = new Map();
	for (const r of county) {
		const n = num(r[countyMonth]);
		if (r.FIPSCode && n !== undefined) values.set(r.FIPSCode.padStart(5, '0'), { late: n });
	}
	for (const [cbsa, v] of byCbsa(counties, values)) {
		if (!out.has(cbsa)) out.set(cbsa, v.late);
	}
	return { metros: out, month };
}

function unzipText(path, name, encoding = 'utf8') {
	const args = name ? ['-p', path, name] : ['-p', path];
	return execFileSync('unzip', args, { maxBuffer: 200 * 1024 * 1024 }).toString(encoding);
}

function zippedCsv(path, encoding) {
	const lines = unzipText(path, null, encoding)
		.replace(/^(\uFEFF|\u00EF\u00BB\u00BF)/, '')
		.split(/\r?\n/)
		.filter(Boolean);
	const head = csvLine(lines[0]).map((h) => h.trim());
	return lines.slice(1).map((line) => {
		const r = csvLine(line);
		return Object.fromEntries(head.map((h, i) => [h, r[i]?.trim()]));
	});
}

async function readOpportunityZones(counties) {
	const path = await download(URLS.oz, 'oz2-designations.xlsx');
	const strings = [
		...unzipText(path, 'xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)
	].map((m) => [...m[1].matchAll(/<t[^>]*>([^<]*)<\/t>/g)].map((t) => t[1]).join(''));
	const sheet = unzipText(path, 'xl/worksheets/sheet1.xml');
	const out = new Map();
	for (const row of sheet.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)) {
		const first = row[1].match(/<c ([^>]*)>[\s\S]*?<v>([^<]*)<\/v>/);
		if (!first) continue;
		const tract = first[1].includes('t="s"') ? strings[Number(first[2])] : first[2];
		if (!/^\d{11}$/.test(tract)) continue;
		const cbsa = counties.get(tract.slice(0, 5))?.cbsa;
		if (cbsa) out.set(cbsa, (out.get(cbsa) ?? 0) + 1);
	}
	return out;
}

async function readColleges() {
	const directory = zippedCsv(
		await download(URLS.ipedsDirectory, `ipeds-hd${IPEDS_YEAR}.zip`),
		'latin1'
	);
	const enrollment = zippedCsv(
		await download(URLS.ipedsEnrollment, `ipeds-ef${IPEDS_YEAR}a.zip`),
		'latin1'
	);
	const online = new Map();
	for (const r of zippedCsv(
		await download(URLS.ipedsOnline, `ipeds-ef${IPEDS_YEAR}a-dist.zip`),
		'latin1'
	)) {
		if (r.EFDELEV === '1') online.set(r.UNITID, num(r.EFDEEXC) ?? 0);
	}
	const students = new Map();
	for (const r of enrollment) {
		if (r.EFALEVEL !== '1') continue;
		const n = (num(r.EFTOTLT) ?? 0) - (online.get(r.UNITID) ?? 0);
		if (n > 0) students.set(r.UNITID, n);
	}
	const out = new Map();
	for (const r of directory) {
		const n = students.get(r.UNITID);
		if (!n || !r.CBSA || r.CBSA === '-2') continue;
		const into = out.get(r.CBSA) ?? { students: 0, biggest: null };
		into.students += n;
		if (!into.biggest || n > into.biggest.students) {
			into.biggest = { name: r.INSTNM, students: n };
		}
		out.set(r.CBSA, into);
	}
	return out;
}

async function readArmedForces() {
	const lines = (
		await readFile(await download(URLS.armedForces, `acs5-${ACS5_YEAR}-b23025.dat`), 'utf8')
	).split(/\r?\n/);
	const head = lines[0].split('|');
	const all = head.findIndex((h) => h.endsWith('_E001'));
	const forces = head.findIndex((h) => h.endsWith('_E006'));
	const out = new Map();
	for (const line of lines) {
		if (!line.startsWith('310M')) continue;
		const r = line.split('|');
		const adults = num(r[all]);
		const serving = num(r[forces]);
		if (adults && serving !== undefined) {
			out.set(r[0].slice(-5), round((serving / adults) * 100, 2));
		}
	}
	return out;
}

async function readEvictions(counties) {
	const rows = await csv(await download(URLS.evictions, 'eviction-county-estimates.csv'));
	const latest = rows.reduce((a, r) => (r.year > a ? r.year : a), '');
	const sums = new Map();
	for (const r of rows) {
		if (r.year !== latest) continue;
		const cbsa = counties.get(r.FIPS_county?.padStart(5, '0'))?.cbsa;
		const filings = num(r.filings_estimate);
		const renters = num(r.renting_hh);
		if (!cbsa || filings === undefined || !renters) continue;
		const into = sums.get(cbsa) ?? { filings: 0, renters: 0 };
		into.filings += filings;
		into.renters += renters;
		sums.set(cbsa, into);
	}
	const out = new Map();
	for (const [cbsa, t] of sums) out.set(cbsa, round((t.filings / t.renters) * 100, 1));
	return { metros: out, year: latest };
}

const zillowSlug = (s) =>
	s
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
const zillowKey = (city, st) => `${zillowSlug(city)}|${(st ?? '').trim()}`;

async function readZillowHistory(url, file) {
	const rows = await csv(await download(url, file));
	const months = Object.keys(rows[0] ?? {}).filter((h) => /^\d{4}-\d{2}-\d{2}$/.test(h));
	const out = new Map();
	for (const r of rows) {
		if (r.RegionType !== 'msa') continue;
		const [city, st] = r.RegionName.split(/,\s*/);
		const line = months
			.map((h) => [h.slice(0, 7), num(r[h])])
			.filter(([, v]) => v !== undefined && v > 0);
		if (line.length > 24) out.set(zillowKey(city.split('-')[0], st), line);
	}
	return out;
}

function yearlyGrowth(line, months) {
	const span = months ? line.slice(-months - 1) : line;
	if (months && span.length < months + 1) return undefined;
	const years = (span.length - 1) / 12;
	return round(((span.at(-1)[1] / span[0][1]) ** (1 / years) - 1) * 100, 1);
}

async function readLongRun() {
	return {
		price: await readZillowHistory(URLS.zhvi, 'zillow-zhvi-metro-full.csv'),
		rent: await readZillowHistory(URLS.zori, 'zillow-zori-metro-full.csv')
	};
}

async function readRentPace() {
	if (!(await exists(TRENDS))) return new Map();
	const trends = JSON.parse(await readFile(TRENDS, 'utf8'));
	const out = new Map();
	for (const [id, t] of Object.entries(trends.markets ?? {})) {
		const v = t.rent?.values?.filter((n) => Number.isFinite(n));
		if (!v || v.length < 7) continue;
		const now = v[v.length - 1];
		const then = v[v.length - 7];
		if (then > 0) out.set(id, round(((now / then) ** 2 - 1) * 100, 1));
	}
	return out;
}

function capRate(metrics) {
	const t = typicalRental(metrics);
	if (!t || !t.price) return undefined;
	const yearly = (t.rent - t.vacancy - t.tax - t.insurance - t.repairs) * 12;
	return round((yearly / t.price) * 100, 1);
}

export async function addExtras(data) {
	await mkdir(CACHE, { recursive: true });
	const counties = await readCounties();
	const redfin = await readRedfin();
	const hazards = byCbsa(counties, await readFema());
	const cfpb = await readCfpb(counties);
	const zones = await readOpportunityZones(counties);
	const colleges = await readColleges();
	const forces = await readArmedForces();
	const pace = await readRentPace();
	const evictions = await readEvictions(counties);
	const longRun = await readLongRun();

	const counts = {
		redfin: 0,
		hazards: 0,
		cfpb: 0,
		cap: 0,
		oz: 0,
		colleges: 0,
		forces: 0,
		pace: 0,
		evictions: 0,
		history: 0
	};
	for (const m of data.markets) {
		const metrics = (m.metrics ??= {});
		const r =
			redfin.metros.get(m.cbsa) ?? redfin.metros.get(redfin.byName.get(`${m.name}, ${m.state}`));
		if (r) {
			counts.redfin++;
			for (const [k, v] of Object.entries(r)) if (v !== undefined) metrics[k] = v;
		}
		const h = hazards.get(m.cbsa);
		if (h) {
			counts.hazards++;
			for (const key of ['natural_hazard_risk', ...Object.keys(HAZARDS)]) {
				if (h[key] === undefined) continue;
				metrics[`${key}_score`] = round(h[key], 1);
				metrics[key] = level(h[key]);
			}
		}
		const late = cfpb.metros.get(m.cbsa);
		if (late !== undefined) {
			counts.cfpb++;
			metrics.mortgages_90_days_late = round(late, 1);
		}
		metrics.opportunity_zones = zones.get(m.cbsa) ?? 0;
		if (metrics.opportunity_zones) counts.oz++;
		const c = colleges.get(m.cbsa);
		if (c && metrics.population) {
			counts.colleges++;
			metrics.college_students_per_1000 = round((c.students / metrics.population) * 1000, 1);
			metrics.biggest_college = `${c.biggest.name} (${c.biggest.students.toLocaleString('en-US')} students)`;
		}
		const share = forces.get(m.cbsa);
		if (share !== undefined) {
			counts.forces++;
			metrics.armed_forces_share = share;
		}
		const filings = evictions.metros.get(m.cbsa);
		if (filings !== undefined) {
			counts.evictions++;
			metrics.eviction_filing_rate = filings;
		}
		const rentPace = pace.get(m.id);
		if (rentPace !== undefined) {
			counts.pace++;
			metrics.rent_pace_6m = rentPace;
		}
		const keys = [
			zillowKey(m.full_name.split(/,\s*/)[0].split(/--|-/)[0].split('/')[0], m.state),
			zillowKey(m.name, m.state)
		];
		const price = keys.map((k) => longRun.price.get(k)).find(Boolean);
		const rent = keys.map((k) => longRun.rent.get(k)).find(Boolean);
		const since = (line, minYears) => {
			if (!line || line.length < minYears * 12 + 1) return undefined;
			const g = yearlyGrowth(line);
			return `${g >= 0 ? '+' : ''}${g}% a year since ${line[0][0].slice(0, 4)}`;
		};
		if (price) {
			counts.history++;
			metrics.price_growth_10y = yearlyGrowth(price, 120);
			metrics.home_value_history = since(price, 15);
		}
		metrics.rent_history = since(rent, 5);
		const cap = capRate(metrics);
		if (cap !== undefined) {
			counts.cap++;
			metrics.cap_rate = cap;
		}
	}
	const names = new Set(EXTRA_SOURCES.map((s) => s.name.split(':')[0].split(',')[0]));
	data.sources = [
		...data.sources.filter((s) => !names.has(s.name.split(':')[0].split(',')[0])),
		...EXTRA_SOURCES
	];
	console.log(
		`  extras: Redfin ${counts.redfin} (${redfin.month}), FEMA ${counts.hazards}, CFPB ${counts.cfpb} (${cfpb.month}), cap rate ${counts.cap}, Opportunity Zones ${counts.oz}, colleges ${counts.colleges}, armed forces ${counts.forces}, rent pace ${counts.pace}, evictions ${counts.evictions} (${evictions.year}), long-run history ${counts.history} of ${data.markets.length}`
	);
	return data;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	const data = JSON.parse(await readFile(OUT, 'utf8'));
	await addExtras(data);
	await writeFile(OUT, JSON.stringify(data));
	console.log(`wrote ${OUT}`);
}
