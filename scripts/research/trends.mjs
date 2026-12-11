#!/usr/bin/env node
/**
 * Builds src/lib/server/research/trends.json, the monthly lines Your market charts: Zillow home
 * values and rent, and Realtor.com days on market, homes for sale and new listings (all free).
 * The copy it writes ships with the site, so charts work the moment it starts; the live web
 * service then re-reads the same sources every day (src/lib/server/research/live.js).
 *
 *   pnpm research:trends              uses downloads cached in .cache/research
 *   pnpm research:trends --refresh    downloads fresh copies first (run it monthly)
 */
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { URLS, buildTrends } from '../../src/lib/server/research/trendBuild.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const CACHE = join(ROOT, '.cache', 'research');
const MARKETS = join(ROOT, 'src', 'lib', 'server', 'research', 'markets.json');
const OUT = join(ROOT, 'src', 'lib', 'server', 'research', 'trends.json');
const REFRESH = process.argv.includes('--refresh');

const FILES = {
	zhvi: 'zillow-zhvi-metro.csv',
	zori: 'zillow-zori-metro.csv',
	realtor: 'realtor-metro-history.csv'
};

async function exists(path) {
	try {
		return (await stat(path)).size > 0;
	} catch {
		return false;
	}
}

async function text(key) {
	const path = join(CACHE, FILES[key]);
	if (REFRESH || !(await exists(path))) {
		process.stdout.write(`  downloading ${FILES[key]} … `);
		const res = await fetch(URLS[key], { headers: { 'user-agent': 'realtalk-research-build' } });
		if (!res.ok) throw new Error(`${res.status} for ${URLS[key]}`);
		await writeFile(path, Buffer.from(await res.arrayBuffer()));
		console.log('done');
	}
	return readFile(path, 'utf8');
}

async function main() {
	await mkdir(CACHE, { recursive: true });
	const { markets } = JSON.parse(await readFile(MARKETS, 'utf8'));
	const body = buildTrends(markets, {
		zhvi: await text('zhvi'),
		zori: await text('zori'),
		realtor: await text('realtor')
	});
	const { matched, ...file } = body;
	await writeFile(OUT, JSON.stringify(file));
	console.log(
		`Lines for ${Object.keys(file.markets).length} of ${markets.length} markets: price ${matched.price}, rent ${matched.rent}, days on market ${matched.dom}, homes for sale ${matched.inventory}, new supply ${matched.supply}. Zillow through ${file.as_of.zillow}, Realtor.com through ${file.as_of.realtor}.`
	);
	console.log(`Wrote ${OUT.replace(ROOT + '/', '')}`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
