/**
 * Serves Learn › Markets research from this web service, so it works before apps/server has
 * its own version (docs/server-todo.md §11). The data is markets.json and hoods.json, built
 * from free public data by scripts/research/build.mjs.
 *
 *   GET /api/v1/research/markets                     every market: scores and a few numbers
 *   GET /api/v1/research/markets/{id}                one market: the top and the AI summary
 *                                                    for everyone, the full report for Plus
 *                                                    and Elite
 *   GET /api/v1/research/markets/{id}/neighborhoods/{zip}    one zip code (Plus and Elite)
 *   GET /api/v1/research/search?q=                   cities and zip codes
 *   GET /api/v1/research/recommended                 RealTalk Recommends (see recommended.js)
 *   GET /api/v1/research/zip-price/{zip}             asking price a square foot in one zip code
 *
 * Signed-in members only, except near-me, snapshot and zip-price (Your market on the public feed). Every answer says who's asking: `viewer: { tier }`, one of free, plus
 * or elite, from apps/server (GET /api/v1/me/membership → { tier }). Until apps/server answers
 * that, everyone is free. On a build with no Clerk key (local dev, the test build) nobody can
 * sign in, so it answers as Elite; the header x-preview-tier: free|plus previews the others.
 */
import { env } from '$env/dynamic/private';
import { env as publicEnv } from '$env/dynamic/public';
import { verifyToken } from 'svelte-clerk/server';
import { scoresFor } from '#lib/learn/markets/scores.js';
import { derivedMetrics, rentalDemand } from '#lib/learn/markets/rental.js';
import { ASSUMPTIONS, cashFlowShare } from '#lib/learn/markets/cashflow.js';
import data from './markets.json';
import hoodData from './hoods.json';
import { RECOMMENDED } from './recommended.js';
import summaryData from './summaries.json';
import { BETA } from '#lib/beta.js';
import { nearMe, snapshot } from './snapshot.js';
import { trendsNow } from './live.js';
import zipData from './zip-prices.json';
import { zipPrice } from './zipPrices.js';

const PREFIX = '/api/v1/research';

// Start the live market lines as soon as the service is up, not on the first visit.
trendsNow(data.markets);
const TIERS = ['free', 'plus', 'elite'];

/** The numbers the market list shows (and Find my market uses). */
const LIST_METRICS = [
	'population',
	'median_price',
	'median_rent',
	'price_to_rent',
	'job_growth_1y',
	'population_growth_1y',
	'violent_crime_per_1000'
];

/** The numbers every member sees at the top of a market page; Plus gets the rest. */
const TOP_METRICS = [
	...LIST_METRICS,
	'natural_hazard_risk',
	'flood_risk',
	'hurricane_risk',
	'wildfire_risk',
	'cap_rate',
	'net_migration',
	'unemployment_rate',
	'median_household_income',
	'asking_rent',
	'rent_growth_1y',
	'price_growth_1y',
	'property_crime_per_1000',
	'crime_coverage',
	'seasonal_share',
	'lodging_jobs_per_1000',
	'property_tax_rate',
	'renter_income',
	'rent_burden',
	'rental_vacancy_rate',
	'cash_flow_zip_share',
	'wage_growth_1y',
	'top_industry_share',
	'days_on_market',
	'median_listing_price',
	'pending_ratio',
	'median_home_age',
	'value_gap',
	'entry_value',
	'typical_value',
	'new_jobs_per_1000',
	'higher_pay_jobs_per_1000'
];

const pick = (metrics, keys) =>
	Object.fromEntries(keys.filter((k) => metrics[k] !== undefined).map((k) => [k, metrics[k]]));

const byId = new Map(data.markets.map((m) => [m.id, m]));

/**
 * The mortgage rate the cash-flow numbers use: The One Brokerage's investment-property rate from
 * GET /api/v1/rates (docs/server-todo.md §6), checked once an hour, or 7% while that's missing or
 * more than 3 days old (David, December 4, 2026).
 */
const RATE_CHECK_MS = 60 * 60 * 1000;
const RATE_STALE_DAYS = 3;
let rateCache = { at: 0, rate: { percent: ASSUMPTIONS.ratePercent, as_of: null, source: '' } };

