import { rentFor } from '#lib/calculators/hudRent.js';

export const MOST_BEDS = 5;
const LOW = 0.8;
const HIGH = 1.25;
const ROUND_TO = 25;
const LEAST_MATCH = 0.6;
const MOST_MATCH = 2;

const TYPICAL_SIZE = [500, 725, 1000, 1400, 1900, 2450];
const SIZE_PULL = [0.17, 0.17, 0.22, 0.24, 0.4, 0.4];
const MOST_TIMES_TYPICAL = 2;
const SMALLEST_HOME = 100;
const BIGGEST_HOME = 20000;

export const typicalSize = (beds) => TYPICAL_SIZE[beds];

export function sizeFrom(text) {
	const size = Math.round(Number(String(text ?? '').replace(/[^0-9.]/g, '')));
	return size >= SMALLEST_HOME && size <= BIGGEST_HOME ? size : 0;
}

export function sizeFactor(beds, sqft) {
	if (!sqft) return 1;
	const times = sqft / TYPICAL_SIZE[beds];
	const kept = Math.min(MOST_TIMES_TYPICAL, Math.max(1 / MOST_TIMES_TYPICAL, times));
	return kept ** SIZE_PULL[beds];
}

const rounded = (n) => Math.round(n / ROUND_TO) * ROUND_TO;

export function areaRents(hudRents, zillowRow) {
	const byBeds = Array.from({ length: MOST_BEDS + 1 }, (_, beds) => rentFor(hudRents, beds));
	if (!zillowRow) return byBeds;
	const [rent, ...shares] = zillowRow;
	const total = shares.reduce((sum, share) => sum + share, 0);
	const usual = byBeds.reduce((sum, hud, beds) => sum + hud * shares[beds], 0) / total;
	const match = rent / usual;
	if (match < LEAST_MATCH || match > MOST_MATCH) return null;
	return byBeds.map((hud) => Math.round(hud * match));
}

export function areaEstimate(area, beds, sqft = 0) {
	const usual = area?.rents?.[beds];
	if (!usual) return null;
	const rent = usual * sizeFactor(beds, sqft);
	return { rent: rounded(rent), low: rounded(rent * LOW), high: rounded(rent * HIGH) };
}

const cache = new Map();

export function fetchAreaRent(zip) {
	if (!/^\d{5}$/.test(zip)) return Promise.resolve(null);
	if (!cache.has(zip))
		cache.set(
			zip,
			fetch(`/estimators/area-rent?zip=${zip}`).then((r) => {
				if (r.ok) return r.json();
				if (r.status === 404) return null;
				throw new Error('area rent');
			})
		);
	const found = cache.get(zip);
	found.catch(() => cache.delete(zip));
	return found;
}
