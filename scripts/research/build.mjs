#!/usr/bin/env node
/**
 * Builds the market research data (Learn › Markets) from free Census Bureau files. No API keys.
 *
 *   node scripts/research/build.mjs            # download what's missing, then build
 *   node scripts/research/build.mjs --refresh  # download everything again
 *
 * Downloads go to .cache/research/ (not committed). The result is written to
 * src/lib/server/research/markets.json, which the website serves at /api/v1/research/*
 * (src/lib/server/research/serve.js). Re-run it when Census publishes new numbers: population
 * estimates and the American Community Survey once a year, building permits every month.
 *
 * What it builds (docs/server-todo.md §11):
 * - every metro and micro area (CBSA) in the 50 states and DC, with its tier and parent:
 *   primary 500,000+ people; secondary 100,000–500,000, under the nearest primary;
 *   tertiary under 100,000, under the nearest secondary (or the nearest primary if no
 *   secondary is within MAX_MILES); nothing is linked farther than MAX_MILES
 * - population, growth and net migration (Census population estimates)
 * - income, rented homes, vacancy, apartments, home age, rent and home value
 *   (American Community Survey: the 1-year survey where Census publishes it, which is areas of
 *   65,000+ people; the 5-year survey for the rest)
 * - building permits over the last 12 months (Census Building Permits Survey)
 * - unemployment and the biggest industries (American Community Survey)
 * - rent and home value trends (Zillow Observed Rent Index and Home Value Index, by metro)
 * - homes for sale, days on market and price cuts (Realtor.com research data, by metro)
 * - job growth and monthly unemployment (BLS, when BLS_API_KEY is set in .env; free key from
 *   https://data.bls.gov/registrationEngine/). Without it, unemployment comes from the Census survey
 * - violent and property crime per 1,000 residents (FBI, by agency, added up by county), when
 *   scripts/research/crime.mjs has been run
 * - vacation demand: the share of homes held for seasonal or vacation use (American Community
 *   Survey) and lodging jobs per 1,000 residents (Census County Business Patterns, NAICS 721)
 * - zip-code neighborhoods inside each market (5-year survey by ZCTA; named for the nearest
 *   town or city), written to src/lib/server/research/hoods.json
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { typicalRental } from '../../src/lib/learn/markets/cashflow.js';
import { addExtras } from './extras.mjs';
import { addSchools, SCHOOL_SOURCE } from './schools.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE = join(ROOT, '.cache', 'research');
const OUT = join(ROOT, 'src', 'lib', 'server', 'research', 'markets.json');
const HOODS_OUT = join(ROOT, 'src', 'lib', 'server', 'research', 'hoods.json');
const REFRESH = process.argv.includes('--refresh');

// The latest vintages. Bump these when Census publishes new ones.
const POP_YEAR = 2025;
const ACS1_YEAR = 2025;
const ACS5_YEAR = 2024;
const GAZ_YEAR = 2025;
const CBP_YEAR = 2023;

const PRIMARY_MIN = 500_000;
const SECONDARY_MIN = 100_000;
const MAX_MILES = 200;
/** Zip codes with fewer people than this aren't listed as neighborhoods. */
const HOOD_MIN_PEOPLE = 1000;

const CENSUS = 'https://www2.census.gov';
const URLS = {
	pop: `${CENSUS}/programs-surveys/popest/datasets/2020-${POP_YEAR}/metro/totals/cbsa-est${POP_YEAR}-alldata.csv`,
	gaz: `${CENSUS}/geo/docs/maps-data/data/gazetteer/${GAZ_YEAR}_Gazetteer/${GAZ_YEAR}_Gaz_cbsa_national.zip`,
	acs1: (t) =>
		`${CENSUS}/programs-surveys/acs/summary_file/${ACS1_YEAR}/table-based-SF/data/1YRData/acsdt1y${ACS1_YEAR}-${t}.dat`,
	acs5: (t) =>
		`${CENSUS}/programs-surveys/acs/summary_file/${ACS5_YEAR}/table-based-SF/data/5YRData/acsdt5y${ACS5_YEAR}-${t}.dat`,
	bpsDir: `${CENSUS}/econ/bps/CBSA%20(beginning%20Jan%202024)/`,
	zctaCounty: `${CENSUS}/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt`,
	zctaGaz: `${CENSUS}/geo/docs/maps-data/data/gazetteer/${GAZ_YEAR}_Gazetteer/${GAZ_YEAR}_Gaz_zcta_national.zip`,
	placeGaz: `${CENSUS}/geo/docs/maps-data/data/gazetteer/${GAZ_YEAR}_Gazetteer/${GAZ_YEAR}_Gaz_place_national.zip`,
	zori: 'https://files.zillowstatic.com/research/public_csvs/zori/Metro_zori_uc_sfrcondomfr_sm_month.csv',
	zhvi: 'https://files.zillowstatic.com/research/public_csvs/zhvi/Metro_zhvi_uc_sfrcondo_tier_0.33_0.67_sm_sa_month.csv',
	// The cheapest third of homes: with the middle third, the room between buying low and the
	// value after a rehab, for BRRRR refinances.
	zhviLow:
		'https://files.zillowstatic.com/research/public_csvs/zhvi/Metro_zhvi_uc_sfrcondo_tier_0.0_0.33_sm_sa_month.csv',
	realtor:
		'https://econdata.s3-us-west-2.amazonaws.com/Reports/Core/RDC_Inventory_Core_Metrics_Metro.csv',
	// State crime counts where the FBI's are missing agencies (David, December 4, 2026).
	nyCrime: 'https://data.ny.gov/api/v3/views/ca8h-8gjq/export.csv?accessType=DOWNLOAD',
	ncCrimeViewer: 'https://www.ncsbi.gov/SSRV?report=/UCR/IndexOffensesByAgencyInCounty',
	cbp: `${CENSUS}/programs-surveys/cbp/datasets/${CBP_YEAR}/cbp${String(CBP_YEAR).slice(2)}msa.zip`
};

// ACS tables: median household income, tenure, vacancy status, units in structure, median year
// built, median gross rent, median home value.
// Plus employment status, industry, and total population (for zip codes).
const TABLES = [
	'b19013',
	'b25003',
	'b25004',
	'b25024',
	'b25035',
	'b25064',
	'b25077',
	'b23025',
	'c24050',
	'b01003',
	// Property tax paid, rent as a share of income, and income by owner or renter.
	'b25103',
	'b25071',
	'b25119'
];

// C24050 rows 2–14: employed people by industry.
const INDUSTRIES = [
	'Farming, forestry and mining',
	'Construction',
	'Manufacturing',
	'Wholesale trade',
	'Retail',
	'Transportation, warehousing and utilities',
	'Information',
	'Finance, insurance and real estate',
	'Professional and business services',
	'Education and health care',
	'Leisure and hospitality',
	'Other services',
	'Government'
];

