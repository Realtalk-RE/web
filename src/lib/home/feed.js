// The home Feed: one stream that mixes news, forum posts, market updates, jobs, rates,
// members, episodes and the rest (feedItems.js has the newer kinds), ranked by what we think
// this member wants to see most. Ranking follows the Master Spec's "Feed personalization and
// activity tracking" (October 21): interest scores per tag, with the spec's starting weights,
// halving every 30 days; no more than 60% of personal picks from one interest; and the
// shared essentials (Trending now, Today's rates, David's companies, Featured market, the
// market calendar) in fixed places that personalization never moves or boosts. What we know
// about the member lives in this browser until the server ranks the feed (server-todo §14).

const INTEREST_KEY = 'rt-feed-interest';
const HOUR_MS = 3600000;
const DAY_MS = 24 * HOUR_MS;
const HALF_LIFE_DAYS = 30;
const MAX_EVENTS = 400;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** How much each kind of item is worth before freshness and interest. */
export const BASE = {
	story: 30,
	bts: 26,
	win: 24,
	post: 20,
	market: 20,
	live: 22,
	deal: 22,
	property: 18,
	shorts: 18,
	jobs: 16,
	members: 14,
	episode: 14,
	x: 14,
	newprops: 14,
	quiz: 12,
	guide: 12,
	fact: 10,
	ask: 8
};

/** Kinds with no real date (they change daily or not at all): a steady freshness. */
const EVERGREEN = new Set(['market', 'jobs', 'quiz', 'fact', 'guide', 'ask']);

/** Signal weights from the Master Spec (October 21), to tune during the beta. */
export const WEIGHTS = {
	profile: 10,
	calculator: 5,
	download: 4,
	post: 4,
	save: 3,
	read: 3,
	search: 2,
	tap: 1,
	showLess: -10
};

/** Words in an item that tie it to a strategy picked at welcome (src/lib/member.js). */
export const STRATEGY_WORDS = {
	'long-term': /\b(rent(s|al|ers)?|landlords?|tenants?|cash flow)\b/i,
	'house-hack': /\b(house[- ]hack\w*|fha|owner[- ]occup\w*|duplex)\b/i,
	brrrr: /\b(brrrr|refi\w*|rehab\w*|heloc)\b/i,
	'short-term': /\b(short[- ]term|airbnb|vrbo|str|vacation rentals?)\b/i,
	'mid-term': /\b(mid[- ]term|furnished|travel nurses?)\b/i,
	flip: /\b(flip\w*|fix[- ]and[- ]flip|rehab\w*|renovat\w*)\b/i,
	'section-8': /\b(section 8|vouchers?|hud)\b/i
};

export const STRATEGY_NAMES = {
	'long-term': 'long-term rentals',
	'house-hack': 'house hacking',
	brrrr: 'BRRRR',
	'short-term': 'short-term rentals',
	'mid-term': 'mid-term rentals',
	flip: 'fix and flip',
	'section-8': 'Section 8'
};

// ---- interest scores ---------------------------------------------------------------------

/** The tags an item carries: its kind, topic, markets and the strategies its words match. */
export function tagsOf(item) {
	const tags = [`kind:${item.kind}`];
	if (item.topic) tags.push(`topic:${item.topic}`);
	for (const id of item.marketIds ?? []) tags.push(`market:${id}`);
	for (const [s, words] of Object.entries(STRATEGY_WORDS))
		if (words.test(item.text ?? '')) tags.push(`strategy:${s}`);
	return tags;
}

function readEvents() {
	try {
		const saved = JSON.parse(localStorage.getItem(INTEREST_KEY) ?? 'null');
		return Array.isArray(saved?.events) ? saved.events : [];
	} catch {
		return [];
	}
}

/**
 * Records a signal on an item's tags (`weight` from WEIGHTS). Show less like this lands on
 * the one tag that put the item there (its reason), or its topic, not on everything.
 */
