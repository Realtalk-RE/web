export const MAX_FEEDS = 3;

export const MENU_WIDTH = 240;

export const FEED_BREAKPOINTS = [
	{ min: 1200, count: 3 },
	{ min: 1024, count: 2 },
	{ min: 0, count: 1 }
];

export const SPANNING_WIDGET = 'rates';

export function feedCountFor(width) {
	return FEED_BREAKPOINTS.find((step) => width >= step.min).count;
}

export function dealToFeeds(items, count) {
	const feeds = Math.min(MAX_FEEDS, Math.max(1, Math.round(count)));
	const columns = Array.from({ length: feeds }, () => []);
	items.forEach((item, index) => columns[index % feeds].push(item));
	return columns;
}
