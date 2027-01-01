import { zoomToFit } from '#lib/components/ImmersiveMap/overlays.js';

const MAX_PARENTS = 3;
const METERS_PER_DEGREE = 111320;
const TILE_PX = 512;
const SMALLEST_SPAN_METERS = 90000;
const ROOM_AROUND = 1.3;
const TOP_BUTTONS_PX = 100;
const EARTH_CIRCUMFERENCE_M = 40075016.686;
const LETTER_PX = 7.5;
const LABEL_PAD_PX = 26;
const LABEL_HEIGHT_PX = 32;
const SIZE_ORDER = { primary: 0, secondary: 1, tertiary: 2 };

const people = (m) => m.metrics?.population ?? 0;
const closest = (a, b) =>
	(a.distance_mi ?? Infinity) - (b.distance_mi ?? Infinity) || a.name.localeCompare(b.name);
const radians = (degrees) => (degrees * Math.PI) / 180;

export function centerOf(byId, market) {
	let at = market;
	for (let i = 0; i < MAX_PARENTS && byId[at?.parent]; i++) at = byId[at.parent];
	return at ?? null;
}

export function groupAround(markets, byId, id) {
	const center = centerOf(byId, byId[id]);
	if (!center) return null;
	const under = (parent) => markets.filter((m) => m.parent === parent.id).sort(closest);
	const near = under(center).map((market) => ({ market, smaller: under(market) }));
	const secondary = near.filter(({ market }) => market.tier === 'secondary');
	const tertiary = near.filter(({ market }) => market.tier !== 'secondary');
	return {
		center,
		picked: byId[id],
		secondary,
		tertiary: tertiary.map(({ market }) => market),
		members: [center, ...near.flatMap(({ market, smaller }) => [market, ...smaller])]
	};
}

export function countsAround(markets, byId) {
	const counts = {};
	for (const m of markets) {
		const center = centerOf(byId, m);
		if (!center || center.id === m.id) continue;
		counts[center.id] ??= { secondary: 0, tertiary: 0 };
		counts[center.id][m.tier] += 1;
	}
	return counts;
}

export function aroundText({ secondary = 0, tertiary = 0 } = {}) {
	const parts = [secondary && `${secondary} secondary`, tertiary && `${tertiary} tertiary`].filter(
		Boolean
	);
	if (!parts.length) return '';
	return `${parts.join(' and ')} ${secondary + tertiary === 1 ? 'market' : 'markets'} around it`;
}

export function underCenters(shown, centers, byId) {
	const rows = new Map();
	for (const m of shown) {
		const center = centerOf(byId, m);
		const key = center && center.tier === 'primary' ? center.id : '';
		rows.set(key, [...(rows.get(key) ?? []), m]);
	}
	const grouped = centers
		.filter((c) => rows.has(c.id))
		.map((center) => ({ center, markets: rows.get(center.id) }));
	return rows.has('') ? [...grouped, { center: null, markets: rows.get('') }] : grouped;
}

export function cameraFor(members, { width = 800, height = 500 } = {}) {
	const lats = members.map((m) => m.lat);
	const lons = members.map((m) => m.lon);
	const lat = (Math.min(...lats) + Math.max(...lats)) / 2;
	const lon = (Math.min(...lons) + Math.max(...lons)) / 2;
	const tall = (Math.max(...lats) - Math.min(...lats)) * METERS_PER_DEGREE;
	const wide = (Math.max(...lons) - Math.min(...lons)) * METERS_PER_DEGREE * Math.cos(radians(lat));
	const fit = (meters, pixels) =>
		zoomToFit(lat, Math.max(meters * ROOM_AROUND, SMALLEST_SPAN_METERS), pixels);
	const zoom = Math.min(fit(wide, width), fit(tall, Math.max(height - TOP_BUTTONS_PX, 1)));
	const metersPerPixel = (EARTH_CIRCUMFERENCE_M * Math.cos(radians(lat))) / (TILE_PX * 2 ** zoom);
	const clearOfButtons = ((TOP_BUTTONS_PX / 2) * metersPerPixel) / METERS_PER_DEGREE;
	return { lat: lat + clearOfButtons, lon, zoom, bearing: 0, pitch: 0 };
}

function pixelsAt(m, zoom) {
	const world = TILE_PX * 2 ** zoom;
	const y = Math.log(Math.tan(Math.PI / 4 + radians(m.lat) / 2));
	return { x: ((m.lon + 180) / 360) * world, y: (0.5 - y / (2 * Math.PI)) * world };
}

export function labelsThatFit(members, zoom, firstId = '') {
	const placed = [];
	const rank = (m) => (m.id === firstId ? -1 : (SIZE_ORDER[m.tier] ?? 3));
	return [...members]
		.sort((a, b) => rank(a) - rank(b) || people(b) - people(a))
		.filter((m) => {
			const at = pixelsAt(m, zoom);
			const half = (m.name.length * LETTER_PX + LABEL_PAD_PX) / 2;
			const clear = placed.every(
				(p) => Math.abs(p.x - at.x) > p.half + half || Math.abs(p.y - at.y) > LABEL_HEIGHT_PX
			);
			if (clear) placed.push({ ...at, half });
			return clear;
		});
}