export function recordSignal(item, weight, now = Date.now()) {
	if (!item) return;
	const tags =
		weight < 0
			? [item.reasonTag || (item.topic ? `topic:${item.topic}` : `kind:${item.kind}`)]
			: tagsOf(item);
	const events = [...readEvents(), ...tags.map((tag) => ({ tag, w: weight, at: now }))].slice(
		-MAX_EVENTS
	);
	try {
		localStorage.setItem(INTEREST_KEY, JSON.stringify({ events }));
	} catch {
		// storage blocked: the feed still works, it just won't learn
	}
}

/** Taps count 1 (Master Spec weights). */
export const recordTap = (item) => recordSignal(item, WEIGHTS.tap);

/** Forgets everything the feed learned from taps, saves and Show less (Reset my interests). */
export function resetInterests() {
	try {
		localStorage.removeItem(INTEREST_KEY);
	} catch {
		// nothing to reset
	}
}

/**
 * `{ tag: score }` from what the member did, each signal halving every 30 days, plus their
 * profile answers (strategies and saved markets count as a profile answer, 10).
 */
export function interestScores({ strategies = [], savedIds = [] } = {}, now = Date.now()) {
	const scores = {};
	const add = (tag, w) => (scores[tag] = (scores[tag] ?? 0) + w);
	for (const e of readEvents()) {
		if (typeof e?.tag !== 'string' || !Number.isFinite(e.w)) continue;
		const age = Math.max(0, (now - (e.at ?? now)) / DAY_MS);
		add(e.tag, e.w * Math.pow(0.5, age / HALF_LIFE_DAYS));
	}
	for (const s of strategies) add(`strategy:${s}`, WEIGHTS.profile);
	for (const id of savedIds) add(`market:${id}`, WEIGHTS.profile);
	return scores;
}

// ---- turning each source into feed items -------------------------------------------------

const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const pctText = (n) => `${Math.abs(n).toFixed(1).replace(/\.0$/, '')}%`;
const monthLabel = (ym) =>
	`${MONTHS[Number(String(ym).slice(5, 7)) - 1] ?? ''} ${String(ym).slice(0, 4)}`.trim();
const monthStart = (ym) => Date.parse(`${String(ym).slice(0, 7)}-01T00:00:00Z`);
const place = (m) => (m?.state ? `${m.name}, ${m.state}` : (m?.name ?? ''));

/** A news story (from #lib/articles.js). */
export function storyItem(a) {
	return {
		id: `story-${a.id}`,
		kind: 'story',
		at: Date.parse(a.date ?? '') || null,
		topic: a.topicLabel || 'News',
		text: `${a.headline} ${a.dek ?? ''}`,
		marketIds: a.marketId ? [a.marketId] : [],
		href: a.href,
		kicker: a.topicLabel || 'News',
		title: a.headline,
		dek: a.dek ?? '',
		meta: [a.author || a.outlet, a.time].filter(Boolean).join(' · '),
		image: a.image ?? '',
		imageAlt: a.imageAlt ?? ''
	};
}

/** A forum post (from #lib/forums/api.js toPost). */
export function postItem(p) {
	const engagement = p.likes + p.bulls + p.bears + p.comments * 2 + (p.reposts ?? 0);
	return {
		id: `post-${p.id}`,
		kind: 'post',
		at: Date.parse(p.createdAt ?? '') || null,
		topic: 'Forums',
		text: `${p.body} ${p.cityLabel ?? ''}`,
		marketIds: [],
		city: p.cityLabel ?? '',
		engagement,
		href: `/forums/${p.id}`,
		post: p
	};
}

/**
 * The market update for one research market: its biggest move this year (rents, then home
 * values, then jobs, then people moving in), with the typical rent and price under it. Null
 * when there's nothing to say. The markets list carries only jobs and population growth; a
 * market fetched on its own (getMarket) also has rents and values.
 */