// Census lists a metro's principal cities in its name; the first is usually the one people
// know it by. These read better another way.
const NAME_FIX = {
	14260: 'Boise',
	28880: 'Poughkeepsie',
	34980: 'Nashville',
	46520: 'Honolulu',
	49180: 'Winston-Salem'
};

// ---------- downloads ----------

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

const text = (path) => readFile(path, 'utf8');

// ---------- parsing helpers ----------

/** One CSV line into fields (handles quoted fields with commas). */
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

/** A Census number, or undefined for blanks and the special negative codes ACS uses. */
function num(v) {
	if (v === undefined || v === '' || v === null) return undefined;
	const n = Number(String(v).replace(/[,+]/g, ''));
	return Number.isFinite(n) && n >= 0 ? n : undefined;
}

const round = (n, dp = 1) => (n === undefined ? undefined : Math.round(n * 10 ** dp) / 10 ** dp);
const pct = (a, b) => (a === undefined || !b ? undefined : round((a / b) * 100));

function slug(s) {
	return s
		.normalize('NFD')
		.replace(/[̀-ͯ]/g, '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
}

/** "Nashville-Davidson--Murfreesboro--Franklin, TN" → { name, state } */
function placeOf(cbsa, title) {
	const [cities, states = ''] = title.split(/,\s*/);
	const parts = cities.includes('--') ? cities.split('--') : cities.split('-');
	let name = NAME_FIX[cbsa] ?? parts[0].split('/')[0].trim();
	name = name.replace(/^(Urban|Town of|City of|Village of) /, '');
	return { name, state: states.split('-')[0].trim() };
}

function miles(a, b) {
	const rad = (d) => (d * Math.PI) / 180;
	const dLat = rad(b.lat - a.lat);
	const dLon = rad(b.lon - a.lon);
	const h =
		Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
	return 3958.8 * 2 * Math.asin(Math.sqrt(h));
}

// ---------- sources ----------

/** County FIPS → "Lee County, GA", filled in by readPopulation. */
const countyNames = new Map();
/** "ST|COUNTYKEY" → residents, filled in by readPopulation. */
const countyPopulation = new Map();

async function readPopulation() {
	const lines = (await text(await download(URLS.pop, `cbsa-est${POP_YEAR}.csv`)))
		.replace(/^\uFEFF/, '')
		.split(/\r?\n/)
		.filter(Boolean);
	const head = csvLine(lines[0]);
	const col = (name) => head.indexOf(name);
	const out = new Map();
	for (const line of lines.slice(1)) {
		const r = csvLine(line);
		const [cbsa, mdiv, county] = [r[col('CBSA')], r[col('MDIV')], r[col('STCOU')]];
		if (county) {
			out.get(cbsa)?.counties.push(county);
			countyNames.set(county, r[col('NAME')]);
			{
				const [name, st] = r[col('NAME')].split(/,\s*/);
				const n = num(r[col(`POPESTIMATE${POP_YEAR}`)]);
				if (st && n) countyPopulation.set(`${st}|${countyKey(name)}`, n);
			}
			continue;
		}
		if (mdiv) continue; // the area itself, not its divisions
		const pop = num(r[col(`POPESTIMATE${POP_YEAR}`)]);
		const before = num(r[col(`POPESTIMATE${POP_YEAR - 1}`)]);
		const lsad = r[col('LSAD')];
		out.set(cbsa, {
			cbsa,
			title: r[col('NAME')],
			kind: lsad.startsWith('Metropolitan') ? 'metro' : 'micro',
			population: pop,
			population_growth_1y: before ? round(((pop - before) / before) * 100, 2) : undefined,
			net_migration: Number(r[col(`NETMIG${POP_YEAR}`)]),
			counties: []
		});
	}
	return out;
}

async function readCenters() {
	const zip = await download(URLS.gaz, `gaz-cbsa-${GAZ_YEAR}.zip`);
	const body = execFileSync('unzip', ['-p', zip], { maxBuffer: 50 * 1024 * 1024 }).toString();
	const lines = body.split(/\r?\n/).filter(Boolean);
	const head = lines[0].split('|').map((s) => s.trim());
	const out = new Map();
	for (const line of lines.slice(1)) {
		const r = line.split('|').map((s) => s.trim());
		const at = (k) => r[head.indexOf(k)];
		out.set(at('GEOID'), { lat: Number(at('INTPTLAT')), lon: Number(at('INTPTLONG')) });
	}
	return out;
}

/**
 * One ACS table: Map(cbsa → { E001: n, … }), and the same by zip code (ZCTA) when `zips` is
 * true (the 5-year survey is the only one that covers zip codes).
 */
async function readAcsTable(url, file, zips = false) {
	const lines = (await text(await download(url, file))).split(/\r?\n/);
	const head = lines[0].split('|');
	const cols = head.map((h) => h.match(/_E(\d{3})$/)?.[1]);
	const out = new Map();
	const byZip = new Map();
	const rowOf = (r) => {
		const row = {};
		cols.forEach((c, i) => {
			if (c) row[`E${c}`] = num(r[i]);
		});
		return row;
	};
	for (const line of lines) {
		if (line.startsWith('310M')) {
			const r = line.split('|');
			out.set(r[0].slice(-5), rowOf(r));
		} else if (zips && line.startsWith('860Z')) {
			const r = line.split('|');
			byZip.set(r[0].slice(-5), rowOf(r));
		}
	}
	out.zips = byZip;
	return out;
}

async function readAcs() {
	const one = {};
	const five = {};
	for (const t of TABLES) {
		one[t] = await readAcsTable(URLS.acs1(t), `acs1-${ACS1_YEAR}-${t}.dat`);
		five[t] = await readAcsTable(URLS.acs5(t), `acs5-${ACS5_YEAR}-${t}.dat`, true);
	}
	return { one, five };
}

/** Units permitted over the latest 12 months for every CBSA: { month: 'YYYY-MM', units: Map }. */
async function readPermits() {
	const index = await (await fetch(URLS.bpsDir)).text();
	const months = [...index.matchAll(/cbsa(\d{4})y\.txt/g)].map((m) => m[1]).sort();
	const latest = months.at(-1);
	const yy = latest.slice(0, 2);
	const mm = latest.slice(2);
	const prevYear = String(Number(yy) - 1).padStart(2, '0');
	const read = async (code) => {
		const body = await text(
			await download(`${URLS.bpsDir}cbsa${code}y.txt`, `bps-cbsa${code}y.txt`)
		);
		const out = new Map();
		for (const line of body.split(/\r?\n/)) {
			const r = line.split(',');
			if (!/^\d{6}$/.test(r[0]?.trim())) continue;
			// Units: 1-unit, 2-units, 3-4 units, 5+ units (columns 6, 9, 12, 15).
			const units = [6, 9, 12, 15].reduce((n, i) => n + (Number(r[i]) || 0), 0);
			out.set(r[2].trim(), units);
		}
		return out;
	};
	// Year-to-date this year, plus the rest of last year after the same month.
	const ytd = await read(latest);
	const units = new Map(ytd);
	if (mm !== '12') {
		const lastYear = await read(`${prevYear}12`);
		const lastYearYtd = await read(`${prevYear}${mm}`);
		for (const [cbsa, n] of lastYear) {
			units.set(cbsa, (units.get(cbsa) ?? 0) + n - (lastYearYtd.get(cbsa) ?? 0));
		}
	}
	return { month: `20${yy}-${mm}`, units };
}

/** Rows of a CSV file as objects. */
async function csvRows(url, file) {
	const lines = (await text(await download(url, file))).replace(/^\uFEFF/, '').split(/\r?\n/);
	const head = csvLine(lines[0]);
	return lines
		.slice(1)
		.filter(Boolean)
		.map((l) => {
			const r = csvLine(l);
			return Object.fromEntries(head.map((h, i) => [h, r[i]]));
		});
}

/**
 * A Zillow metro file: Map("city|ST" → { now, yearAgo, month }), using the latest month and
 * the same month a year earlier. Zillow names metros "Atlanta, GA", so they're matched by the
 * first city and state.
 */
async function readZillow(url, file) {
	const rows = await csvRows(url, file);
	const months = Object.keys(rows[0]).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k));
	const latest = months.at(-1);
	const yearAgo = months.at(-13);
	const out = new Map();
	for (const r of rows) {
		if (r.RegionType !== 'msa') continue;
		const [city, st] = r.RegionName.split(/,\s*/);
		out.set(`${slug(city.split('-')[0])}|${(st ?? '').trim()}`, {
			now: num(r[latest]),
			yearAgo: num(r[yearAgo]),
			month: latest.slice(0, 7)
		});
	}
	return out;
}

