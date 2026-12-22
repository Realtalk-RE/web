export const MARKET_TOPICS = ['Market', 'Rates', 'Policy'];

export const FED_MEETINGS = [
	{ start: '2027-01-26', end: '2027-01-27', decision: true },
	{ start: '2027-03-16', end: '2027-03-17', decision: true },
	{ start: '2027-04-27', end: '2027-04-28', decision: true },
	{ start: '2027-06-08', end: '2027-06-09', decision: true },
	{ start: '2027-07-27', end: '2027-07-28', decision: true },
	{ start: '2027-09-14', end: '2027-09-15', decision: true },
	{ start: '2027-10-26', end: '2027-10-27', decision: false },
	{ start: '2027-11-16', end: '2027-11-17', decision: true },
	{ start: '2028-01-25', end: '2028-01-26', decision: true }
];

export const SITE_NEWS = [
	{
		title: 'Run the numbers',
		note: 'One button under the boxes runs any calculator on what you entered.',
		href: '/analyze/cash-flow'
	},
	{
		title: 'Make it work on flips',
		note: 'See the price, rehab, loan costs and costs to sell that hit your profit.',
		href: '/analyze/cash-flow?method=flip'
	},
	{
		title: 'BRRRR after the refi',
		note: 'The refi payment and your monthly cash flow once it’s rented.',
		href: '/analyze/cash-flow?method=brrrr'
	},
	{
		title: 'Look it up and Saved',
		note: 'Look up a property and keep every deal you run.',
		href: '/analyze/look-it-up'
	}
];

const MARKET_WORDS =
	/\b(fed|federal reserve|rate|rates|mortgage|inflation|cpi|jobs report|unemployment|economy|economic|recession|gdp|law|laws|bill|legislat\w*|ordinance|zoning|ban|bans|rule|rules|regulat\w*|court|lawsuit|tax|taxes|evict\w*|tenant|landlord|rent control|airbnb|vrbo|short-term rental|insurance|housing market|home prices|home sales|sales|inventory|supply|affordab\w*|lending|lender|loan|loans|refinanc\w*|bank|foreclos\w*|freddie|fannie|fha|hud|cfpb|fhfa|census|investor|investors|institutional|wall street|corporat\w*|builders|construction|permits|starts|comps|forecast|budget|policy|crackdown|trump|congress|senate|white house)\b/i;

const FUN_WORDS =
	/(mansion|celebrit|kardashian|billionaire|castle|compound|estate lists|lists at|skate park|nine-car|treehouse|tv drama|movie|famous|hollywood|athlete|rapper|singer|actor|actress)/i;

export function storyLean(story) {
	const text = `${story.headline ?? ''} ${story.dek ?? ''}`;
	if (FUN_WORDS.test(text)) return 'fun';
	if (MARKET_TOPICS.includes(story.topicLabel)) return 'market';
	if (MARKET_WORDS.test(text)) return 'market';
	return 'fun';
}

export const isDealPost = (post) => Boolean(post?.embed || post?.poll);

const lower = (s) => String(s ?? '').toLowerCase();

export function postScore(post, interests = {}, now = Date.now()) {
	const cities = (interests.cities ?? []).map(lower);
	const engagement =
		(post.likes ?? 0) +
		(post.bulls ?? 0) +
		(post.bears ?? 0) +
		2 * (post.comments ?? 0) +
		(post.reposts ?? 0);
	const hours = Math.max(1, (now - (Date.parse(post.createdAt) || now)) / 3600000);
	const fresh = 24 / (hours + 24);
	const home = cities.some((c) => c && lower(post.cityLabel).includes(c)) ? 1 : 0;
	return Math.log1p(engagement) + 3 * fresh + 2 * home;
}

export function rankPosts(posts, interests = {}, now = Date.now()) {
	return [...posts]
		.map((post, index) => ({ post, index, score: postScore(post, interests, now) }))
		.sort((a, b) => b.score - a.score || a.index - b.index)
		.map(({ post }) => post);
}

export function hotMarkets(profiles, interests = {}, count = 3) {
	const cities = (interests.cities ?? []).map(lower);
	const mine = (m) => cities.some((c) => c && lower(m.name).length && c.includes(lower(m.name)));
	return Object.values(profiles ?? {})
		.filter((m) => Number.isFinite(m?.rent_growth_1y))
		.sort((a, b) => mine(b) - mine(a) || b.rent_growth_1y - a.rent_growth_1y)
		.slice(0, count);
}

const one = (item) => (item ? [item] : []);

