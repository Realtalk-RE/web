import { LENDING_NOTICE } from '#lib/companies.js';
import { featureOn } from '#lib/features.js';
import { snippet } from '#lib/live/live.js';

export const RATE_EVERY = 5;
export const PROMO_EVERY = 8;
export const MEMBER_POSTS = 5;

const RATES = featureOn('rates') ? '/rates' : null;

export const TIPS = [
	{
		id: 1,
		text: 'Your first lowball offer is a jab. Don’t expect a contract; see how the seller responds.',
		fight: true
	},
	{ id: 2, text: 'Target listings with high days on market to raise your odds of a great deal.' },
	{
		id: 3,
		text: 'Follow Mortgage Monday to save on financing and scale your portfolio safely.',
		href: '/podcasts'
	},
	{ id: 4, text: 'Avoid bad gurus. One bad deal can set you back years.' },
	{
		id: 5,
		text: 'No interior photos? It’s likely tenant-occupied, and other buyers will struggle to get showings.'
	},
	{
		id: 6,
		text: 'Want the lowest down payment? Use primary residence financing and move in.',
		href: RATES
	},
	{
		id: 8,
		text: 'You can buy a 2–4 unit property with less than 20% down if you live in one of the units.',
		href: RATES
	},
	{
		id: 9,
		text: '“Off market” isn’t what it used to be. If you can see it publicly, so can other investors.'
	},
	{ id: 10, text: 'David recommends experienced agents over friendly ones.', href: '/services' },
	{
		id: 11,
		text: 'Listings back on the market often have reasonable sellers ready for reasonable offers.',
		fight: true
	},
	{
		id: 12,
		text: 'Fear and greed swing back and forth. Negotiate when the other side is in fear.',
		fight: true
	},
	{
		id: 13,
		text: 'Your loan officer and agent should work together to save you money and win you the deal.',
		href: '/services'
	},
	{
		id: 14,
		text: 'Follow David’s Core Four principles to cover your bacon and avoid costly mistakes.',
		href: '/services'
	},
	{
		id: 15,
		text: 'A BRRRR doesn’t have to recover 100% of your capital to be worth doing.',
		href: '/analyze/brrrr'
	},
	{
		id: 16,
		text: 'Your agent isn’t talking to their agent. They’re using that agent to reach the seller.',
		fight: true
	},
	{
		id: 17,
		text: 'Frustrated with your agent? Have them listen to Real Talk Realtor, or find a new one with our agent finder.',
		href: '/services'
	},
	{ id: 19, text: 'The best deals are often the boring deals.' },
	{ id: 20, text: 'In down markets, affordability is sexy.' },
	{
		id: 21,
		text: 'Base your offer on the ARV, not the list price. Paying over asking isn’t always a loss.',
		href: '/analyze/flip',
		fight: true
	},
	{
		id: 22,
		text: 'Before you write an offer, have your agent ask the seller what matters most to them.',
		fight: true
	},
	{ id: 23, text: 'An expensive property with several income streams can end up more affordable.' },
	{
		id: 24,
		text: 'Real estate makes money 10 ways. Learn them in Better Than Cash Flow.',
		href: '/analyze/better-than-cash-flow'
	}
];

const PROMOS = [
	{
		id: 'promo-getaway',
		emoji: '🏡',
		label: 'Coast to Coast',
		tone: 'gold',
		text: 'Book a featured stay direct with Coast to Coast Getaways. A David Greene company.',
		href: 'https://coasttocoastgetaways.com',
		external: true
	},
	{
		id: 'promo-textletter',
		emoji: '📱',
		label: 'Behind the Shine',
		tone: 'gold',
		text: 'David’s free weekly textletter. Sign up in seconds.',
		href: '/behind-the-shine'
	}
];

const whenLabel = (iso) =>
	new Date(iso).toLocaleString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
		timeZone: 'America/Los_Angeles',
		timeZoneName: 'short'
	});

const pct = (n) => `${Number(n).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}%`;

