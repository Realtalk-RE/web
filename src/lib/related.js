import { topics } from './topics.js';

const CALCULATORS = { label: 'Run the numbers', href: '/analyze/cash-flow' };
const MARKETS = { label: 'All markets', href: '/markets' };
const MAP = { label: 'Search the map', href: '/map' };
const DEALS = { label: 'Your deals', href: '/deals' };

export function topicIdFor(label) {
	const wanted = String(label ?? '').toLowerCase();
	return topics.find((t) => t.label.toLowerCase() === wanted)?.id ?? '';
}

const marketLink = (m) => ({ label: m.code, name: m.name, href: `/markets/${m.code}`, city: true });

const topicLink = (label) => {
	const id = topicIdFor(label);
	return id ? [{ label: `More ${label}`, href: `/topics/${id}` }] : [];
};

const mapFor = (code) => (code ? { ...MAP, href: `/map?market=${code}` } : MAP);

export function relatedLinks({ kind, market, markets = [], topicLabel = '' } = {}) {
	if (kind === 'article') {
		return [
			...markets.map(marketLink),
			...topicLink(topicLabel),
			CALCULATORS,
			mapFor(markets.length === 1 ? markets[0].code : ''),
			DEALS
		];
	}
	if (kind === 'market') {
		return [
			mapFor(market?.code),
			CALCULATORS,
			{ label: 'Local news', href: '/topics/local' },
			DEALS,
			MARKETS
		];
	}
	if (kind === 'calculator') return [MARKETS, MAP, DEALS];
	if (kind === 'thread') return [CALCULATORS, MARKETS, MAP, DEALS];
	if (kind === 'deals') return [CALCULATORS, MARKETS, MAP];
	return [];
}