/** Realtor.com's latest month, by CBSA code. */
/**
 * Accommodation (hotels, motels, inns, vacation lodging: NAICS 721) by metro and micro area:
 * Map(cbsa → { jobs, businesses }), from Census County Business Patterns.
 */
async function readLodging() {
	const zip = await download(URLS.cbp, `cbp${CBP_YEAR}msa.zip`);
	const body = execFileSync('unzip', ['-p', zip], { maxBuffer: 200 * 1024 * 1024 }).toString();
	const out = new Map();
	for (const line of body.split(/\r?\n/)) {
		if (!line.includes('"721///"')) continue;
		const r = csvLine(line);
		out.set(r[0], { jobs: num(r[3]), businesses: num(r[8]) });
	}
	return out;
}

async function readRealtor() {
	const rows = await csvRows(URLS.realtor, 'realtor-metro.csv');
	const out = new Map();
	for (const r of rows) {
		if (!/^\d{6}$/.test(r.month_date_yyyymm ?? '')) continue;
		out.set(r.cbsa_code, {
			month: `${r.month_date_yyyymm.slice(0, 4)}-${r.month_date_yyyymm.slice(4)}`,
			days_on_market: num(r.median_days_on_market),
			listings_for_sale: num(r.active_listing_count),
			new_listings: num(r.new_listing_count),
			pending_listings: num(r.pending_listing_count),
			median_listing_price: num(r.median_listing_price),
			listings_change_1y:
				r.active_listing_count_yy === ''
					? undefined
					: round(Number(r.active_listing_count_yy) * 100),
			price_reduced_share:
				r.price_reduced_share === '' ? undefined : round(Number(r.price_reduced_share) * 100)
		});
	}
	return out;
}

/** Zip code → CBSA (through the county with the most of the zip's land) and its center. */
async function readZips(countyToCbsa) {
	const rel = (await text(await download(URLS.zctaCounty, 'zcta-county.txt'))).split(/\r?\n/);
	const head = rel[0].split('|');
	const at = (r, k) => r[head.indexOf(k)];
	const best = new Map();
	for (const line of rel.slice(1)) {
		const r = line.split('|');
		const zip = at(r, 'GEOID_ZCTA5_20');
		if (!zip) continue;
		const land = Number(at(r, 'AREALAND_PART')) || 0;
		const county = at(r, 'GEOID_COUNTY_20');
		if (!best.has(zip) || land > best.get(zip).land) best.set(zip, { land, county });
	}
	const gazLines = (key, url, file) =>
		download(url, file).then((zip) =>
			execFileSync('unzip', ['-p', zip], { maxBuffer: 200 * 1024 * 1024 })
				.toString()
				.split(/\r?\n/)
				.filter(Boolean)
		);
	const zg = await gazLines('zcta', URLS.zctaGaz, `gaz-zcta-${GAZ_YEAR}.zip`);
	const zh = zg[0].split('|').map((s) => s.trim());
	const out = new Map();
	for (const line of zg.slice(1)) {
		const r = line.split('|').map((s) => s.trim());
		const zip = r[zh.indexOf('GEOID')];
		const cbsa = countyToCbsa.get(best.get(zip)?.county);
		if (!cbsa) continue;
		out.set(zip, {
			cbsa,
			lat: Number(r[zh.indexOf('INTPTLAT')]),
			lon: Number(r[zh.indexOf('INTPTLONG')])
		});
	}
	// Towns and cities, for naming each zip after the closest one.
	const pg = await gazLines('place', URLS.placeGaz, `gaz-place-${GAZ_YEAR}.zip`);
	const ph = pg[0].split('|').map((s) => s.trim());
	const places = pg.slice(1).map((line) => {
		const r = line.split('|').map((s) => s.trim());
		return {
			name: r[ph.indexOf('NAME')]
				.replace(/ (city|town|village|borough|CDP|municipality|city and borough)$/i, '')
				.replace(/ \(balance\)$/, ''),
			lat: Number(r[ph.indexOf('INTPTLAT')]),
			lon: Number(r[ph.indexOf('INTPTLONG')])
		};
	});
	// A coarse grid so each zip only checks nearby places.
	const grid = new Map();
	const cell = (lat, lon) => `${Math.floor(lat * 2)}|${Math.floor(lon * 2)}`;
	for (const p of places) {
		const k = cell(p.lat, p.lon);
		if (!grid.has(k)) grid.set(k, []);
		grid.get(k).push(p);
	}
	for (const z of out.values()) {
		let bestPlace = null;
		const [la, lo] = [Math.floor(z.lat * 2), Math.floor(z.lon * 2)];
		for (let i = -1; i <= 1; i++)
			for (let j = -1; j <= 1; j++)
				for (const p of grid.get(`${la + i}|${lo + j}`) ?? []) {
					const d = (p.lat - z.lat) ** 2 + (p.lon - z.lon) ** 2;
					if (!bestPlace || d < bestPlace.d) bestPlace = { p, d };
				}
		z.place = bestPlace?.p.name;
	}
	return out;
}

