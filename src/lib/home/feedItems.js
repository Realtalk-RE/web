// The newer Feed item kinds (Master Spec, Feed, October 16 to November 5), and the local
// content some of them use. Server-made items come in through feedSources.js; each builder
// here turns one into a feed item `{ id, kind, at, topic, text, marketIds, ... }`. Items with
// a `slot` are shared ones that sit in a fixed place (feed.js placeFixed).

import { COMPANY_NOTE, LENDING_NOTICE } from '#lib/companies.js';
import { GUIDES, guideHref } from '#lib/guides.js';

const DAY_MS = 86400000;
const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const pctText = (n) => `${Math.abs(n).toFixed(1).replace(/\.0$/, '')}%`;
const place = (m) => (m?.state ? `${m.name}, ${m.state}` : (m?.name ?? ''));
const dayOfYear = (now) =>
	Math.floor((now - Date.UTC(new Date(now).getUTCFullYear(), 0, 0)) / DAY_MS);
const weekIndex = (now) => Math.floor(now / (7 * DAY_MS));

/** Where the shared items sit (0 is the top of the feed). */
export const SLOTS = {
	trending: 0,
	btsToday: 1,
	rate: 2,
	run: 4,
	companies: 6,
	featured: 9,
	calendar: 11
};

// ---- server-made items -------------------------------------------------------------------

/** Trending now (always first while there is one). */
export function trendingItem(t) {
	if (!t) return null;
	return {
		id: `trending-${t.id}`,
		kind: 'trending',
		slot: SLOTS.trending,
		at: Date.parse(t.updatedAt) || null,
		topic: 'News',
		trending: t
	};
}

/**
 * The newest Behind the Shine issue: near the top on the day it ships, then an ordinary
 * item for a week, then gone (past issues live on the Behind the Shine page).
 */
export function btsItem(issue, now = Date.now()) {
	if (!issue) return null;
	const sent = Date.parse(issue.sentAt);
	if (!Number.isFinite(sent) || now - sent > 7 * DAY_MS) return null;
	const today = now - sent < DAY_MS;
	return {
		id: `bts-${issue.id}`,
		kind: 'bts',
		...(today ? { slot: SLOTS.btsToday } : {}),
		at: sent,
		topic: 'Behind the Shine',
		text: issue.bullets.join(' '),
		marketIds: [],
		href: issue.url,
		isNew: true,
		saveable: true,
		title: issue.number ? `Behind the Shine · Issue ${issue.number}` : 'Behind the Shine',
		issue
	};
}

/** Upcoming market reports, as one strip list near the end of the first page. */
export function calendarItem(events, now = Date.now()) {
	const upcoming = (events ?? []).filter((e) => Date.parse(e.date) >= now - DAY_MS).slice(0, 5);
	if (!upcoming.length) return null;
	return {
		id: `calendar-${upcoming[0].id}`,
		kind: 'calendar',
		slot: SLOTS.calendar,
		at: null,
		topic: 'Market',
		events: [...upcoming].sort(
			(a, b) =>
				(b.impact === 'high') - (a.impact === 'high') || Date.parse(a.date) - Date.parse(b.date)
		)
	};
}

/** "In 3 days", "Tomorrow", "Today". */
export function countdown(date, now = Date.now()) {
	const days = Math.round((Date.parse(date) - now) / DAY_MS);
	if (days <= 0) return 'Today';
	if (days === 1) return 'Tomorrow';
	return `In ${days} days`;
}

/** The next Spartan League call: Thursdays at 5 PM Pacific (src/lib/mentorship.js). */
export function nextSpartanCall(now = Date.now()) {
	const pacificOffset = (at) => {
		const name = new Intl.DateTimeFormat('en-US', {
			timeZone: 'America/Los_Angeles',
			timeZoneName: 'shortOffset'
		})
			.formatToParts(at)
			.find((p) => p.type === 'timeZoneName')?.value;
		const m = /GMT([+-]\d+)/.exec(name ?? '');
		return m ? Number(m[1]) : -8;
	};
	for (let d = 0; d <= 7; d += 1) {
		const day = new Date(now + d * DAY_MS);
		const parts = Object.fromEntries(
			new Intl.DateTimeFormat('en-US', {
				timeZone: 'America/Los_Angeles',
				weekday: 'short',
				year: 'numeric',
				month: '2-digit',
				day: '2-digit'
			})
				.formatToParts(day)
				.map((p) => [p.type, p.value])
		);
		if (parts.weekday !== 'Thu') continue;
		const guess = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), 17);
		const at = guess - pacificOffset(guess) * 3600000;
		if (at > now) return at;
	}
	return null;
}

const eventTime = (at) =>
	new Date(at).toLocaleString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
		timeZoneName: 'short'
	});

