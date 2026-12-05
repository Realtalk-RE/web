// The home Feed: one stream that mixes top news stories, forum posts, market updates, jobs
// moving in, today's rates, new members and new episodes, ranked by what we think this
// member wants to see most. Everything we know about the member (welcome answers, saved
// markets, what they tap in the feed) lives in this browser until the server ranks the feed
// itself (docs/server-todo.md §14).

const INTEREST_KEY = 'rt-feed-interest';
const HOUR_MS = 3600000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** How much each kind of item is worth before freshness and interest. */
export const BASE = {
	story: 30,
	rate: 30,
	post: 20,
	market: 20,
	jobs: 16,
	members: 14,
	episode: 14
};

/** Words in an item that tie it to a strategy picked at welcome (src/lib/member.js). */
const STRATEGY_WORDS = {
	'long-term': /\b(rent(s|al|ers)?|landlords?|tenants?|cash flow)\b/i,
	'house-hack': /\b(house[- ]hack\w*|fha|owner[- ]occup\w*|duplex)\b/i,
	brrrr: /\b(brrrr|refi\w*|rehab\w*|heloc)\b/i,
	'short-term': /\b(short[- ]term|airbnb|vrbo|str|vacation rentals?)\b/i,
	'mid-term': /\b(mid[- ]term|furnished|travel nurses?)\b/i,
	flip: /\b(flip\w*|fix[- ]and[- ]flip|rehab\w*|renovat\w*)\b/i,
	'section-8': /\b(section 8|vouchers?|hud)\b/i
};

const STRATEGY_NAMES = {
	'long-term': 'long-term rentals',
	'house-hack': 'house hacking',
	brrrr: 'BRRRR',
	'short-term': 'short-term rentals',
	'mid-term': 'mid-term rentals',
	flip: 'fix and flip',
	'section-8': 'Section 8'
};

// ---- what the member taps ----------------------------------------------------------------

/** `{ kinds: { story: 3 }, topics: { Rates: 2 } }`: taps in the feed, by kind and topic. */
export function readTaps() {
	try {
		const saved = JSON.parse(localStorage.getItem(INTEREST_KEY) ?? 'null');
		return {
			kinds: saved?.kinds && typeof saved.kinds === 'object' ? saved.kinds : {},
			topics: saved?.topics && typeof saved.topics === 'object' ? saved.topics : {}
		};
	} catch {
		return { kinds: {}, topics: {} };
	}
}

/** Counts a tap on a feed item, so more like it ranks higher next time. */
export function recordTap(item) {
	if (!item) return;
	const taps = readTaps();
	taps.kinds[item.kind] = (taps.kinds[item.kind] ?? 0) + 1;
	if (item.topic) taps.topics[item.topic] = (taps.topics[item.topic] ?? 0) + 1;
	try {
		localStorage.setItem(INTEREST_KEY, JSON.stringify(taps));
	} catch {
		// storage blocked: the feed still works, it just won't learn
	}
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
 * How fresh an item is, worth up to 30 points and halving every day. Market research and
 * job announcements change monthly, so they get a steady 10 instead of looking stale.
 */
export function freshness(item, now = Date.now()) {
	if (item.evergreen) return 10;
	if (!Number.isFinite(item.at)) return 0;
	const hours = Math.max(0, (now - item.at) / HOUR_MS);
	return 30 * Math.pow(0.5, hours / 24);
}

/**
 * Scores one item for this member and says why it's here (the strongest personal reason,
 * or ''). `interests`: { savedIds, savedNames: {id: name}, city, strategies, role, goal, taps }.
 */
export function scoreItem(item, interests = {}, now = Date.now()) {
	const reasons = [];
	let score = (BASE[item.kind] ?? 10) + freshness(item, now);

	if (item.kind === 'rate') score += item.moved ? 10 : -10;
	if (item.kind === 'post') score += Math.min(20, Math.log2(1 + (item.engagement ?? 0)) * 4);
	if (item.kind === 'market') score += Math.min(10, item.move ?? 0);

	const saved = (item.marketIds ?? []).find((id) => interests.savedIds?.includes(id));
	if (saved) {
		score += 40;
		reasons.push(`You saved ${interests.savedNames?.[saved] ?? 'this market'}`);
	} else if (
		interests.city &&
		(item.city ?? '').toLowerCase().includes(String(interests.city).toLowerCase())
	) {
		score += 30;
		reasons.push(`You’re looking in ${interests.city}`);
	}

	let strategyPoints = 0;
	for (const s of interests.strategies ?? []) {
		if (strategyPoints >= 25) break;
		if (STRATEGY_WORDS[s]?.test(item.text ?? '')) {
			strategyPoints += 15;
			if (!reasons.length) reasons.push(`You’re into ${STRATEGY_NAMES[s]}`);
		}
	}
	score += Math.min(25, strategyPoints);

	if (interests.role === 'lender' && item.kind === 'rate') score += 20;
	if (['agent', 'investor'].includes(interests.role) && item.kind === 'market') score += 8;
	if (interests.role === 'new' && item.kind === 'post') score += 6;
	if (interests.goal === 'cashflow' && ['market', 'rate'].includes(item.kind)) score += 5;
	if (interests.goal === 'fixrefi' && item.kind === 'rate') score += 8;

	const taps = interests.taps ?? { kinds: {}, topics: {} };
	const tapped = (taps.kinds[item.kind] ?? 0) + (item.topic ? (taps.topics[item.topic] ?? 0) : 0);
	if (tapped) {
		score += Math.min(20, tapped * 4);
		if (!reasons.length && tapped >= 3) reasons.push(`You read a lot of ${item.topic}`);
	}

	return { score, reason: reasons[0] ?? '' };
}

/**
 * Orders items for the feed. 'foryou' ranks by score but never puts three of a kind in a
 * row, so the feed stays a mix; 'latest' is newest first.
 */
export function rankFeed(items, interests = {}, { order = 'foryou', now = Date.now() } = {}) {
	const scored = items
		.filter(Boolean)
		.map((item) => ({ ...item, ...scoreItem(item, interests, now) }));
	if (order === 'latest')
		return scored.sort((a, b) => (b.at ?? 0) - (a.at ?? 0) || b.score - a.score);

	const pool = scored.sort((a, b) => b.score - a.score);
	const out = [];
	while (pool.length) {
		const [last, before] = [out.at(-1)?.kind, out.at(-2)?.kind];
		const run = last && last === before ? last : null;
		const next = pool.findIndex((item) => item.kind !== run);
		out.push(pool.splice(next === -1 ? 0 : next, 1)[0]);
	}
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

/** GET /api/v1/members/recent: people who just joined. [] until the server has it. */
export async function listNewMembers(limit = 6) {
	try {
		const res = await fetch(`/api/v1/members/recent?limit=${limit}`);
		if (!res.ok) return [];
		const body = await res.json();
		return (body?.members ?? []).map((m) => ({
			handle: m.handle,
			displayName: m.display_name ?? '',
			avatarSrc: m.avatar_url ?? '',
			location: m.location ?? '',
			role: m.role ?? '',
			joinedAt: m.joined_at ?? ''
		}));
	} catch {
		return [];
	}
}
