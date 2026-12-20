import { ADDED_SPACE_SHARE } from './addedSpace.js';

const roundTo = (n, step) => Math.round(n / step) * step;
const median = (list) => {
	const sorted = [...list].sort((a, b) => a - b);
	const mid = Math.floor(sorted.length / 2);
	return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

export function livingSqft(values = {}) {
	const sqft = Number(values.sqft) || 0;
	const added = Number(values.addSqft) || 0;
	return sqft > 0 ? sqft + Math.max(0, added) * ADDED_SPACE_SHARE.mid : 0;
}

export function zipEstimate(price, values = {}) {
	const sqft = livingSqft(values);
	if (!price?.perSqft || !sqft) return null;
	const value = price.perSqft * sqft;
	return {
		value: roundTo(value, 1000),
		low: roundTo(value * 0.9, 1000),
		high: roundTo(value * 1.1, 1000),
		perSqft: price.perSqft
	};
}

export const usableComps = (comps = []) =>
	comps
		.map((c) => ({ price: Number(c.price) || 0, sqft: Number(c.sqft) || 0 }))
		.filter((c) => c.price > 0 && c.sqft > 0);

export function compsEstimate(comps, values = {}) {
	const sqft = livingSqft(values);
	const used = usableComps(comps);
	if (!sqft || !used.length) return null;
	const rates = used.map((c) => c.price / c.sqft);
	return {
		count: used.length,
		perSqft: Math.round(median(rates)),
		value: roundTo(median(rates) * sqft, 1000),
		low: roundTo(Math.min(...rates) * sqft, 1000),
		high: roundTo(Math.max(...rates) * sqft, 1000)
	};
}

export function zillowEstimate(price, values = {}) {
	const zillow = price?.zillow;
	if (!zillow) return null;
	const beds = Math.round(Number(values.beds) || 0);
	const at = Math.min(5, Math.max(1, beds)) - 1;
	const byBeds = beds > 0 ? (zillow.byBeds?.[at] ?? null) : null;
	if (!zillow.top && !byBeds) return null;
	return {
		top: zillow.top ? roundTo(zillow.top, 1000) : null,
		beds: beds > 0 ? Math.min(5, beds) : 0,
		bedsPlus: beds >= 5,
		byBeds: byBeds ? roundTo(byBeds, 1000) : null,
		as_of: zillow.as_of
	};
}
