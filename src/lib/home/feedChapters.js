export const MARKET_TOPICS = ['Market', 'Rates', 'Policy'];
export const CHAPTER_SIZES = [10, 10];
export const LEND_EVERY = 4;

export const BREAKS = [
	{ id: 'fed', span: 2 },
	{ id: 'whats-new', span: 3 }
];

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

export function homeColumn(item) {
	if (item.kind === 'story') return MARKET_TOPICS.includes(item.data.topicLabel) ? 1 : 0;
	if (item.kind === 'rents') return 1;
	if (item.kind === 'post' || item.kind === 'video') return 2;
	return null;
}

export function leanFeeds(items, count) {
	const columns = Array.from({ length: count }, () => []);
	if (count < 3) {
		items.forEach((item, index) => columns[index % count].push(item));
		return columns;
	}
	let spread = 0;
	items.forEach((item, index) => {
		const home = homeColumn(item);
		const lent = home === null || (index + 1) % LEND_EVERY === 0;
		const column = lent ? spread++ % count : home;
		columns[column].push(item);
	});
	return columns;
}

export function chapterFeeds(feeds, sizes = CHAPTER_SIZES) {
	const chapters = [];
	let from = 0;
	for (const size of sizes) {
		chapters.push(feeds.map((items) => items.slice(from, from + size)));
		from += size;
	}
	chapters.push(feeds.map((items) => items.slice(from)));
	return chapters.filter((chapter, index) => index === 0 || chapter.some((items) => items.length));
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