/** Upcoming live events: Greene Room recordings, then Spartan League as "also from David". */
export function liveItem(events, now = Date.now()) {
	const rows = (events ?? [])
		.filter((e) => Date.parse(e.startsAt) > now)
		.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
		.slice(0, 4)
		.map((e) => ({
			id: e.id,
			time: eventTime(Date.parse(e.startsAt)),
			headline: e.show ? `${e.show}: ${e.title}` : e.title,
			href: e.href
		}));
	const spartan = nextSpartanCall(now);
	if (spartan)
		rows.push({
			id: 'spartan-league',
			time: eventTime(spartan),
			headline: 'Also from David · Spartan League: Faith Support for Investors',
			href: 'https://spartanleague.com'
		});
	if (!rows.length) return null;
	const soonest = Math.min(
		...(events ?? []).map((e) => Date.parse(e.startsAt)).filter((t) => t > now),
		spartan ?? Infinity
	);
	return {
		id: 'live-upcoming',
		kind: 'live',
		// Sooner events rank as fresher.
		at: Number.isFinite(soonest) ? now - Math.max(0, soonest - now) / 4 : null,
		topic: 'Live',
		text: rows.map((r) => r.headline).join(' '),
		marketIds: [],
		rows
	};
}

/** David's X posts, one item each. */
export function xItem(p) {
	return {
		id: `x-${p.id}`,
		kind: 'x',
		at: Date.parse(p.createdAt) || null,
		topic: 'Join the conversation',
		text: p.text,
		marketIds: [],
		href: p.url,
		x: p
	};
}

/** Real Talk Shorts, as one row of clips. */
export function shortsItem(shorts) {
	if (!shorts?.length) return null;
	const newest = Math.max(...shorts.map((s) => Date.parse(s.publishedAt) || 0));
	return {
		id: `shorts-${shorts[0].id}`,
		kind: 'shorts',
		at: newest || null,
		topic: 'Shorts',
		text: shorts.map((s) => s.title).join(' '),
		marketIds: [],
		shorts: shorts.slice(0, 8)
	};
}

/** A member win: "Johnny bought this house hack…", with a friend and a learn button. */
export function winItem(w) {
	return {
		id: `win-${w.id}`,
		kind: 'win',
		at: Date.parse(w.approvedAt) || null,
		topic: 'Member wins',
		text: `${w.sentence} ${w.strategy}`,
		marketIds: [],
		city: w.city,
		href: w.learn?.href ?? '',
		isNew: true,
		win: w
	};
}

/** This week's Deal of the Week. */
export function dealItem(d) {
	if (!d) return null;
	const numbers = [
		d.price && `${money(d.price)} asking`,
		d.rent && `rents for ${money(d.rent)}/mo`
	].filter(Boolean);
	const q = new URLSearchParams();
	if (d.price) q.set('price', String(d.price));
	if (d.rent) q.set('rent', String(d.rent));
	return {
		id: `deal-${d.id}`,
		kind: 'deal',
		at: Date.parse(d.postedAt) || null,
		topic: 'Deals',
		text: `${d.city} ${d.details}`,
		marketIds: [],
		city: d.city,
		href: d.href,
		title: `${d.city}${numbers.length ? `: ${numbers.join(', ')}` : ''}`,
		dek: d.details,
		meta: `${d.analyses} ${d.analyses === 1 ? 'analysis' : 'analyses'} so far`,
		analyzeHref: `/analyze/cash-flow${q.size ? `?${q}` : ''}`
	};
}

/** Today's quiz question. */
export function quizItem(q) {
	if (!q) return null;
	return {
		id: `quiz-${q.id}`,
		kind: 'quiz',
		at: null,
		topic: q.topic || 'Quiz',
		text: `${q.question} ${q.topic}`,
		marketIds: [],
		quiz: q
	};
}

/** One "Did you know" fact, picked for the member's interests (by score) or the day. */
export function factItem(facts, interests = {}, now = Date.now()) {
	if (!facts?.length) return null;
	const strategies = interests.strategies ?? [];
	const matching = facts.filter((f) => strategies.some((s) => f.topic?.includes(s)));
	const pool = matching.length ? matching : facts;
	const f = pool[dayOfYear(now) % pool.length];
	return {
		id: `fact-${f.id}`,
		kind: 'fact',
		at: null,
		topic: f.topic || 'Did you know',
		text: `${f.text} ${f.topic}`,
		marketIds: [],
		fact: f
	};
}

/**
 * A Better-Guests listing: the property of the week, or one newly listed home. Better-Guests
 * is a David Greene company, so these carry the ownership note and personalization never
 * boosts them (`company`); the property of the week is spread out with the company tiles.
 */