const STATE_FIPS = {
	AL: '01',
	AK: '02',
	AZ: '04',
	AR: '05',
	CA: '06',
	CO: '08',
	CT: '09',
	DE: '10',
	DC: '11',
	FL: '12',
	GA: '13',
	HI: '15',
	ID: '16',
	IL: '17',
	IN: '18',
	IA: '19',
	KS: '20',
	KY: '21',
	LA: '22',
	ME: '23',
	MD: '24',
	MA: '25',
	MI: '26',
	MN: '27',
	MS: '28',
	MO: '29',
	MT: '30',
	NE: '31',
	NV: '32',
	NH: '33',
	NJ: '34',
	NM: '35',
	NY: '36',
	NC: '37',
	ND: '38',
	OH: '39',
	OK: '40',
	OR: '41',
	PA: '42',
	RI: '44',
	SC: '45',
	SD: '46',
	TN: '47',
	TX: '48',
	UT: '49',
	VT: '50',
	VA: '51',
	WA: '53',
	WV: '54',
	WI: '55',
	WY: '56'
};

/**
 * BLS: monthly unemployment (LAUS, metro and micro areas) and jobs (CES total nonfarm, metro
 * areas only). Series are keyed by the first state in the area's name. Returns
 * Map(cbsa → { unemployment_rate, job_growth_1y, month }), or null with no key.
 * The answer is cached in .cache/research/bls.json; --refresh asks BLS again.
 */
async function readBls(areas) {
	try {
		process.loadEnvFile(join(ROOT, '.env'));
	} catch {
		// no .env file
	}
	const key = process.env.BLS_API_KEY;
	const cacheFile = join(CACHE, 'bls.json');
	let series;
	if (!REFRESH && (await exists(cacheFile))) {
		series = JSON.parse(await text(cacheFile));
	} else {
		if (!key) {
			console.log('  no BLS_API_KEY in .env: skipping BLS job growth and monthly unemployment');
			return null;
		}
		const ids = [];
		for (const a of areas) {
			const st = STATE_FIPS[a.state];
			if (!st) continue;
			ids.push(`LAU${a.kind === 'metro' ? 'MT' : 'MC'}${st}${a.cbsa}00000003`);
			// Jobs (total nonfarm) and average hourly earnings (total private), metros only.
			if (a.kind === 'metro')
				ids.push(`SMU${st}${a.cbsa}0000000001`, `SMU${st}${a.cbsa}0500000003`);
		}
		const year = new Date().getFullYear();
		series = {};
		process.stdout.write(`  asking BLS for ${ids.length} series … `);
		for (let i = 0; i < ids.length; i += 50) {
			const res = await fetch('https://api.bls.gov/publicAPI/v2/timeseries/data/', {
				method: 'POST',
				headers: { 'content-type': 'application/json' },
				body: JSON.stringify({
					seriesid: ids.slice(i, i + 50),
					startyear: String(year - 1),
					endyear: String(year),
					registrationkey: key
				})
			});
			const body = await res.json();
			if (body.status !== 'REQUEST_SUCCEEDED') throw new Error(`BLS: ${body.message?.join(' ')}`);
			for (const s of body.Results.series) if (s.data?.length) series[s.seriesID] = s.data;
		}
		console.log('done');
		await writeFile(cacheFile, JSON.stringify(series));
	}
	const out = new Map();
	for (const [id, data] of Object.entries(series)) {
		const cbsa = id.startsWith('LAU') ? id.slice(7, 12) : id.slice(5, 10);
		const row = out.get(cbsa) ?? {};
		const latest = data.find((d) => num(d.value) !== undefined && /^M(0\d|1[0-2])$/.test(d.period));
		if (!latest) continue;
		if (id.startsWith('LAU')) {
			row.unemployment_rate = num(latest.value);
			row.month = `${latest.year}-${latest.period.slice(1)}`;
		} else {
			const before = data.find(
				(d) => d.year === String(Number(latest.year) - 1) && d.period === latest.period
			);
			const [now, then] = [num(latest.value), num(before?.value)];
			const growth = now && then ? round(((now - then) / then) * 100) : undefined;
			if (id.endsWith('0500000003')) {
				row.wage_growth_1y = growth;
				row.hourly_earnings = now;
			} else {
				row.job_growth_1y = growth;
				row.jobsMonth = `${latest.year}-${latest.period.slice(1)}`;
			}
		}
		out.set(cbsa, row);
	}
	return out;
}

/** "St. Louis city, MO", "LaSalle County" or the FBI's "LA SALLE" → "STLOUISCITY", "LASALLE". */
function countyKey(name) {
	return name
		.toUpperCase()
		.replace(/ (COUNTY|PARISH|BOROUGH|CENSUS AREA|MUNICIPALITY|CITY AND BOROUGH)$/, '')
		.replace(/[^A-Z]/g, '');
}

/**
 * New York's own county totals (DCJS, every police agency in the state including the NYPD), for
 * the latest year: Map("NY|KEY" → { violent, property }) and the year.
 */
async function readNyCrime() {
	const rows = await csvRows(URLS.nyCrime, 'ny-dcjs-index-crimes.csv');
	const totals = rows.filter((r) => r.Agency === 'County Total');
	const year = Math.max(...totals.map((r) => Number(r.Year)).filter(Boolean));
	const out = new Map();
	for (const r of totals.filter((r) => Number(r.Year) === year))
		out.set(`NY|${countyKey(r.County)}`, {
			violent: num(r['Violent Total']),
			property: num(r['Property Total'])
		});
	return { counties: out, year };
}

/**
 * North Carolina's own counts by agency (SBI). The SBI only offers a report viewer, so this opens
 * it and asks for its CSV export with the same session.
 */
