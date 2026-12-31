#!/usr/bin/env node
import { chromium } from '@playwright/test';
import { CLEAN, PLANTED, pageFaults } from './page-faults.js';
import { SITE, openPracticeSite } from './practice-site.js';

const SIZES = [
	{ width: 390, height: 844 },
	{ width: 1440, height: 900 }
];
const PAGES = [
	'/',
	'/admin/ads',
	'/ads',
	'/analyze/brrrr',
	'/analyze/build-a-portfolio',
	'/analyze/cash-flow',
	'/analyze/look-it-up',
	'/analyze/property',
	'/analyze/saved',
	'/ask',
	'/behind-the-shine',
	'/blog',
	'/deals',
	'/deals/stage/watch',
	'/deals/stage/analyze',
	'/deals/steps',
	'/analyze/rehab',
	'/estimators',
	'/estimators/rent',
	'/estimators/arv',
	'/estimators/expenses',
	'/estimators/closing-costs',
	'/estimators/capex',
	'/estimators/utilities',
	'/events',
	'/events?city=Phoenix%2C+AZ',
	'/feedback',
	'/guides',
	'/homes/not-a-home',
	'/learn',
	'/learn/construction',
	'/welcome?for=learn',
	'/live',
	'/macro',
	'/macro/activity',
	'/macro/fed-rates',
	'/macro/leaderboard',
	'/managers',
	'/map',
	'/map/markets',
	'/map/markets/compare',
	'/map/markets/phoenix-az',
	'/map/markets/recommended',
	'/markets',
	'/markets/CLE',
	'/markets/PHX',
	'/me',
	'/me/notifications',
	'/me/profile',
	'/me/profile?tab=doors',
	'/membership',
	'/mentorship',
	'/people',
	'/people?show=agent&city=Phoenix%2C+AZ',
	'/people?near=me',
	'/podcasts',
	'/podcasts?tab=books',
	'/podcasts?tab=freebies',
	'/podcasts?tab=partners',
	'/podcasts?tab=social',
	'/polls',
	'/portfolio',
	'/portfolio?add=choose',
	'/portfolio?add=new',
	'/portfolio?import=file',
	'/portfolio/optimize',
	'/prices',
	'/watchlist',
	'/card?calculator=cash-flow&price=280000&down=20&rate=7&term=30&rent=2800&sqft=1850&beds=4&homeBaths=2&deal_address=55+Pine+St%2C+Phoenix%2C+AZ+85013',
	'/privacy',
	'/promise',
	'/properties/single-family',
	'/review',
	'/saved',
	'/search',
	'/services',
	'/site-map',
	'/terms',
	'/testing',
	'/topics/local',
	'/topics/rates',
	'/trust',
	'/welcome',
	'/wishlist'
];
const WORKERS = 3;
const RUN = process.pid & 255;
const QUIET_MS = 2500;
const LOADED_MS = 12000;
const PAINT_MS = 500;
const LOAD_MS = 30000;
const SAMPLES_PER_SECTION = 3;
const DETAIL_SECTIONS = [
	'/news/',
	'/podcasts/',
	'/forums/',
	'/profile/',
	'/learn/play/',
	'/deals/'
];
const NOT_FOUND = 404;
const UNAVAILABLE_LOCALLY = 503;
const RATE_LIMITED = 429;

const stop = (error) => {
	const siteLeft = /ECONNREFUSED|ERR_CONNECTION_REFUSED|fetch failed/.test(
		`${error.message} ${error.cause?.code}`
	);
	console.error(
		`[pages] ${siteLeft ? 'The practice site stopped during the check. Run it again.' : error.message}`
	);
	process.exit(1);
};
process.on('uncaughtException', stop);
process.on('unhandledRejection', stop);

await openPracticeSite();

const only = process.argv.slice(2).filter((arg) => arg.startsWith('/'));
const pages = only.length ? only : [...PAGES];

async function proveItWorks(browser) {
	const page = await browser.newPage({ viewport: SIZES[0] });
	const missed = [];
	for (const { kind, html } of PLANTED) {
		await page.setContent(html);
		const found = await page.evaluate(pageFaults);
		if (!found.some((fault) => fault.kind === kind)) missed.push(kind);
	}
	await page.setContent(CLEAN);
	const falseAlarms = await page.evaluate(pageFaults);
	await page.close();
	if (missed.length) throw new Error(`The check missed planted faults: ${missed.join(', ')}`);
	if (falseAlarms.length)
		throw new Error(`The check flagged a clean page: ${JSON.stringify(falseAlarms)}`);
}

async function settle(page) {
	await page.waitForLoadState('networkidle', { timeout: QUIET_MS }).catch(() => {});
	await page
		.waitForFunction(
			() => ![...document.querySelectorAll('.rt-skeleton')].some((el) => el.checkVisibility()),
			null,
			{ timeout: LOADED_MS }
		)
		.catch(() => {});
	await page.waitForTimeout(PAINT_MS);
}