export function marketItem(m, asOf = '') {
	const x = m?.metrics ?? {};
	const where = place(m);
	const moves = [
		[
			'rent_growth_1y',
			(v) => `Rents in ${where} are ${v > 0 ? 'up' : 'down'} ${pctText(v)} over the year`
		],
		[
			'price_growth_1y',
			(v) => `Home values in ${where} are ${v > 0 ? 'up' : 'down'} ${pctText(v)} over the year`
		],
		[
			'job_growth_1y',
			(v) => `Jobs in ${where} are ${v > 0 ? 'up' : 'down'} ${pctText(v)} over the year`
		],
		[
			'population_growth_1y',
			(v) => `${where} ${v > 0 ? 'grew' : 'shrank'} ${pctText(v)} in people over the year`
		]
	].filter(([key]) => Number.isFinite(x[key]) && x[key] !== 0);
	if (!moves.length) return null;
	// Rents and values matter most to an investor; use them unless jobs or people moved far more.
	const [key, say] = moves.reduce((best, next) =>
		Math.abs(x[next[0]]) > Math.abs(x[best[0]]) * 2 ? next : best
	);
	const title = say(x[key]);
	const dek = [
		Number.isFinite(x.median_rent) && `Typical rent ${money(x.median_rent)}`,
		Number.isFinite(x.median_price) && `typical home ${money(x.median_price)}`,
		Number.isFinite(x.days_on_market) && `${Math.round(x.days_on_market)} days on market`
	]
		.filter(Boolean)
		.join(' · ');
	return {
		id: `market-${m.id}`,
		kind: 'market',
		at: asOf ? monthStart(asOf) : null,
		evergreen: true,
		topic: 'Market',
		text: title,
		marketIds: [m.id],
		city: m.name,
		move: Math.abs(x[key]),
		href: `/learn/markets/${m.id}`,
		kicker: 'Market update',
		title,
		dek: dek ? dek.charAt(0).toUpperCase() + dek.slice(1) : '',
		meta: asOf ? `Market research · ${monthLabel(asOf)}` : 'Market research'
	};
}

const STAGE = {
	announced: 'announced',
	under_construction: 'being built',
	open: 'open',
	delayed: 'delayed'
};

/** A big employer moving in (from GET /api/v1/research/employers). */
export function jobsItem(e) {
	const where = `${e.city ?? e.market.name}, ${e.market.state}`;
	const title = `${e.company} in ${where}${e.jobs ? `: ${e.jobs.toLocaleString('en-US')} jobs` : ''}`;
	return {
		id: `jobs-${e.market.id}-${e.company}`,
		kind: 'jobs',
		at: e.announced ? monthStart(e.announced) : null,
		evergreen: true,
		topic: 'Jobs',
		text: `${title} ${e.category ?? ''}`,
		marketIds: [e.market.id],
		city: e.city ?? e.market.name,
		href: `/learn/markets/${e.market.id}`,
		kicker: 'Jobs moving in',
		title,
		dek: [e.status !== 'announced' && (STAGE[e.status] ?? e.status), e.opens && `opens ${e.opens}`]
			.filter(Boolean)
			.join(' · ')
			.replace(/^./, (c) => c.toUpperCase()),
		meta: e.announced ? `Announced ${monthLabel(e.announced)}` : ''
	};
}

const rateText = (n) => `${Number(n).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}%`;

/** Today's One Brokerage rates (from #lib/rates/rates.js loadRates), as one item. */
export function rateItem(rates) {
	if (!rates?.rates?.length) return null;
	const moved = rates.rates.filter((r) => Number.isFinite(r.change) && r.change !== 0);
	const lead =
		moved.find((r) => r.id === 'dscr') ??
		moved[0] ??
		rates.rates.find((r) => r.id === 'dscr') ??
		rates.rates[0];
	const change = Number.isFinite(lead.change) ? lead.change : 0;
	const title =
		change === 0
			? `The ${lead.label} rate is ${rateText(lead.rate)} today`
			: `The ${lead.label} rate is ${change < 0 ? 'down' : 'up'} ${Math.abs(change)
					.toFixed(3)
					.replace(/0+$/, '')} points today, to ${rateText(lead.rate)}`;
	return {
		id: 'rate-today',
		kind: 'rate',
		at: rates.asOf instanceof Date ? rates.asOf.getTime() : Date.parse(rates.asOf) || null,
		moved: moved.length > 0,
		topic: 'Rates',
		text: `${title} rates mortgage refinance heloc`,
		marketIds: [],
		href: '/rates',
		kicker: 'Rates',
		title,
		dek: rates.rates
			.filter((r) => r !== lead)
			.map((r) => `${r.label} ${rateText(r.rate)}`)
			.join(' · '),
		meta: 'The One Brokerage · NMLS #2142653 · Equal Housing Opportunity'
	};
}