const MARKET_NEWS = ['market', 'mine', 'fun'];
const NEWS_FOR_YOU = ['mine', 'market', 'fun'];
const FUN_NEWS = ['fun', 'mine', 'market'];
const TALK = ['post', 'dealPost'];
const SHARED_DEALS = ['dealPost', 'post'];
const FROM_THE_SITE = ['site', 'tool'];
const DAVID_ON_MARKETS = ['davidMarket', 'davidMine', 'davidFun'];
const DAVID_FOR_YOU = ['davidMine', 'davidMarket', 'davidFun'];
const DAVID_LIFE = ['davidFun', 'davidMine', 'davidMarket'];

export const INFLUENCES = [
	[
		'trending',
		MARKET_NEWS,
		MARKET_NEWS,
		'fed',
		TALK,
		'calendar',
		DAVID_ON_MARKETS,
		'textletter',
		MARKET_NEWS,
		'video',
		MARKET_NEWS,
		FROM_THE_SITE,
		MARKET_NEWS,
		'bts',
		'loanConsult',
		'btcf',
		SHARED_DEALS,
		MARKET_NEWS,
		DAVID_ON_MARKETS,
		'fact',
		MARKET_NEWS,
		'rates'
	],
	[
		'markets',
		TALK,
		NEWS_FOR_YOU,
		FROM_THE_SITE,
		TALK,
		'win',
		'guide',
		NEWS_FOR_YOU,
		DAVID_FOR_YOU,
		'rates',
		['tool', 'site'],
		TALK,
		'video',
		'askDavid',
		'fact',
		NEWS_FOR_YOU,
		'property',
		'mastermind',
		TALK,
		'rents',
		'deal',
		NEWS_FOR_YOU
	],
	[
		'video',
		FUN_NEWS,
		SHARED_DEALS,
		'members',
		'greenePill',
		TALK,
		FUN_NEWS,
		'quiz',
		'books',
		'video',
		FROM_THE_SITE,
		DAVID_LIFE,
		FUN_NEWS,
		SHARED_DEALS,
		'shorts',
		'live',
		'management',
		'spartan',
		DAVID_LIFE,
		FUN_NEWS,
		'ad'
	]
];

export function weaveColumns(queues, influences = INFLUENCES) {
	const left = Object.fromEntries(Object.entries(queues).map(([k, v]) => [k, [...(v ?? [])]]));
	const columns = influences.map(() => []);
	const steps = influences.map(() => 0);
	const take = (choice) => {
		for (const key of [choice].flat()) {
			const next = left[key]?.shift();
			if (next) return next;
		}
		return null;
	};
	const remaining = () => Object.values(left).some((q) => q.length);
	let idle = 0;
	while (remaining() && idle < influences.length) {
		idle = 0;
		for (let c = 0; c < influences.length; c += 1) {
			let found = null;
			for (let tries = 0; tries < influences[c].length && !found; tries += 1) {
				found = take(influences[c][steps[c] % influences[c].length]);
				steps[c] += 1;
			}
			if (found) columns[c].push(found);
			else idle += 1;
		}
	}
	return columns;
}

const mentions = (story, cities) => {
	const text = `${story.headline ?? ''} ${story.dek ?? ''}`.toLowerCase();
	return cities.some((c) => c && text.includes(c.split('-')[0]));
};

export function buildColumns({
	stories = [],
	posts = [],
	videos = [],
	tools = [],
	site = [],
	markets = null,
	rents = null,
	rates = null,
	fed = null,
	textletter = null,
	greenePill = null,
	loanConsult = null,
	mastermind = null,
	spartan = null,
	guide = null,
	askDavid = null,
	btcf = null,
	books = null,
	management = null,
	wins = [],
	property = null,
	fact = null,
	deal = null,
	trending = null,
	calendar = null,
	bts = null,
	members = null,
	quiz = null,
	xPosts = [],
	shorts = null,
	live = null,
	ad = null,
	interests = {},
	now = Date.now()
} = {}) {
	const cities = (interests.cities ?? []).map(lower);
	const mine = stories.filter((s) => s.data && mentions(s.data, cities));
	const rest = stories.filter((s) => s.data && !mine.includes(s));
	const ranked = rankPosts(
		posts.map((p) => p.data),
		interests,
		now
	);
	const asStory = (item) => ({ headline: item.data.text });
	const davidMine = xPosts.filter((p) => p.data && mentions(asStory(p), cities));
	const davidRest = xPosts.filter((p) => p.data && !davidMine.includes(p));
	const byId = new Map(posts.map((p) => [p.data.id, p]));
	const rankedItems = ranked.map((p) => byId.get(p.id));
	return weaveColumns({
		market: rest.filter((s) => storyLean(s.data) === 'market'),
		fun: rest.filter((s) => storyLean(s.data) === 'fun'),
		mine,
		post: rankedItems.filter((p) => !isDealPost(p.data)),
		dealPost: rankedItems.filter((p) => isDealPost(p.data)),
		video: videos,
		tool: tools,
		site,
		markets: one(markets),
		rents: one(rents),
		rates: one(rates),
		fed: one(fed),
		textletter: one(textletter),
		greenePill: one(greenePill),
		loanConsult: one(loanConsult),
		mastermind: one(mastermind),
		spartan: one(spartan),
		guide: one(guide),
		askDavid: one(askDavid),
		btcf: one(btcf),
		books: one(books),
		management: one(management),
		win: wins,
		property: one(property),
		fact: one(fact),
		deal: one(deal),
		trending: one(trending),
		calendar: one(calendar),
		bts: one(bts),
		members: one(members),
		quiz: one(quiz),
		davidMarket: davidRest.filter((p) => storyLean(asStory(p)) === 'market'),
		davidFun: davidRest.filter((p) => storyLean(asStory(p)) === 'fun'),
		davidMine,
		shorts: one(shorts),
		live: one(live),
		ad: one(ad)
	});
}