async function visit(browser, path, size, visitor) {
	const context = await browser.newContext({ viewport: size, reducedMotion: 'reduce' });
	await context.route(`${SITE}/api/**`, (route) =>
		route.continue({ headers: { ...route.request().headers(), 'x-forwarded-for': visitor } })
	);
	const page = await context.newPage();
	const crashes = [];
	let limited = false;
	page.on('pageerror', (error) => crashes.push(String(error.message).split('\n')[0].slice(0, 160)));
	page.on('response', (response) => (limited ||= response.status() === RATE_LIMITED));
	try {
		const response = await page.goto(SITE + path, { waitUntil: 'load', timeout: LOAD_MS });
		await settle(page);
		await page.evaluate(() => {
			for (const el of [document.scrollingElement, ...document.querySelectorAll('main, section')])
				el.scrollTop = el.scrollHeight;
		});
		await settle(page);
		const faults = await page.evaluate(pageFaults);
		const links = await page.$$eval('a[href^="/"]', (found) =>
			found.filter((a) => a.checkVisibility()).map((a) => a.getAttribute('href').split('#')[0])
		);
		if (response.status() >= 400)
			faults.push({ kind: 'page-error', at: 'page', text: '', detail: String(response.status()) });
		for (const crash of new Set(crashes))
			faults.push({ kind: 'crash', at: 'page', text: crash, detail: '' });
		return { faults, links, limited };
	} catch (error) {
		if (error.message.includes('ERR_CONNECTION_REFUSED')) throw error;
		const detail = error.message.split('\n')[0];
		return {
			faults: [{ kind: 'page-error', at: 'page', text: '', detail }],
			links: [],
			limited
		};
	} finally {
		await context.close();
	}
}

async function brokenLinks(links) {
	const sections = new Map();
	for (const link of links) {
		const section = link.split('/').slice(0, -1).join('/');
		const sample = sections.get(section) ?? [];
		if (sample.length < SAMPLES_PER_SECTION || section === '')
			sections.set(section, [...sample, link]);
	}
	const broken = [];
	for (const link of [...sections.values()].flat()) {
		const { status } = await fetch(SITE + link, { headers: { accept: 'text/html' } });
		if (status >= NOT_FOUND && ![UNAVAILABLE_LOCALLY, RATE_LIMITED].includes(status))
			broken.push({ kind: 'broken-link', at: link, text: '', detail: String(status) });
	}
	return broken;
}

const browser = await chromium.launch();
const seen = new Map();
const links = new Map();
const limitedPages = new Set();
let visits = 0;

function record(fault, where) {
	const key = `${fault.kind} ${fault.at} ${fault.kind === 'crash' ? fault.text : ''}`;
	const entry = seen.get(key) ?? { ...fault, where: new Set() };
	entry.where.add(where);
	seen.set(key, entry);
}

try {
	await proveItWorks(browser);
	const jobs = [];
	const visitAsNewcomer = (job) => {
		visits += 1;
		return visit(browser, job.path, job.size, `10.${RUN}.${visits >> 8}.${visits & 255}`);
	};
	const suspects = [];
	const work = async () => {
		for (let job = jobs.shift(); job; job = jobs.shift()) {
			const result = await visitAsNewcomer(job);
			if (result.faults.length) suspects.push({ job, faults: result.faults });
			for (const link of result.links) links.set(link, job.path);
			if (result.limited) limitedPages.add(job.path);
		}
	};
	const checkAll = async (paths) => {
		jobs.push(...SIZES.flatMap((size) => paths.map((path) => ({ path, size }))));
		await Promise.all(Array.from({ length: WORKERS }, work));
	};
	await checkAll(pages);
	const details = DETAIL_SECTIONS.map((section) =>
		[...links.keys()].find((link) => link.startsWith(section))
	).filter(Boolean);
	await checkAll(details);
	pages.push(...details);
	for (const { job, faults } of suspects) {
		const again = await visitAsNewcomer(job);
		for (const fault of again.faults)
			if (faults.some((first) => first.kind === fault.kind && first.at === fault.at))
				record(fault, `${job.path} at ${job.size.width}`);
	}
	for (const fault of await brokenLinks(links.keys()))
		record(fault, `linked from ${links.get(fault.at)}`);
} finally {
	await browser.close();
}

if (limitedPages.size)
	console.warn(
		`[pages] ${limitedPages.size} pages were rate limited by the API and may be missing content.`
	);

if (seen.size) {
	for (const { kind, at, text, detail, where } of [...seen.values()].sort((a, b) =>
		a.kind.localeCompare(b.kind)
	)) {
		const places = [...where];
		const more = places.length > 3 ? ` and ${places.length - 3} more` : '';
		console.error(
			`${kind}  ${at}  "${text}"  ${detail}  (${places.slice(0, 3).join(', ')}${more})`
		);
	}
	console.error(`[pages] ${seen.size} faults on ${pages.length} pages.`);
	process.exit(1);
}
console.log(`[pages] ok. ${pages.length} pages at ${SIZES.length} sizes.`);
