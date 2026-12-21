export const FEED_BANNERS = [
	{ kind: 'fed', start: 0, span: 2, after: 2 },
	{ kind: 'textletter', start: 0, span: 2, after: 8 }
];

const end = ({ start, span }) => start + span;
const overlaps = (a, b) => a.start < end(b) && b.start < end(a);

function fit(banner, count) {
	const span = Math.min(banner.span, count);
	return { ...banner, span, start: Math.min(banner.start, count - span) };
}

export function layoutBanners(banners, count) {
	const fitted = count > 1 ? banners.map((banner) => fit(banner, count)) : [];
	const joined = [];
	for (const { start, span, after } of fitted) {
		const lane = { start, span, banners: [] };
		if (after > 0 && !joined.some((other) => overlaps(other, lane))) joined.push(lane);
	}
	const top = [];
	for (const banner of fitted) {
		const lane = joined.find((other) => overlaps(other, banner));
		if (lane) lane.banners.push(banner);
		else if (!top.some((other) => overlaps(other, banner))) top.push(banner);
	}
	for (const lane of joined) lane.banners.sort((a, b) => a.after - b.after);
	const single = Array.from({ length: count }, (_, start) => ({ start, span: 1, banners: [] }));
	const lanes = [...joined, ...single.filter((lane) => !joined.some((j) => overlaps(j, lane)))];
	return { top, lanes: lanes.sort((a, b) => a.start - b.start) };
}

export const isCovered = (top, lane) => top.some((banner) => overlaps(banner, lane));

export const placedKinds = ({ top, lanes }) =>
	[...top, ...lanes.flatMap((lane) => lane.banners)].map(({ kind }) => kind);

const DRIFT_COST = 0.25;

function cutNearest(heights, target) {
	let cut = 0;
	heights.forEach((height, i) => {
		if (Math.abs(height - target) < Math.abs(heights[cut] - target)) cut = i;
	});
	return cut;
}

function evenestCuts(heights, after) {
	const wanted =
		heights.reduce((sum, own) => sum + own[Math.min(after, own.length - 1)], 0) / heights.length;
	let best = null;
	for (const target of [wanted, ...heights.flatMap((own) => own.slice(1))]) {
		const cuts = heights.map((own) => cutNearest(own, target));
		const reached = cuts.map((cut, i) => heights[i][cut]);
		const uneven = Math.max(...reached) - Math.min(...reached);
		const cost = uneven + DRIFT_COST * Math.abs(target - wanted);
		if (!best || cost < best.cost) best = { cost, cuts };
	}
	return best.cuts;
}

export function splitAtBanners(columns, banners, heightOf, offsets = columns.map(() => 0)) {
	const heights = columns.map((items, i) => {
		const own = [offsets[i]];
		for (const item of items) own.push(own.at(-1) + heightOf(item));
		return own;
	});
	const rows = [];
	let from = columns.map(() => 0);
	for (const banner of banners) {
		if (banner.after) {
			const to = evenestCuts(heights, banner.after).map((cut, i) => Math.max(from[i], cut));
			rows.push({ feeds: columns.map((items, i) => items.slice(from[i], to[i])) });
			from = to;
		}
		rows.push({ banner });
	}
	return [...rows, { feeds: columns.map((items, i) => items.slice(from[i])) }];
}
