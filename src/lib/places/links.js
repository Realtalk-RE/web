export const CALCULATORS = { label: 'Run the numbers', href: '/analyze/cash-flow' };
export const MARKETS = { label: 'All markets', href: '/markets' };
export const MAP = { label: 'Search the map', href: '/map' };
export const LOCAL_NEWS = { label: 'Local news', href: '/topics/local' };

export function placeLinks(place) {
	const code = place?.code;
	if (!code) return null;
	const query = `?market=${encodeURIComponent(code)}`;
	return {
		storefront: {
			label: code,
			name: place.name,
			href: `/markets/${encodeURIComponent(code)}`,
			city: true
		},
		map: { ...MAP, href: `/map${query}` },
		news: place.covered ? { ...LOCAL_NEWS, href: `/topics/local${query}` } : LOCAL_NEWS,
		calculators: CALCULATORS
	};
}