const ROLE_LABELS = {
	new: 'New to investing',
	investor: 'Owns rentals',
	agent: 'Agent',
	lender: 'Lender',
	contractor: 'Contractor',
	manager: 'Property manager'
};

/**
 * People who joined recently (GET /api/v1/members/recent), as one "New members" item so a
 * busy day doesn't flood the feed. Null when nobody joined.
 */
export function membersItem(members, now = Date.now()) {
	const recent = (members ?? []).filter((m) => m?.handle).slice(0, 3);
	if (!recent.length) return null;
	const newest = Math.max(...recent.map((m) => Date.parse(m.joinedAt ?? '') || 0));
	return {
		id: `members-${recent.map((m) => m.handle).join('-')}`,
		kind: 'members',
		at: newest || now,
		topic: 'Members',
		text: recent.map((m) => `${m.location ?? ''} ${m.role ?? ''}`).join(' '),
		marketIds: [],
		city: recent.map((m) => m.location ?? '').join(' '),
		href: '/forums',
		members: recent.map((m) => ({
			handle: m.handle,
			name: m.displayName || `@${m.handle}`,
			handleLabel: m.displayName ? `@${m.handle}` : '',
			avatarSrc: m.avatarSrc ?? '',
			bio: [ROLE_LABELS[m.role], m.location].filter(Boolean).join(' · '),
			href: `/profile/${encodeURIComponent(m.handle)}`
		}))
	};
}

/** A new podcast episode (from #lib/podcasts/data.js). */
export function episodeItem(e) {
	return {
		id: `episode-${e.id}`,
		kind: 'episode',
		at: Date.parse(e.publishedAt ?? '') || null,
		topic: 'Podcasts',
		text: `${e.title} ${e.summary ?? ''}`,
		marketIds: [],
		href: `/podcasts/${e.id}`,
		kicker: e.show ? `New episode · ${e.show}` : 'New episode',
		title: e.title,
		dek: '',
		meta: [e.date, e.duration].filter(Boolean).join(' · '),
		image: e.image ?? '',
		imageAlt: ''
	};
}

// ---- ranking -----------------------------------------------------------------------------

/**
 * How fresh an item is, worth up to 30 points and halving every day. Market research, job
 * announcements and daily cards get a steady 10 instead of looking stale.
 */
export function freshness(item, now = Date.now()) {
	if (item.evergreen || EVERGREEN.has(item.kind)) return 10;
	if (!Number.isFinite(item.at)) return 0;
	const hours = Math.max(0, (now - item.at) / HOUR_MS);
	return 30 * Math.pow(0.5, hours / 24);
}

/**
 * Scores one item for this member and says why it's here: `{ score, reason, reasonTag }`.
 * `interests`: { scores (from interestScores), savedNames: {id: name}, city }.
 */
export function scoreItem(item, interests = {}, now = Date.now()) {
	let score = (BASE[item.kind] ?? 10) + freshness(item, now);
	if (item.kind === 'post') score += Math.min(20, Math.log2(1 + (item.engagement ?? 0)) * 4);
	if (item.kind === 'market') score += Math.min(10, item.move ?? 0);

	// David's companies are the same for everyone: no boost, no "why you're seeing this".
	if (item.company) return { score, reason: '', reasonTag: '' };

	const scores = interests.scores ?? {};
	const tags = tagsOf(item);
	let interest = 0;
	let best = null;
	for (const tag of tags) {
		const s = scores[tag] ?? 0;
		interest += s;
		if (s > 0 && !tag.startsWith('kind:') && (!best || s > best.s)) best = { tag, s };
	}
	const cityMatch =
		interests.city &&
		(item.city ?? '').toLowerCase().includes(String(interests.city).toLowerCase());
	if (cityMatch) interest += WEIGHTS.profile;
	score += Math.max(-40, Math.min(50, interest * 2.5));

	let reason = '';
	let reasonTag = '';
	if (best?.tag.startsWith('market:') && best.s >= WEIGHTS.profile) {
		reasonTag = best.tag;
		reason = `You saved ${interests.savedNames?.[best.tag.slice(7)] ?? 'this market'}`;
	} else if (cityMatch) {
		reasonTag = 'city';
		reason = `You’re looking in ${interests.city}`;
	} else if (best?.tag.startsWith('strategy:') && best.s >= 3) {
		reasonTag = best.tag;
		reason = `You’re into ${STRATEGY_NAMES[best.tag.slice(9)]}`;
	} else if (best?.tag.startsWith('topic:') && best.s >= 3) {
		reasonTag = best.tag;
		reason = `You read a lot of ${best.tag.slice(6)}`;
	}
	return { score, reason, reasonTag };
}