const alternate = (lists) => {
	const out = [];
	const longest = Math.max(0, ...lists.map((l) => l.length));
	for (let i = 0; i < longest; i += 1) for (const l of lists) if (l[i]) out.push(l[i]);
	return out;
};

function spread(own, extra, every = 2) {
	const out = [];
	let next = 0;
	own.forEach((item, index) => {
		out.push(item);
		if ((index + 1) % every === 0 && next < extra.length) out.push(extra[next++]);
	});
	return out.concat(extra.slice(next));
}

export function foldColumns(columns, count) {
	if (count >= 3) return columns;
	if (count === 2) {
		const [left = [], middle = [], right = []] = columns;
		return [
			spread(
				left,
				right.filter((_, index) => index % 2 === 0)
			),
			spread(
				middle,
				right.filter((_, index) => index % 2 === 1)
			)
		];
	}
	return [liftFed(alternate(columns))];
}

export const FED_AFTER = 2;

function liftFed(items) {
	const at = items.findIndex((item) => item?.kind === 'fed');
	if (at < 0 || at === FED_AFTER) return items;
	const rest = items.filter((_, i) => i !== at);
	return [...rest.slice(0, FED_AFTER), items[at], ...rest.slice(FED_AFTER)];
}

const ROUGH_HEIGHTS = { tool: 105, post: 170, story: 110, video: 350, ad: 480 };
const DEAL_POST_HEIGHT = 660;
const PICTURE_STORY_HEIGHT = 370;
const OTHER_HEIGHT = 270;

export function roughHeight(item) {
	if (item.kind === 'post' && isDealPost(item.data)) return DEAL_POST_HEIGHT;
	if (item.kind === 'story' && item.data?.image) return PICTURE_STORY_HEIGHT;
	return ROUGH_HEIGHTS[item.kind] ?? OTHER_HEIGHT;
}

export function balanceEnds(columns) {
	const out = columns.map((items) => [...items]);
	const heights = out.map((items) => items.reduce((sum, item) => sum + roughHeight(item), 0));
	for (;;) {
		const tallest = heights.indexOf(Math.max(...heights));
		const shortest = heights.indexOf(Math.min(...heights));
		const last = out[tallest]?.at(-1);
		if (!last || heights[tallest] - heights[shortest] <= roughHeight(last)) return out;
		out[shortest].push(out[tallest].pop());
		heights[tallest] -= roughHeight(last);
		heights[shortest] += roughHeight(last);
	}
}

const dayOf = (iso) => Date.UTC(...iso.split('-').map((n, i) => Number(n) - (i === 1 ? 1 : 0)));

const isoToday = (now) =>
	[now.getFullYear(), now.getMonth() + 1, now.getDate()]
		.map((n) => String(n).padStart(2, '0'))
		.join('-');

const dayLabel = (iso, options) =>
	new Date(dayOf(iso)).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });

export const FED_WATCH_DAYS = 14;

export function fedWatch(now = new Date()) {
	const today = isoToday(now);
	const next = FED_MEETINGS.find((m) => m.end >= today && m.decision);
	if (!next) return null;
	const days = Math.round((dayOf(next.end) - dayOf(today)) / 86400000);
	return {
		decision: dayLabel(next.end, { weekday: 'short', month: 'short', day: 'numeric' }),
		days,
		soon: days <= FED_WATCH_DAYS
	};
}