async function ncCrimeFile() {
	const path = join(CACHE, 'nc-sbi-index-offenses.csv');
	if (!REFRESH && (await exists(path))) return path;
	process.stdout.write('  downloading nc-sbi-index-offenses.csv … ');
	const headers = { 'user-agent': 'Mozilla/5.0 (realtalk-research-build)' };
	const page = await fetch(URLS.ncCrimeViewer, { headers });
	const cookie = page.headers
		.getSetCookie()
		.map((c) => c.split(';')[0])
		.join('; ');
	const base = (await page.text())
		.match(/"ExportUrlBase":"([^"]+)"/)?.[1]
		?.replace(/\\u0026/g, '&');
	if (!base) throw new Error('NC SBI report viewer changed: no export link');
	const res = await fetch(new URL(base + 'CSV', URLS.ncCrimeViewer), {
		headers: { ...headers, cookie }
	});
	if (!res.ok) throw new Error(`${res.status} for the NC SBI export`);
	await writeFile(path, Buffer.from(await res.arrayBuffer()));
	console.log('done');
	return path;
}

const NC_VIOLENT = ['Murder', 'Rape', 'Robbery', 'Aggravated Assault'];
const NC_PROPERTY = ['Burglary', 'Larceny', 'Motor Vehicle Theft'];

/**
 * North Carolina county totals, only for counties whose sheriff reported (an agency that sent
 * nothing shows as 0, and the sheriff covers everyone outside town limits):
 * Map("NC|KEY" → { violent, property }) and the year.
 */
async function readNcCrime() {
	const lines = (await text(await ncCrimeFile())).replace(/^\uFEFF/, '').split(/\r?\n/);
	const head = csvLine(lines[0]);
	const col = (n) => head.indexOf(n);
	const sums = new Map();
	let year = 0;
	for (const line of lines.slice(1).filter(Boolean)) {
		const r = csvLine(line);
		const [county, agency, y, total, offense, count] = [
			r[col('County')],
			r[col('Agency')],
			Number(r[col('AgencyYear')]),
			num(r[col('AgencyOffenseTotalsForYear')]),
			r[col('OffenseGroupNameLabel')],
			num(r[col('OffenseCount')])
		];
		if (!county || !agency || !y) continue;
		year = Math.max(year, y);
		const c = (
			sums.has(county) ? sums : sums.set(county, { violent: 0, property: 0, sheriff: false })
		).get(county);
		if (/sheriff/i.test(agency) && total > 0) c.sheriff = true;
		if (NC_VIOLENT.includes(offense)) c.violent += count ?? 0;
		if (NC_PROPERTY.includes(offense)) c.property += count ?? 0;
	}
	const out = new Map();
	for (const [county, c] of sums)
		if (c.sheriff) out.set(`NC|${countyKey(county)}`, { violent: c.violent, property: c.property });
	return { counties: out, year };
}

/**
 * Big employers moving in (David, December 4, 2026): chip plants, data centers, Amazon and other
 * big warehouses, factories, headquarters and the like, collected from company and state
 * announcements into job-announcements.json (re-checked by hand, not automatically). Each one
 * counts by how likely its jobs are to show up: built or being built in full, announced at 60%,
 * delayed at 30%, paused or cancelled not at all.
 */
const ANNOUNCEMENT_WEIGHT = {
	open: 1,
	under_construction: 1,
	announced: 0.6,
	delayed: 0.3,
	paused: 0,
	cancelled: 0
};
/** Kinds of employer whose jobs mostly pay above the local median (everything but warehouses). */
const LOWER_PAY = new Set(['logistics']);

/**
 * Short-term rental rules (scripts/research/str-regulations.json, built by hand from city and
 * county codes, re-checked quarterly): Map market id → { level, places }. `level` is the most
 * permissive researched place in the market (0 banned, 1 restricted, 2 permit, 3 open), since
 * an investor can buy in whichever part allows it.
 */
const STR_LEVELS = ['banned', 'restricted', 'permit', 'open'];
async function readStrRules() {
	const file = join(ROOT, 'scripts/research/str-regulations.json');
	if (!(await exists(file))) return null;
	const body = JSON.parse(await text(file));
	const out = new Map();
	for (const p of body.places ?? []) {
		const entry = out.get(p.market_id) ?? { level: undefined, places: [] };
		const n = STR_LEVELS.indexOf(p.level);
		if (n >= 0 && (entry.level === undefined || n > entry.level)) entry.level = n;
		entry.places.push({
			place: p.place,
			place_type: p.place_type,
			level: p.level ?? null,
			owner_occupied_only: p.owner_occupied_only ?? null,
			permit_cap: p.permit_cap ?? null,
			night_cap: p.night_cap ?? null,
			min_nights: p.min_nights ?? null,
			pending_changes: p.pending_changes || '',
			note: p.note || '',
			source_name: p.source_name || '',
			source_url: p.source_url || '',
			checked: p.checked || ''
		});
		out.set(p.market_id, entry);
	}
	out.checked = body.built;
	return out;
}

async function readAnnouncements(pop) {
	const file = join(ROOT, 'scripts/research/job-announcements.json');
	if (!(await exists(file))) return null;
	const raw = JSON.parse(await text(file));
	const cbsaOf = new Map();
	for (const p of pop.values())
		for (const fips of p.counties) {
			const [county, st] = (countyNames.get(fips) ?? '').split(/,\s*/);
			if (st) cbsaOf.set(`${st}|${countyKey(county)}`, p.cbsa);
		}
	const out = new Map();
	let matched = 0;
	for (const a of raw.announcements) {
		// A project across two counties ("Butts; Douglas") counts toward the first one in a market.
		const cbsa = (a.county ?? '')
			.split(/[;/]/)
			.map((c) => cbsaOf.get(`${a.state}|${countyKey(c.trim())}`))
			.find(Boolean);
		if (!cbsa) continue;
		matched++;
		const w = ANNOUNCEMENT_WEIGHT[a.status] ?? 0;
		const m = (
			out.has(cbsa) ? out : out.set(cbsa, { jobs: 0, higherPay: 0, investment: 0, list: [] })
		).get(cbsa);
		m.jobs += (a.jobs ?? 0) * w;
		if (!LOWER_PAY.has(a.category)) m.higherPay += (a.jobs ?? 0) * w;
		m.investment += (a.investment_usd ?? 0) * w;
		m.list.push({
			name: a.project ? `${a.company}: ${a.project}` : a.company,
			company: a.company,
			category: a.category,
			city: a.city,
			jobs: a.jobs ?? undefined,
			investment_usd: a.investment_usd ?? undefined,
			status: a.status,
			announced: a.announced ?? undefined,
			opens: a.opens ?? undefined,
			url: a.source_url
		});
	}
	for (const m of out.values()) m.list.sort((x, y) => (y.jobs ?? 0) - (x.jobs ?? 0));
	console.log(
		`  big employers: ${matched} of ${raw.announcements.length} announcements matched to markets`
	);
	out.checked = raw.checked;
	return out;
}

/**
 * FBI crime by CBSA from crime.mjs's county totals: Map(cbsa → { violent, property, covered }),
 * or null if crime.mjs hasn't been run.
 */
