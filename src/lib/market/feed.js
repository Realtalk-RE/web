import { listArticles } from '#lib/articles.js';
import { listListings } from '#lib/listings/data.js';
import { toHomeCard } from '#lib/market/markets.js';

export const FEED_FILTERS = [
	{ id: 'all', label: 'Everything', icon: 'grid' },
	{ id: 'stories', label: 'Stories', icon: 'today' },
	{ id: 'homes', label: 'Homes for sale', icon: 'home' },
	{ id: 'charts', label: 'Charts', icon: 'chart' }
];

const KIND_OF_FILTER = { stories: 'story', homes: 'home', charts: 'chart' };
const MAX_HOMES = 12;

export function mentionsMarket(article, market) {
	const text = `${article.headline} ${article.dek} ${article.topicLabel}`.toLowerCase();
	return market.mentions.some((term) => text.includes(term.toLowerCase()));
}

export async function marketFeed(market) {
	const [articles, listings] = await Promise.all([
		listArticles().catch(() => []),
		listListings(market.code)
	]);
	return {
		stories: articles.filter((a) => mentionsMarket(a, market)),
		homes: listings.slice(0, MAX_HOMES).map((listing) => ({ listing, card: toHomeCard(listing) })),
		pins: listings
			.filter((l) => Number.isFinite(l.lat))
			.map((l) => ({
				id: l.id,
				lat: l.lat,
				lon: l.lon,
				label: `$${Math.round(l.price).toLocaleString('en-US')}`,
				cut: l.priceCut
			})),
		priceCuts: listings.filter((l) => l.priceCut).length,
		homeCount: listings.length
	};
}

export function interleave(stories, homes, charts) {
	const out = [];
	const queues = [
		charts.map((c) => ({ kind: 'chart', ...c })),
		stories.map((s) => ({ kind: 'story', id: s.id, story: s })),
		homes.map((h) => ({ kind: 'home', id: h.listing.id, ...h }))
	];
	while (queues.some((q) => q.length)) {
		for (const q of queues) {
			const item = q.shift();
			if (item) out.push(item);
		}
	}
	return out;
}

export function inFilter(item, filter) {
	return filter === 'all' || item.kind === KIND_OF_FILTER[filter];
}

export function localTimeLabel(timeZone, now = new Date()) {
	return new Intl.DateTimeFormat('en-US', {
		timeZone,
		hour: 'numeric',
		minute: '2-digit',
		timeZoneName: 'short'
	}).format(now);
}
