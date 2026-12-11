/**
 * The monthly lines behind Your market, kept current on the live site.
 *
 * The site ships with trends.json (built by `pnpm research:trends`), so charts show from the
 * first request. On the live service the lines are then rebuilt straight from Zillow and
 * Realtor.com (trendBuild.js) in the background, once at start-up and again every day, and swapped
 * in when they finish. A failed download keeps the last good lines and tries again in an hour.
 * Local dev and tests stay on the shipped file; RESEARCH_LIVE=on or off overrides either way.
 */
import { building, dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import { URLS, buildTrends } from './trendBuild.js';

const shipped = import.meta.glob('./trends.json', { eager: true, import: 'default' })[
	'./trends.json'
];

const DAY_MS = 24 * 60 * 60 * 1000;
const RETRY_MS = 60 * 60 * 1000;
const DOWNLOAD_TIMEOUT_MS = 2 * 60 * 1000;

let current = shipped ?? null;
let checkedAt = 0;
let nextTryAt = 0;
let running = null;

function liveOn() {
	const flag = (env.RESEARCH_LIVE ?? '').toLowerCase();
	if (flag === 'on') return true;
	if (flag === 'off') return false;
	return !dev && !building;
}

async function download(url) {
	const res = await fetch(url, {
		headers: { 'user-agent': 'realtalk-research' },
		signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS)
	});
	if (!res.ok) throw new Error(`${res.status} for ${url}`);
	return res.text();
}

async function rebuild(markets) {
	const [zhvi, zori] = await Promise.all([download(URLS.zhvi), download(URLS.zori)]);
	const realtor = await download(URLS.realtor);
	const { matched, ...fresh } = buildTrends(markets, { zhvi, zori, realtor });
	if (!Object.keys(fresh.markets).length) throw new Error('no market lines in the sources');
	current = fresh;
	checkedAt = Date.now();
	console.info(
		`[research] live market lines: ${Object.keys(fresh.markets).length} markets, Zillow through ${fresh.as_of.zillow}, Realtor.com through ${fresh.as_of.realtor} (new supply for ${matched.supply})`
	);
}

/**
 * The newest lines this service has. Never waits on a download: when the lines are a day old it
 * starts a rebuild in the background and answers with what it has.
 */
export function trendsNow(markets) {
	const now = Date.now();
	if (liveOn() && !running && now - checkedAt > DAY_MS && now >= nextTryAt) {
		running = rebuild(markets)
			.catch((err) => {
				nextTryAt = Date.now() + RETRY_MS;
				console.warn(
					`[research] live market lines failed, keeping the last good ones: ${err.message}`
				);
			})
			.finally(() => {
				running = null;
			});
	}
	return current;
}