export function rateLine(rate) {
	const parts = [`${rate.label} ${pct(rate.rate)}`];
	if (rate.apr != null) parts.push(`${pct(rate.apr)} APR`);
	else if (rate.points != null) parts.push(`${rate.points} pts`);
	return `${parts.join(' · ')} · ${LENDING_NOTICE}`;
}

const rateItem = (rate) => ({
	id: `rate-${rate.type ?? rate.id}`,
	emoji: '📈',
	label: 'Today’s rate',
	tone: 'blue',
	text: rateLine(rate),
	href: RATES
});

const tipItem = (tip) => ({
	id: `tip-${tip.id}`,
	emoji: tip.fight ? '🥊' : '🗣️',
	label: 'Real Talk Tips',
	tone: 'up',
	text: tip.text,
	href: tip.href ?? null
});

export function tipsFor(now = Date.now(), count = 4) {
	const start = Math.floor(now / 86400000) % TIPS.length;
	return Array.from({ length: Math.min(count, TIPS.length) }, (_, i) =>
		tipItem(TIPS[(start + i) % TIPS.length])
	);
}

function interleave(lists) {
	const queues = lists.map((l) => [...l]);
	const out = [];
	while (queues.some((q) => q.length)) for (const q of queues) if (q.length) out.push(q.shift());
	return out;
}

export function tickerItems({
	news = [],
	rates = [],
	fed = null,
	deal = null,
	facts = [],
	events = [],
	posts = [],
	now = Date.now()
} = {}) {
	const newsItems = news.slice(0, 6).map((a) => ({
		id: `news-${a.id}`,
		emoji: '📰',
		label: a.topicLabel || 'RE News',
		tone: 'ink',
		text: a.headline,
		href: a.href
	}));
	const memberItems = posts.slice(0, MEMBER_POSTS).map((post) => ({
		id: `post-${post.id}`,
		emoji: '💬',
		label: post.handle,
		tone: 'blue',
		text: snippet(post.body),
		href: post.mock ? null : `/forums/${post.id}`
	}));
	const extras = [];
	if (fed)
		extras.push({
			id: 'fed',
			emoji: '🏛️',
			label: 'Fed Watch',
			tone: 'blue',
			text:
				fed.days === 0
					? `The Fed decides on rates today, ${fed.decision}.`
					: `Next Fed rate decision ${fed.decision}, in ${fed.days} ${fed.days === 1 ? 'day' : 'days'}.`,
			href: RATES
		});
	if (deal)
		extras.push({
			id: `deal-${deal.id}`,
			emoji: '🏠',
			label: 'Deal of the Week',
			tone: 'up',
			text: `${deal.city}${deal.price ? ` at $${Number(deal.price).toLocaleString('en-US')}` : ''}. Run the numbers and post your take.`,
			href: deal.href
		});
	for (const e of events.slice(0, 2))
		extras.push({
			id: `event-${e.id}`,
			emoji: '🎙️',
			label: 'Live',
			tone: 'ink',
			text: `${e.title} · ${whenLabel(e.startsAt)}`,
			href: e.href ?? '/live'
		});
	const factItems = facts.slice(0, 3).map((f) => ({
		id: `fact-${f.id}`,
		emoji: '💡',
		label: 'Did you know?',
		tone: 'gold',
		text: f.text,
		href: null
	}));
	const base = interleave([newsItems, memberItems, tipsFor(now), extras, factItems]);
	const rateItems = rates.map(rateItem);
	const out = [];
	let sinceRate = 0;
	let rateAt = 0;
	let promoAt = 0;
	base.forEach((item, i) => {
		out.push(item);
		sinceRate += 1;
		if (sinceRate === RATE_EVERY && rateItems.length) {
			out.push(rateItems[rateAt++ % rateItems.length]);
			sinceRate = 0;
		}
		if ((i + 1) % PROMO_EVERY === 0) out.push(PROMOS[promoAt++ % PROMOS.length]);
	});
	if (!out.some((item) => item.id.startsWith('rate-')) && rateItems.length) out.push(rateItems[0]);
	return out;
}
