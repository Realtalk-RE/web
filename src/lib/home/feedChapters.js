export const NEWS_PER_CHAPTER = 8;
export const MARKET_PER_CHAPTER = 6;
export const MARKET_FIRST = 4;
export const MIN_CHAPTERS = 3;
export const MARKET_TOPICS = ['Market', 'Rates', 'Policy'];

export const BREAKS = [
	{ id: 'alerts', span: 3 },
	{ id: 'fed', span: 2, side: ['greene-pill', 'tools'] },
	{ id: 'whats-new', span: 3 }
];

const TRENDING = [['episodes', 'posts'], ['more-episodes'], []];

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

export function splitStories(stories) {
	const market = stories.filter((s) => MARKET_TOPICS.includes(s.topicLabel));
	const news = stories.filter((s) => !MARKET_TOPICS.includes(s.topicLabel));
	return { news, market };
}

function marketFor(index, stories) {
	if (index === 0) return { blocks: ['your-market'], stories: [] };
	if (index === 1) return { blocks: ['rents'], stories: stories.slice(0, MARKET_FIRST) };
	const from = MARKET_FIRST + (index - 2) * MARKET_PER_CHAPTER;
	return { blocks: [], stories: stories.slice(from, from + MARKET_PER_CHAPTER) };
}

export function chaptersFor(stories) {
	const { news, market } = splitStories(stories);
	const count = Math.max(
		MIN_CHAPTERS,
		Math.ceil(news.length / NEWS_PER_CHAPTER),
		2 + Math.ceil(Math.max(0, market.length - MARKET_FIRST) / MARKET_PER_CHAPTER)
	);
	const rows = [];
	for (let index = 0; index < count; index += 1) {
		rows.push({
			kind: 'lanes',
			id: `lanes-${index}`,
			first: index === 0,
			news: news.slice(index * NEWS_PER_CHAPTER, (index + 1) * NEWS_PER_CHAPTER),
			market: marketFor(index, market),
			trending: TRENDING[index] ?? []
		});
		const pause = BREAKS[index];
		if (pause && index < count - 1) rows.push({ kind: 'break', side: [], ...pause });
	}
	return rows;
}

const dayOf = (iso) => Date.UTC(...iso.split('-').map((n, i) => Number(n) - (i === 1 ? 1 : 0)));

const isoToday = (now) =>
	[now.getFullYear(), now.getMonth() + 1, now.getDate()]
		.map((n) => String(n).padStart(2, '0'))
		.join('-');

const dayLabel = (iso, options) =>
	new Date(dayOf(iso)).toLocaleDateString('en-US', { timeZone: 'UTC', ...options });

export function fedWatch(now = new Date()) {
	const today = isoToday(now);
	const ahead = FED_MEETINGS.filter((m) => m.end >= today && m.decision);
	const next = ahead[0];
	if (!next) return null;
	const days = Math.round((dayOf(next.end) - dayOf(today)) / 86400000);
	return {
		decision: dayLabel(next.end, { weekday: 'short', month: 'short', day: 'numeric' }),
		meeting: `${dayLabel(next.start, { month: 'short', day: 'numeric' })}–${dayLabel(next.end, { day: 'numeric' })}`,
		days,
		after: ahead[1] ? dayLabel(ahead[1].end, { month: 'short', day: 'numeric' }) : ''
	};
}