export function propertyItem(p, featured = false) {
	if (!p) return null;
	return {
		id: `${featured ? 'property' : 'newprop'}-${p.id}`,
		kind: featured ? 'property' : 'newprops',
		company: true,
		at: Date.parse(p.listedAt) || null,
		topic: 'Better-Guests',
		text: `${p.name} ${p.town} ${p.facts.join(' ')} short-term vacation rental`,
		marketIds: [],
		city: p.town,
		href: p.url,
		kicker: featured ? 'Property of the week · Better-Guests' : 'New on Better-Guests',
		title: [p.name, p.town].filter(Boolean).join(' · '),
		dek: p.facts.join(' · '),
		meta: COMPANY_NOTE,
		image: p.image,
		imageAlt: p.name,
		external: true
	};
}

// ---- local content -----------------------------------------------------------------------

/**
 * David's companies, one tile at a time, spread through the Feed (David, December 6: not
 * side by side), each with its one-line ownership note. Same for everyone: personalization
 * never moves them. The order keeps the two Coast to Coast tiles apart.
 */
export const COMPANY_TILES = [
	{
		id: 'one-brokerage',
		icon: 'bank',
		name: 'Get pre-approved',
		note: 'The One Brokerage: DSCR, hard money, FHA and HELOC loans.',
		href: 'https://www.theonebrokerage.com',
		fine: `${COMPANY_NOTE} ${LENDING_NOTICE}`
	},
	{
		id: 'mastermind',
		icon: 'people',
		name: 'The DG Mastermind',
		note: 'Get in the room with David.',
		href: 'https://davidgreenemastermind.com',
		fine: COMPANY_NOTE
	},
	{
		id: 'better-than-cash-flow',
		icon: 'growth',
		name: 'Better Than Cash Flow',
		note: 'See what a property really builds you, beyond the monthly check.',
		href: '/analyze/better-than-cash-flow',
		fine: 'From David Greene’s book.'
	},
	{
		id: 'wanna-getaway',
		icon: 'key',
		name: 'Wanna getaway?',
		note: 'Book a Coast to Coast Getaways stay direct and save.',
		href: 'https://coasttocoastgetaways.com',
		fine: COMPANY_NOTE
	},
	{
		id: 'spartan-league',
		icon: 'shield',
		name: 'The Spartan League',
		note: 'Build a fortress of faith. Thursdays, 5 PM Pacific.',
		href: 'https://spartanleague.com',
		fine: 'Also from David.'
	},
	{
		id: 'coast-to-coast',
		icon: 'house-split',
		name: 'Coast to Coast Getaways',
		note: 'Furnished short and mid-term rentals, managed for you.',
		href: 'https://coasttocoastgetaways.com',
		fine: COMPANY_NOTE
	}
];

/**
 * The Wanna getaway? tile with Angela's Coast to Coast Getaways property of the week on it,
 * when there is one (GET /api/v1/coast-to-coast/property-of-the-week).
 */
function withGetaway(tile, pick) {
	if (tile.id !== 'wanna-getaway' || !pick) return tile;
	const where = [pick.name, pick.town].filter(Boolean).join(' in ');
	return {
		...tile,
		note: `This week: ${where}.${pick.special ? ` ${pick.special}` : ''}`,
		href: pick.url
	};
}

/**
 * David's company tiles and the Better-Guests property of the week, spread one at a time
 * through the Feed so no two sit together (David, December 6). `length` is how long the
 * Feed is: the gap shrinks on a short Feed (never under 3) and is 6 on a long one.
 */
export function companyItems(getaway = null, length = Infinity, property = null) {
	const tiles = COMPANY_TILES.map((tile) => ({
		id: `company-${tile.id}`,
		kind: 'company',
		at: null,
		topic: 'Companies',
		tile: withGetaway(tile, getaway)
	}));
	// The property goes third, away from the Wanna getaway? tile.
	const all = property ? [...tiles.slice(0, 2), property, ...tiles.slice(2)] : tiles;
	const gap = Math.min(6, Math.max(3, Math.floor((length - SLOTS.companies) / all.length)));
	return all.map((item, i) => ({ ...item, slot: SLOTS.companies + i * gap }));
}

/** Ask David: questions answered on Seeing Greene. */
export const askItem = () => ({
	id: 'ask-david',
	kind: 'ask',
	at: null,
	topic: 'Ask David',
	text: 'question seeing greene',
	marketIds: [],
	href: 'https://davidgreene24.com/ask',
	external: true,
	kicker: 'Ask David',
	title: 'Have a question for David?',
	dek: 'Submit it to be answered on Seeing Greene.',
	meta: ''
});

