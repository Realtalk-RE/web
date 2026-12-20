#!/usr/bin/env node
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
	ZILLOW_ZIP_FILES,
	mergeZillow,
	parseZillowZip,
	parseZipPrices
} from '../../src/lib/server/research/zipPrices.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE_DIR = join(ROOT, '.cache', 'research', 'zip-prices');
const ZILLOW = 'https://files.zillowstatic.com/research/public_csvs/zhvi';
const OUT = join(ROOT, 'src', 'lib', 'server', 'research', 'zip-prices.json');
const URL =
	'https://econdata.s3-us-west-2.amazonaws.com/Reports/Core/RDC_Inventory_Core_Metrics_Zip.csv';
const REFRESH = process.argv.includes('--refresh');

async function cached(name, url) {
	const file = join(CACHE_DIR, name);
	const fresh = await stat(file).then(
		() => !REFRESH,
		() => false
	);
	if (fresh) return readFile(file, 'utf8');
	console.log(`Downloading ${name}`);
	const res = await fetch(url);
	if (!res.ok) throw new Error(`${name}: ${res.status}`);
	const text = await res.text();
	await mkdir(CACHE_DIR, { recursive: true });
	await writeFile(file, text);
	return text;
}

const built = parseZipPrices(await cached('realtor-zip.csv', URL));
const parsed = {};
for (const [key, name] of Object.entries(ZILLOW_ZIP_FILES)) {
	parsed[key] = parseZillowZip(await cached(name, `${ZILLOW}/${name}`));
}
built.zillow = mergeZillow(parsed);
await writeFile(OUT, JSON.stringify(built));
console.log(
	`zip-prices.json: ${Object.keys(built.zips).length} zips with listings as of ${built.as_of}, ${Object.keys(built.zillow.zips).length} with Zillow values as of ${built.zillow.as_of}`
);