async function rateNow(apiOrigin) {
	if (Date.now() - rateCache.at < RATE_CHECK_MS) return rateCache.rate;
	let rate = { percent: ASSUMPTIONS.ratePercent, as_of: null, source: '' };
	try {
		if (apiOrigin) {
			const res = await fetch(new URL('/api/v1/rates', apiOrigin));
			if (res.ok) {
				const body = await res.json();
				const asOf = new Date(body?.as_of);
				const investment = Number((body?.rates ?? []).find((r) => r.type === 'investment')?.rate);
				const fresh = (Date.now() - asOf.getTime()) / 86400000 <= RATE_STALE_DAYS;
				if (Number.isFinite(investment) && investment > 0 && fresh)
					rate = {
						percent: investment,
						as_of: asOf.toISOString(),
						source: `The One Brokerage rate, ${asOf.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
					};
			}
		}
	} catch {
		// keep the default
	}
	rateCache = { at: Date.now(), rate };
	return rate;
}

/** A neighborhood follows its market's short-term rental rules (they're set by city and county). */
function summaryFor(id) {
	const s = summaryData.markets[id];
	return s?.approved ? { verdict: s.verdict, text: s.text, as_of: s.as_of } : null;
}

function withRules(hood, market) {
	const level = market.metrics?.str_rules_level;
	return level === undefined
		? hood
		: { ...hood, metrics: { ...hood.metrics, str_rules_level: level } };
}

function scored(m, ratePercent = ASSUMPTIONS.ratePercent, hoods = null) {
	const base = { ...m.metrics };
	// The share of neighborhoods that cash flow was built at the default rate; redo it at today's.
	if (hoods && ratePercent !== ASSUMPTIONS.ratePercent) {
		const share = cashFlowShare(
			hoods.map((h) => h.metrics),
			ratePercent
		);
		if (share !== undefined) base.cash_flow_zip_share = share;
	}
	const metrics = { ...base, ...derivedMetrics(base, ratePercent) };
	return { scores: scoresFor(metrics), rental: rentalDemand(metrics), metrics };
}

// Worked out once per rate: the scores need every metric, but the list only sends the results.
const listFor = (ratePercent) =>
	data.markets.map((m) => {
		const { scores, metrics } = scored(m, ratePercent, hoodData.hoods[m.id] ?? []);
		return {
			id: m.id,
			name: m.name,
			state: m.state,
			tier: m.tier,
			parent: m.parent,
			distance_mi: m.distance_mi,
			lat: m.lat,
			lon: m.lon,
			hood_count: m.hood_count,
			scores,
			metrics: pick(metrics, LIST_METRICS)
		};
	});
let listCache = { percent: null, markets: [], byId: new Map() };
function marketsAt(percent) {
	if (listCache.percent !== percent) {
		const markets = listFor(percent);
		listCache = { percent, markets, byId: new Map(markets.map((m) => [m.id, m])) };
	}
	return listCache;
}
marketsAt(ASSUMPTIONS.ratePercent);

// Search: every market by name ("Atlanta", "Atlanta, GA"), and every zip code by number or by
// the town it's named for.
const searchIndex = [
	...data.markets.map((m) => ({
		kind: 'market',
		id: m.id,
		name: m.name,
		state: m.state,
		tier: m.tier,
		text: `${m.name}, ${m.state} ${m.full_name}`.toLowerCase()
	})),
	...Object.entries(hoodData.hoods).flatMap(([marketId, hoods]) => {
		const m = byId.get(marketId);
		return hoods.map((h) => ({
			kind: 'zip',
			id: h.id,
			name: h.name,
			market: { id: m.id, name: m.name, state: m.state },
			text: `${h.name} ${m.state}`.toLowerCase()
		}));
	})
];

function search(q) {
	const words = q.toLowerCase().replace(/,/g, ' ').split(/\s+/).filter(Boolean);
	if (!words.length) return [];
	const hits = searchIndex.filter((e) => words.every((w) => e.text.includes(w)));
	// Markets first (names that start with what was typed first), then zip codes.
	const rank = (e) =>
		e.kind === 'market' ? (e.text.startsWith(words[0]) ? 0 : 1) : e.id.startsWith(words[0]) ? 2 : 3;
	return hits
		.sort((a, b) => rank(a) - rank(b))
		.slice(0, 12)
		.map((e) => {
			const { text, ...rest } = e;
			void text;
			return rest;
		});
}

const json = (body, status = 200) =>
	Response.json(body, { status, headers: { 'cache-control': 'private, no-store' } });

/** The signed-in member's session token, checked with Clerk; null when signed out. */
async function signedIn(request) {
	const header = request.headers.get('authorization') ?? '';
	const cookie = (request.headers.get('cookie') ?? '').match(/(?:^|;\s*)__session=([^;]+)/);
	const token = header.startsWith('Bearer ') ? header.slice(7) : cookie?.[1];
	if (!token || !env.CLERK_SECRET_KEY) return null;
	try {
		await verifyToken(token, { secretKey: env.CLERK_SECRET_KEY });
		return token;
	} catch {
		return null;
	}
}

/** free | plus | elite. During the beta every signed-in member gets everything. */
async function tierOf(request, apiOrigin, token, open) {
	if (BETA && !(open && request.headers.get('x-preview-tier'))) return 'elite';
	if (open) {
		const preview = request.headers.get('x-preview-tier');
		return TIERS.includes(preview) ? preview : 'elite';
	}
	if (!apiOrigin) return 'free';
	try {
		const res = await fetch(new URL('/api/v1/me/membership', apiOrigin), {
			headers: { authorization: `Bearer ${token}` }
		});
		if (!res.ok) return 'free';
		const { tier } = await res.json();
		if (tier === 'pro') return 'plus';
		return TIERS.includes(tier) ? tier : 'free';
	} catch {
		return 'free';
	}
}

export const isResearch = (pathname) => pathname === PREFIX || pathname.startsWith(`${PREFIX}/`);

// Newest big-employer announcements across every market, for the news page. Public: it's news.
const ACTIVE = new Set(['announced', 'under_construction', 'open', 'delayed']);
const newestEmployers = data.markets
	.flatMap((m) =>
		(m.projects ?? [])
			.filter((p) => ACTIVE.has(p.status) && p.announced)
			.map((p) => ({ ...p, market: { id: m.id, name: m.name, state: m.state } }))
	)
	.sort((a, b) => b.announced.localeCompare(a.announced) || (b.jobs ?? 0) - (a.jobs ?? 0))
	.slice(0, 12);

export async function serveResearch({ request, url }, apiOrigin) {
	if (request.method !== 'GET') return json({ error: 'Not allowed.' }, 405);
	if (url.pathname === `${PREFIX}/employers`) return json({ employers: newestEmployers });
	// Your market sits on the public feed: anyone gets their city's snapshot, signed in or not.
	if (url.pathname === `${PREFIX}/near-me`) return json(await nearMe(data.markets, request, url));
	const zipMatch = url.pathname.match(/^\/api\/v1\/research\/zip-price\/(\d{5})$/);
	if (zipMatch) {
		const found = zipPrice(zipData, zipMatch[1]);
		return found
			? json({ price: found })
			: json({ error: 'No listing prices for this zip code yet.' }, 404);
	}
	if (url.pathname === `${PREFIX}/snapshot`)
		return json(snapshot(byId, data.sources, url, data.markets));

	const open = !publicEnv.PUBLIC_CLERK_PUBLISHABLE_KEY;
	const token = open ? null : await signedIn(request);
	if (!open && !token) return json({ error: 'Sign in to research markets.' }, 401);
	const tier = await tierOf(request, apiOrigin, token, open);
	const viewer = { tier };
	const paid = tier !== 'free';
	const rate = await rateNow(apiOrigin);
	const { markets: listMarkets, byId: listById } = marketsAt(rate.percent);

	const parts = url.pathname
		.slice(PREFIX.length)
		.split('/')
		.filter(Boolean)
		.map(decodeURIComponent);

	if (parts[0] === 'search') return json({ results: search(url.searchParams.get('q') ?? '') });

	if (parts[0] === 'recommended') {
		// Until David approves the list, only local and test builds show it (as a draft).
		const show = RECOMMENDED.approved || open;
		return json({
			viewer,
			approved: RECOMMENDED.approved,
			picks: show
				? RECOMMENDED.picks
						.filter((p) => listById.has(p.id))
						.map((p) => ({ ...listById.get(p.id), why: p.why, mix: p.mix }))
				: []
		});
	}

	if (parts[0] !== 'markets') return json({ error: 'Not found.' }, 404);
	if (parts.length === 1)
		return json({ viewer, rate, as_of: data.as_of, sources: data.sources, markets: listMarkets });

	const market = byId.get(parts[1]);
	if (!market) return json({ error: 'No research on this market yet.' }, 404);
	const hoods = hoodData.hoods[market.id] ?? [];

	if (parts.length > 2) {
		const hood = parts[2] === 'neighborhoods' && hoods.find((h) => h.id === parts[3]);
		if (!hood) return json({ error: 'No research on this neighborhood yet.' }, 404);
		if (!paid) return json({ error: 'Neighborhoods are part of RealTalk Plus.', viewer }, 402);
		return json({
			...hood,
			...scored(withRules(hood, market), rate.percent),
			viewer,
			rate,
			market: { id: market.id, name: market.name, state: market.state },
			// The source line names the survey years; a single "as of" month would mislead.
			as_of: '',
			sources: hoodData.sources
		});
	}

	const { scores, rental, metrics } = scored(market, rate.percent, hoods);
	const base = {
		id: market.id,
		name: market.name,
		state: market.state,
		full_name: market.full_name,
		tier: market.tier,
		parent: market.parent,
		distance_mi: market.distance_mi,
		hood_count: market.hood_count,
		viewer,
		rate,
		scores,
		summary: summaryFor(market.id),
		as_of: data.as_of,
		sources: data.sources
	};
	if (!paid) return json({ ...base, preview: true, metrics: pick(metrics, TOP_METRICS) });
	return json({
		...base,
		rental,
		metrics,
		industries: market.industries ?? [],
		employers: market.projects ?? [],
		str_rules: market.str_rules ?? [],
		neighborhoods: hoods.map((h) => ({ ...h, ...scored(withRules(h, market), rate.percent) }))
	});
}