/** Share of personal picks one interest may take (Master Spec balance rule). */
const TOP_INTEREST_SHARE = 0.6;

/**
 * Orders items for the feed. 'foryou' ranks by score, never three of a kind in a row, and no
 * one interest taking more than 60% of the personal picks; 'latest' is newest first. Items
 * the member hid (Show less like this) are left out.
 */
export function rankFeed(
	items,
	interests = {},
	{ order = 'foryou', now = Date.now(), hidden = new Set() } = {}
) {
	const scored = items
		.filter((item) => item && !hidden.has(item.id))
		.map((item) => ({ ...item, ...scoreItem(item, interests, now) }));
	if (order === 'latest')
		return scored.sort((a, b) => (b.at ?? 0) - (a.at ?? 0) || b.score - a.score);

	const pool = scored.sort((a, b) => b.score - a.score);
	const out = [];
	const perInterest = {};
	let personal = 0;
	const fits = (item, run) => {
		if (item.kind === run) return false;
		if (!item.reasonTag || personal < 2) return true;
		return ((perInterest[item.reasonTag] ?? 0) + 1) / (personal + 1) <= TOP_INTEREST_SHARE;
	};
	while (pool.length) {
		const [last, before] = [out.at(-1)?.kind, out.at(-2)?.kind];
		const run = last && last === before ? last : null;
		let next = pool.findIndex((item) => fits(item, run));
		if (next === -1) next = pool.findIndex((item) => item.kind !== run);
		const item = pool.splice(next === -1 ? 0 : next, 1)[0];
		if (item.reasonTag) {
			personal += 1;
			perInterest[item.reasonTag] = (perInterest[item.reasonTag] ?? 0) + 1;
		}
		out.push(item);
	}
	return out;
}

/**
 * Puts the shared items in their fixed places (`slot`: 0 is first). They're the same for
 * everyone, so they skip scoring; a slot past the end goes last.
 */
export function placeFixed(ranked, fixed) {
	const out = [...ranked];
	for (const item of fixed.filter(Boolean).sort((a, b) => a.slot - b.slot))
		out.splice(Math.min(item.slot, out.length), 0, {
			...item,
			fixed: true,
			reason: '',
			reasonTag: ''
		});
	return out;
}

/**
 * Which research markets get a market update: every saved one, the one matching the city
 * picked at sign-up, then the biggest movers among large metros.
 */
export function pickMarkets(markets, { savedIds = [], city = '', movers = 4 } = {}) {
	const picked = new Map();
	for (const id of savedIds) {
		const m = markets.find((x) => x.id === id);
		if (m) picked.set(m.id, m);
	}
	const home = city && markets.find((m) => m.name?.toLowerCase().startsWith(city.toLowerCase()));
	if (home) picked.set(home.id, home);
	markets
		.filter((m) => m.tier === 'primary' && (m.metrics?.population ?? 0) >= 1_000_000)
		.filter((m) => Number.isFinite(m.metrics?.population_growth_1y))
		.sort((a, b) => b.metrics.population_growth_1y - a.metrics.population_growth_1y)
		.slice(0, movers)
		.forEach((m) => picked.has(m.id) || picked.set(m.id, m));
	return [...picked.values()];
}