async function readCrime(pop) {
	const file = join(CACHE, 'crime-by-county.json');
	if (!(await exists(file))) {
		console.log('  no FBI crime data yet (run scripts/research/crime.mjs): skipping crime');
		return null;
	}
	const raw = JSON.parse(await text(file));
	const { from, to } = raw;
	const counties = {};
	for (const [k, c] of Object.entries(raw.counties)) {
		const [st, name] = k.split('|');
		const key = `${st}|${countyKey(name)}`;
		const into = (counties[key] ??= { violent: 0, property: 0, population: 0 });
		into.violent += c.violent;
		into.property += c.property;
		into.population += c.population;
	}
	// Where a state publishes complete county totals, they replace the FBI's (which miss agencies
	// such as the NYPD and some sheriffs). Their population is the whole county.
	const states = [];
	for (const [label, read] of [
		['New York DCJS', readNyCrime],
		['North Carolina SBI', readNcCrime]
	]) {
		try {
			const { counties: got, year } = await read();
			let used = 0;
			for (const [key, c] of got) {
				const people = countyPopulation.get(key);
				if (!people || c.violent === undefined || c.property === undefined) continue;
				counties[key] = { ...c, population: people };
				used++;
			}
			states.push(`${label} ${year}: ${used} counties`);
		} catch (e) {
			console.log(`  ${label} crime skipped: ${e.message}`);
		}
	}
	// Counts copied by hand from other states' official reports (state-crime.json), where the
	// FBI is missing agencies. Not updated automatically.
	const noted = JSON.parse(await text(join(ROOT, 'scripts/research/state-crime.json')));
	let notedUsed = 0;
	for (const e of noted.counties) {
		const key = `${e.state}|${countyKey(e.county)}`;
		const people = e.population ?? countyPopulation.get(key);
		if (!people) {
			console.log(`  state-crime.json: no population for ${e.county}, ${e.state}`);
			continue;
		}
		const fbi = counties[key];
		counties[key] =
			e.mode === 'add'
				? {
						violent: (fbi?.violent ?? 0) + e.violent,
						property: (fbi?.property ?? 0) + e.property,
						population: countyPopulation.get(key) ?? people
					}
				: { violent: e.violent, property: e.property, population: people };
		notedUsed++;
	}
	states.push(`state reports (checked ${noted.checked}): ${notedUsed} counties`);
	if (states.length) console.log(`  state crime: ${states.join('; ')}`);
	const out = new Map();
	for (const p of pop.values()) {
		const sum = { violent: 0, property: 0, covered: 0 };
		for (const fips of p.counties) {
			const [county, st] = (countyNames.get(fips) ?? '').split(/,\s*/);
			const c = counties[`${st}|${countyKey(county ?? '')}`];
			if (!c) continue;
			sum.violent += c.violent;
			sum.property += c.property;
			sum.covered += c.population;
		}
		out.set(p.cbsa, sum);
	}
	out.span = `${from} to ${to}`;
	out.states = states;
	out.noted = noted;
	return out;
}

/** Below this share of residents covered by reporting agencies, crime isn't shown. */
const MIN_CRIME_COVERAGE = 0.5;

// ---------- build ----------

function acsMetrics(cbsa, acs, zip = null) {
	const pick = (t) =>
		zip ? (acs.five[t].zips.get(zip) ?? {}) : (acs.one[t].get(cbsa) ?? acs.five[t].get(cbsa) ?? {});
	const survey = zip
		? 'acs5'
		: acs.one.b25003.has(cbsa)
			? 'acs1'
			: acs.five.b25003.has(cbsa)
				? 'acs5'
				: null;
	const year = survey === 'acs1' ? ACS1_YEAR : ACS5_YEAR;
	const income = pick('b19013');
	const tenure = pick('b25003');
	const vacancy = pick('b25004');
	const units = pick('b25024');
	const built = pick('b25035');
	const rent = pick('b25064');
	const value = pick('b25077');
	const work = pick('b23025');
	const industry = pick('c24050');
	const people = pick('b01003');
	const taxes = pick('b25103');
	const burden = pick('b25071');
	const incomeByTenure = pick('b25119');

	const industries =
		industry.E001 > 0
			? INDUSTRIES.map((name, i) => ({
					name,
					share: pct(industry[`E${String(i + 2).padStart(3, '0')}`], industry.E001)
				}))
					.filter((x) => x.share !== undefined)
					.sort((a, b) => b.share - a.share)
			: [];

	const renters = tenure.E003;
	const forRent = vacancy.E002;
	const rentedNotOccupied = vacancy.E003;
	const apartments = [units.E006, units.E007, units.E008, units.E009].every((n) => n !== undefined)
		? units.E006 + units.E007 + units.E008 + units.E009
		: undefined;
	const medianRent = rent.E001;
	const medianValue = value.E001;

	return {
		survey,
		industries,
		people: people.E001,
		metrics: {
			unemployment_rate: pct(work.E005, work.E003),
			top_industry_share: industries[0]?.share,
			median_household_income: income.E001,
			median_price: medianValue,
			median_rent: medianRent,
			price_to_rent: medianValue && medianRent ? round(medianValue / (medianRent * 12)) : undefined,
			renter_units: renters,
			renter_share: pct(renters, tenure.E001),
			vacant_units: vacancy.E001,
			seasonal_homes: vacancy.E006,
			// Vacation homes: held for seasonal, recreational or occasional use, out of every home.
			seasonal_share:
				vacancy.E006 !== undefined && tenure.E001 + vacancy.E001 > 0
					? pct(vacancy.E006, tenure.E001 + vacancy.E001)
					: undefined,
			vacant_for_rent: forRent,
			rented_not_occupied: rentedNotOccupied,
			// Census's rental vacancy rate: for rent ÷ (renters + rented, not moved in + for rent).
			rental_vacancy_rate:
				renters !== undefined && forRent !== undefined && rentedNotOccupied !== undefined
					? pct(forRent, renters + rentedNotOccupied + forRent)
					: undefined,
			multifamily_share: pct(apartments, units.E001),
			median_home_age: built.E001 ? year - built.E001 : undefined,
			// Median real estate taxes paid by owners, and that as a share of the median home value.
			property_tax_annual: taxes.E001,
			property_tax_rate:
				taxes.E001 && medianValue ? round((taxes.E001 / medianValue) * 100, 2) : undefined,
			// The tenants: renters' median household income, and median rent as a share of income.
			renter_income: incomeByTenure.E003,
			rent_burden: burden.E001
		}
	};
}

const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

