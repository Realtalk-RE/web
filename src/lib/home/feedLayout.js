export const MAX_FEEDS = 3;

export const FEED_BREAKPOINTS = [
	{ min: 1440, count: 3 },
	{ min: 1024, count: 2 },
	{ min: 0, count: 1 }
];

export const SPANNING_WIDGET = 'rates';

const LAYOUTS = {
	1: [['news', 'tools', 'details']],
	2: [['news'], ['tools', 'details']],
	3: [['news'], ['tools'], ['details']]
};

export function feedCountFor(width) {
	return FEED_BREAKPOINTS.find((step) => width >= step.min).count;
}

export function feedsFor(count) {
	const clamped = Math.min(MAX_FEEDS, Math.max(1, Math.round(count)));
	return LAYOUTS[clamped].map((groups) => [...groups]);
}

export function widgetsOf(feedGroups, widgetsByFeed, spanning = SPANNING_WIDGET) {
	return feedGroups.map((group) =>
		group.flatMap((id) => (widgetsByFeed[id] ?? []).filter((widget) => widget !== spanning))
	);
}
