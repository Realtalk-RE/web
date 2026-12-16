import { topics } from './topics.js';
import { CALCULATORS, LOCAL_NEWS, MAP, MARKETS, placeLinks } from './places/links.js';

const DEALS = { label: 'Your deals', href: '/deals' };

export function topicIdFor(label) {
	const wanted = String(label ?? '').toLowerCase();
	return topics.find((t) => t.label.toLowerCase() === wanted)?.id ?? '';
}

const topicLink = (label) => {
	const id = topicIdFor(label);
	return id ? [{ label: `More ${label}`, href: `/topics/${id}` }] : [];
};

export function relatedLinks({ kind, market, markets = [], topicLabel = '' } = {}) {
	if (kind === 'article') {
		const links = markets.map(placeLinks).filter(Boolean);
		return [
			...links.map((l) => l.storefront),
			...topicLink(topicLabel),
			CALCULATORS,
			links.length === 1 ? links[0].map : MAP,
			DEALS
		];
	}
	if (kind === 'market') {
		const links = placeLinks(market);
		return [links?.map ?? MAP, CALCULATORS, links?.news ?? LOCAL_NEWS, DEALS, MARKETS];
	}
	if (kind === 'calculator') return [MARKETS, MAP, DEALS];
	if (kind === 'thread') return [CALCULATORS, MARKETS, MAP, DEALS];
	if (kind === 'deals') return [CALCULATORS, MARKETS, MAP];
	return [];
}