async function main() {
	await mkdir(CACHE, { recursive: true });
	console.log('Reading Census files');
	const [pop, centers, acs, permits, zori, zhvi, zhviLow, realtor, lodging] = [
		await readPopulation(),
		await readCenters(),
		await readAcs(),
		await readPermits(),
		await readZillow(URLS.zori, 'zillow-zori-metro.csv'),
		await readZillow(URLS.zhvi, 'zillow-zhvi-metro.csv'),
		await readZillow(URLS.zhviLow, 'zillow-zhvi-low-metro.csv'),
		await readRealtor(),
		await readLodging()
	];
	const bls = await readBls(
		[...pop.values()].map((p) => ({
			cbsa: p.cbsa,
			kind: p.kind,
			state: placeOf(p.cbsa, p.title).state
		}))
	);
	const crime = await readCrime(pop);
	const announced = await readAnnouncements(pop);
	const strRules = await readStrRules();
	const matched = { zillow: 0, realtor: 0, bls: 0, crime: 0 };
	const zillowMonth = [...zori.values()][0]?.month;
	const realtorMonth = [...realtor.values()][0]?.month;

	const markets = [];
	const used = new Set();
	for (const p of pop.values()) {
		const at = centers.get(p.cbsa);
		if (!at || !p.population) continue;
		const place = placeOf(p.cbsa, p.title);
		let id = `${slug(place.name)}-${place.state.toLowerCase()}`;
		if (used.has(id)) id = `${id}-${p.cbsa}`;
		used.add(id);
		const { survey, metrics, industries } = acsMetrics(p.cbsa, acs);
		const permitUnits = permits.units.get(p.cbsa);
		// Zillow names metros by their first city; try Census's first city, then ours.
		const zKeys = [
			`${slug(p.title.split(/,\s*/)[0].split(/--|-/)[0].split('/')[0])}|${place.state}`,
			`${slug(place.name)}|${place.state}`
		];
		const fromZillow = (z) => zKeys.map((k) => z.get(k)).find(Boolean);
		const rent = fromZillow(zori);
		const value = fromZillow(zhvi);
		const lowValue = fromZillow(zhviLow);
		const listings = realtor.get(p.cbsa);
		if (rent || value) matched.zillow++;
		if (listings) matched.realtor++;
		const jobs = bls?.get(p.cbsa);
		if (jobs) matched.bls++;
		const c = crime?.get(p.cbsa);
		const coverage = c ? Math.min(c.covered / p.population, 1) : 0;
		const crimeOk = c && coverage >= MIN_CRIME_COVERAGE;
		if (crimeOk) matched.crime++;
		const per1000 = (n) => round((n / c.covered) * 1000);
		const growth = (z) =>
			z?.now && z?.yearAgo ? round(((z.now - z.yearAgo) / z.yearAgo) * 100) : undefined;
		markets.push({
			id,
			cbsa: p.cbsa,
			name: place.name,
			state: place.state,
			full_name: p.title,
			kind: p.kind,
			tier:
				p.population >= PRIMARY_MIN
					? 'primary'
					: p.population >= SECONDARY_MIN
						? 'secondary'
						: 'tertiary',
			parent: null,
			lat: round(at.lat, 4),
			lon: round(at.lon, 4),
			survey,
			metrics: clean({
				population: p.population,
				population_growth_1y: p.population_growth_1y,
				net_migration: p.net_migration,
				...metrics,
				permits_12m: permitUnits,
				permits_per_1000:
					permitUnits !== undefined ? round((permitUnits / p.population) * 1000) : undefined,
				rent_growth_1y: growth(rent),
				asking_rent: rent?.now ? Math.round(rent.now) : undefined,
				price_growth_1y: growth(value),
				typical_value: value?.now ? Math.round(value.now) : undefined,
				entry_value: lowValue?.now ? Math.round(lowValue.now) : undefined,
				// How much more a typical home is worth than one in the cheapest third, in percent.
				value_gap:
					value?.now && lowValue?.now ? round((value.now / lowValue.now - 1) * 100, 0) : undefined,
				days_on_market: listings?.days_on_market,
				listings_for_sale: listings?.listings_for_sale,
				median_listing_price: listings?.median_listing_price,
				new_listings: listings?.new_listings,
				pending_listings: listings?.pending_listings,
				// For flips: how much comes up to buy, and how much sells, per 1,000 residents a month.
				new_listings_per_1000:
					listings?.new_listings !== undefined
						? round((listings.new_listings / p.population) * 1000, 2)
						: undefined,
				pending_per_1000:
					listings?.pending_listings !== undefined
						? round((listings.pending_listings / p.population) * 1000, 2)
						: undefined,
				// Homes under contract for every 100 listed: how fast listings are getting bought.
				pending_ratio:
					listings?.pending_listings !== undefined && listings?.listings_for_sale > 0
						? round((listings.pending_listings / listings.listings_for_sale) * 100, 0)
						: undefined,
				listings_change_1y: listings?.listings_change_1y,
				price_reduced_share: listings?.price_reduced_share,
				// BLS's monthly figures replace the yearly survey's when there's a key.
				...(jobs?.unemployment_rate !== undefined
					? { unemployment_rate: jobs.unemployment_rate }
					: {}),
				job_growth_1y: jobs?.job_growth_1y,
				wage_growth_1y: jobs?.wage_growth_1y,
				hourly_earnings: jobs?.hourly_earnings,
				lodging_jobs: lodging.get(p.cbsa)?.jobs,
				lodging_businesses: lodging.get(p.cbsa)?.businesses,
				lodging_jobs_per_1000:
					lodging.get(p.cbsa)?.jobs !== undefined
						? round((lodging.get(p.cbsa).jobs / p.population) * 1000)
						: undefined,
				...(crimeOk
					? {
							violent_crime_per_1000: per1000(c.violent),
							property_crime_per_1000: per1000(c.property),
							crime_coverage: round(coverage * 100, 0)
						}
					: {}),
				// Big employers moving in, per 1,000 residents (0 when none were found).
				...(announced
					? {
							new_jobs_per_1000: round(((announced.get(p.cbsa)?.jobs ?? 0) / p.population) * 1000),
							higher_pay_jobs_per_1000: round(
								((announced.get(p.cbsa)?.higherPay ?? 0) / p.population) * 1000
							),
							new_investment_per_resident: Math.round(
								(announced.get(p.cbsa)?.investment ?? 0) / p.population
							)
						}
					: {})
			}),
			industries,
			projects: announced?.get(p.cbsa)?.list ?? []
		});
	}

	// Parents: secondary → nearest primary; tertiary → nearest secondary, or the nearest
	// primary when no secondary is close. Nothing farther than MAX_MILES: a place with nothing
	// that close (much of Alaska, for one) stands on its own.
	const nearest = (m, pool) => {
		let best = null;
		for (const c of pool) {
			const d = miles(m, c);
			if (!best || d < best.d) best = { c, d };
		}
		return best;
	};
	const primaries = markets.filter((m) => m.tier === 'primary');
	const secondaries = markets.filter((m) => m.tier === 'secondary');
	for (const m of markets) {
		if (m.tier === 'primary') continue;
		let near = m.tier === 'secondary' ? nearest(m, primaries) : nearest(m, secondaries);
		if (m.tier === 'tertiary' && (!near || near.d > MAX_MILES)) near = nearest(m, primaries);
		if (!near || near.d > MAX_MILES) continue;
		m.parent = near.c.id;
		m.distance_mi = Math.round(near.d);
	}

	markets.sort((a, b) => b.metrics.population - a.metrics.population);

	// Short-term rental rules, where they've been researched (most of the top STR markets).
	let strMatched = 0;
	for (const m of markets) {
		const r = strRules?.get(m.id);
		if (!r) continue;
		strMatched++;
		m.str_rules = r.places;
		if (r.level !== undefined) m.metrics.str_rules_level = r.level;
	}
	if (strRules)
		console.log(`Short-term rental rules: ${strMatched} of ${strRules.size} markets matched`);

	// Neighborhoods: every zip code with HOOD_MIN_PEOPLE or more, inside its market.
	const countyToCbsa = new Map(
		[...pop.values()].flatMap((p) => p.counties.map((c) => [c, p.cbsa]))
	);
	const idOf = new Map(markets.map((m) => [m.cbsa, m.id]));
	const zips = await readZips(countyToCbsa);
	const hoods = {};
	let hoodCount = 0;
	for (const [zip, z] of zips) {
		const market = idOf.get(z.cbsa);
		if (!market) continue;
		const { metrics, people } = acsMetrics(null, acs, zip);
		if (!people || people < HOOD_MIN_PEOPLE) continue;
		(hoods[market] ??= []).push({
			id: zip,
			name: z.place ? `${zip} · ${z.place} area` : zip,
			metrics: clean({ population: people, ...metrics })
		});
		hoodCount++;
	}
	for (const list of Object.values(hoods))
		list.sort((a, b) => b.metrics.population - a.metrics.population);
	for (const m of markets) {
		const list = hoods[m.id] ?? [];
		m.hood_count = list.length;
		// The likelihood of finding a cash-flowing long-term rental: the share of the market's
		// neighborhoods where a typical rental cash flows (src/lib/learn/markets/cashflow.js).
		const checked = list.map((h) => typicalRental(h.metrics)).filter(Boolean);
		if (checked.length >= 3) {
			m.metrics.cash_flow_zip_share = round(
				(checked.filter((t) => t.cashFlow >= 0).length / checked.length) * 100,
				0
			);
			m.metrics.cash_flow_zips_checked = checked.length;
		}
	}
	const body = {
		as_of: permits.month,
		sources: [
			{
				name: `U.S. Census Bureau population estimates (July 1, ${POP_YEAR})`,
				url: 'https://www.census.gov/programs-surveys/popest.html'
			},
			{
				name: `U.S. Census Bureau American Community Survey (${ACS1_YEAR} 1-year; ${ACS5_YEAR - 4}–${ACS5_YEAR} 5-year for smaller areas)`,
				url: 'https://www.census.gov/programs-surveys/acs.html'
			},
			{
				name: `U.S. Census Bureau Building Permits Survey (12 months through ${permits.month})`,
				url: 'https://www.census.gov/construction/bps/'
			},
			...(bls?.size
				? [
						{
							name: `U.S. Bureau of Labor Statistics, local jobs and unemployment (${[...bls.values()].find((b) => b.month)?.month})`,
							url: 'https://www.bls.gov/lau/'
						}
					]
				: []),
			...(crime
				? [
						{
							name: `FBI Crime Data Explorer, offenses reported by local agencies (${crime.span})`,
							url: 'https://cde.ucr.cjis.gov/'
						},
						{
							name: 'New York State Division of Criminal Justice Services, index crimes by county (replaces the FBI for New York counties)',
							url: 'https://data.ny.gov/Public-Safety/Index-Crimes-by-County-and-Agency-Beginning-1990/ca8h-8gjq'
						},
						{
							name: 'North Carolina SBI, index offenses by agency (replaces the FBI for North Carolina counties whose sheriff reported)',
							url: 'https://ncsbi.gov/Services/Crime-Statistics/Summary-Statistics'
						},
						...Object.values(crime.noted.sources).map((src) => ({
							name: `${src.name} (copied by hand ${crime.noted.checked} where the FBI is missing agencies)`,
							url: src.url
						}))
					]
				: []),
			...(strRules
				? [
						{
							name: `Short-term rental rules: city and county codes and permit pages, checked ${strRules.checked} (each place links to its source)`,
							url: ''
						}
					]
				: []),
			...(announced
				? [
						{
							name: `Big employers moving in: company and state announcements, checked ${announced.checked}`,
							url: ''
						}
					]
				: []),
			{
				name: `Zillow Observed Rent Index and Home Value Index (${zillowMonth})`,
				url: 'https://www.zillow.com/research/data/'
			},
			{
				name: `U.S. Census Bureau County Business Patterns (${CBP_YEAR}, lodging)`,
				url: 'https://www.census.gov/programs-surveys/cbp.html'
			},
			{
				name: `Realtor.com Economic Research (${realtorMonth})`,
				url: 'https://www.realtor.com/research/data/'
			}
		],
		built: new Date().toISOString().slice(0, 10),
		markets
	};
	await mkdir(dirname(OUT), { recursive: true });
	await addExtras(body);
	await addSchools(body, { hoods });
	await writeFile(OUT, JSON.stringify(body));
	await writeFile(
		HOODS_OUT,
		JSON.stringify({
			as_of: body.as_of,
			sources: [
				{
					name: `U.S. Census Bureau American Community Survey (${ACS5_YEAR - 4}–${ACS5_YEAR} 5-year, by zip code)`,
					url: 'https://www.census.gov/programs-surveys/acs.html'
				},
				SCHOOL_SOURCE
			],
			hoods
		})
	);
	console.log(
		`Matched ${matched.zillow} markets to Zillow, ${matched.realtor} to Realtor.com and ${matched.bls} to BLS; crime for ${matched.crime}; ${hoodCount} zip-code neighborhoods`
	);
	const count = (t) => markets.filter((m) => m.tier === t).length;
	console.log(
		`Wrote ${markets.length} markets (${count('primary')} primary, ${count('secondary')} secondary, ${count('tertiary')} tertiary) to ${OUT.replace(ROOT + '/', '')}`
	);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
