import { listArticles } from '#lib/articles.js';
import { listListings } from '#lib/listings/data.js';
import { pinPrice } from '#lib/listings/pinPrice.js';
import { toHomeCard } from '#lib/market/markets.js';
import { coveredPlaces, placeFor } from '#lib/places/places.js';
import { mentionsWholeWord } from '#lib/places/resolve.js';

const MAX_HOMES = 12;

export function mentionsMarket(article, market) {
	const text = `${article.headline} ${article.dek} ${article.topicLabel}`;
	return mentionsWholeWord(text, market.mentions);
}

export function coveredMarketFor(code) {
	const place = placeFor(code);
	return place && coveredPlaces.includes(place) ? place : null;
}

export function storiesInMarket(articles, market) {
	return market ? articles.filter((a) => mentionsMarket(a, market)) : articles;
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
				label: pinPrice(l.price),
				cut: l.priceCut
			})),
		priceCuts: listings.filter((l) => l.priceCut).length,
		homeCount: listings.length
	};
}

const DAY_MS = 86400000;

function postedAt(item, now) {
	if (item.kind === 'chart') return now;
	if (item.kind === 'story') {
		const parsed = Date.parse(item.story.date);
		return Number.isFinite(parsed) ? parsed : 0;
	}
	return now - (item.listing.daysListed ?? Number.MAX_SAFE_INTEGER / DAY_MS) * DAY_MS;
}

export function activity(stories, homes, charts, now = Date.now()) {
	return [
		...charts.map((c) => ({ kind: 'chart', ...c })),
		...stories.map((s) => ({ kind: 'story', id: s.id, story: s })),
		...homes.map((h) => ({ kind: 'home', id: h.listing.id, ...h }))
	]
		.map((item) => ({ item, at: postedAt(item, now) }))
		.sort((x, y) => y.at - x.at)
		.map(({ item }) => item);
}

export function localTimeLabel(timeZone, now = new Date()) {
	return new Intl.DateTimeFormat('en-US', {
		timeZone,
		hour: 'numeric',
		minute: '2-digit',
		timeZoneName: 'short'
	}).format(now);
}