const CALCULATOR_FOR = {
	'house-hack': { id: 'house-hack', name: 'House hack', icon: 'house-split' },
	brrrr: { id: 'brrrr', name: 'BRRRR', icon: 'refresh' },
	'short-term': { id: 'short-term', name: 'Short-term rental', icon: 'calendar' },
	'mid-term': { id: 'mid-term', name: 'Mid-term rental', icon: 'clock' },
	flip: { id: 'flip', name: 'Flip profit', icon: 'wrench' },
	'section-8': { id: 'section-8-cash-flow', name: 'Section 8 cash flow', icon: 'shield' },
	'long-term': { id: 'cash-flow', name: 'Cash flow', icon: 'calculator' }
};

/**
 * Run the numbers: one calculator picked for the member (their first strategy, or cash
 * flow), with how many free runs are left. `runsNote` comes from the meter.
 */
export function runItem({ strategies = [], runsNote = '' } = {}) {
	const pick = strategies.map((s) => CALCULATOR_FOR[s]).find(Boolean);
	const calc = pick ?? CALCULATOR_FOR['long-term'];
	return {
		id: 'run-numbers',
		kind: 'run',
		slot: SLOTS.run,
		at: null,
		topic: 'Tools',
		calc: { ...calc, href: `/analyze/${calc.id}` },
		why: pick ? 'Picked for the strategy you chose' : 'Start with what’s left after every bill',
		runsNote
	};
}

const GUIDE_FOR = {
	'house-hack': 'house-hacking',
	brrrr: 'brrrr',
	flip: 'rehab-toolkit',
	'long-term': 'deal-checklist'
};

/**
 * One free guide: the one for the member's strategy, or the four guides taking turns by day
 * (Master Spec: "rotate the four guides through the guide tile").
 */
export function guideItem({ strategies = [] } = {}, now = Date.now()) {
	const matched = strategies.map((s) => GUIDES.find((g) => g.id === GUIDE_FOR[s])).find(Boolean);
	const guide = matched ?? GUIDES.slice(0, 4)[dayOfYear(now) % 4];
	if (!guide) return null;
	return {
		id: `guide-${guide.id}`,
		kind: 'guide',
		at: null,
		topic: 'Guides',
		text: `${guide.title} ${guide.note}`,
		marketIds: [],
		href: guideHref(guide) || '/guides',
		kicker: 'Free guide',
		title: guide.title,
		dek: guide.note,
		meta: guide.file ? `${guide.pages} pages · PDF` : 'Coming soon'
	};
}

/**
 * Featured market: this week's pick from the fastest-growing big metros, with the others as
 * chips to switch to. Same for everyone; changes each week.
 */
export function featuredMarkets(markets, now = Date.now(), count = 4) {
	const candidates = (markets ?? [])
		.filter((m) => m.tier === 'primary' && (m.metrics?.population ?? 0) >= 500_000)
		.filter((m) => Number.isFinite(m.metrics?.population_growth_1y))
		.sort((a, b) => b.metrics.population_growth_1y - a.metrics.population_growth_1y)
		.slice(0, 12);
	if (!candidates.length) return [];
	const start = weekIndex(now) % candidates.length;
	return Array.from(
		{ length: Math.min(count, candidates.length) },
		(_, i) => candidates[(start + i) % candidates.length]
	);
}

/** The four stats and the "why it's trending" line for one featured market. */
export function featuredStats(m) {
	const x = m?.metrics ?? {};
	const stats = [
		Number.isFinite(x.median_price) && { label: 'Typical home', value: money(x.median_price) },
		Number.isFinite(x.median_rent) && {
			label: 'Typical rent',
			value: `${money(x.median_rent)}/mo`
		},
		Number.isFinite(x.median_price) &&
			Number.isFinite(x.median_rent) &&
			x.median_price > 0 && {
				label: 'Rent to price',
				value: `${((x.median_rent / x.median_price) * 100).toFixed(2)}%`
			},
		Number.isFinite(x.days_on_market)
			? { label: 'Days on market', value: String(Math.round(x.days_on_market)) }
			: Number.isFinite(x.job_growth_1y) && {
					label: 'Job growth',
					value: `${x.job_growth_1y > 0 ? '+' : ''}${x.job_growth_1y}%`
				}
	].filter(Boolean);
	const why = [
		Number.isFinite(x.population_growth_1y) &&
			`population ${x.population_growth_1y >= 0 ? 'up' : 'down'} ${pctText(x.population_growth_1y)}`,
		Number.isFinite(x.job_growth_1y) &&
			`jobs ${x.job_growth_1y >= 0 ? 'up' : 'down'} ${pctText(x.job_growth_1y)}`
	].filter(Boolean);
	return {
		name: place(m),
		stats,
		why: why.length ? `People are moving in: ${why.join(' and ')} over the year.` : ''
	};
}

export const featuredItem = (options) =>
	options?.length
		? {
				id: 'featured-market',
				kind: 'featured',
				slot: SLOTS.featured,
				at: null,
				topic: 'Market',
				options
			}
		: null;
