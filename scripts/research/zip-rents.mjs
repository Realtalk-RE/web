#!/usr/bin/env node
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { Readable } from 'node:stream';
import { fileURLToPath } from 'node:url';
import { parseZillowZip } from '../../src/lib/server/research/zipPrices.js';
import {
	RENTER_BEDS_TABLE,
	ZILLOW_RENT_FILE,
	mergeZipRents,
	parseRenterBeds
} from '../../src/lib/server/research/zipRents.js';

const ACS_YEAR = 2024;
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE_DIR = join(ROOT, '.cache', 'research', 'zip-rents');
const OUT = join(ROOT, 'src', 'lib', 'server', 'research', 'zip-rents.json');
const ZILLOW = `https://files.zillowstatic.com/research/public_csvs/zori/${ZILLOW_RENT_FILE}`;
const CENSUS = `https://www2.census.gov/programs-surveys/acs/summary_file/${ACS_YEAR}/table-based-SF/data/5YRData/acsdt5y${ACS_YEAR}-${RENTER_BEDS_TABLE}.dat`;
const REFRESH = process.argv.includes('--refresh');

async function cached(name, url, keep = () => true) {
	const file = join(CACHE_DIR, name);
	const fresh = await stat(file).then(
		() => !REFRESH,
		() => false
	);
	if (fresh) return readFile(file, 'utf8');
	console.log(`Downloading ${name}`);
	const res = await fetch(url);
	if (!res.ok) throw new Error(`${name}: ${res.status}`);
	const lines = [];
	for await (const line of createInterface({ input: Readable.fromWeb(res.body) }))
		if (keep(line)) lines.push(line);
	const text = lines.join('\n');
	await mkdir(CACHE_DIR, { recursive: true });
	await writeFile(file, text);
	return text;
}

const [zillow, census] = await Promise.all([
	cached('zillow-rents.csv', ZILLOW),
	cached('renter-beds.dat', CENSUS, (line) => /^(GEO_ID|860Z200US)/.test(line))
]);
const built = mergeZipRents(parseZillowZip(zillow, 1), parseRenterBeds(census.split('\n')));
await writeFile(OUT, JSON.stringify(built));
console.log(`zip-rents.json: ${Object.keys(built.zips).length} zips as of ${built.as_of}`);
