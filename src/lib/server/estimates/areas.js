import safmr from '#lib/server/hud/safmr.json';
import labor from '#lib/server/bls/labor.json';
import hoodData from '#lib/server/research/hoods.json';
import marketData from '#lib/server/research/markets.json';
import trendData from '#lib/server/research/trends.json';
import zipData from '#lib/server/research/zip-prices.json';
import { laborIndex } from '#lib/calculators/laborCost.js';
import { taxRateFor } from '#lib/calculators/costs.js';
import { STATES } from '#lib/learn/markets/quiz.js';

const MOST_CITIES = 6;
const SHORTEST_SEARCH = 2;
const TREND_MONTHS = 24;
const BEDROOM_CHOICES = 5;
const HUD_SIZES = 5;

const STATE_CODES = new Map(
	Object.entries(STATES).map(([code, name]) => [name.toLowerCase(), code.toLowerCase()])
);

const marketsById = new Map(marketData.markets.map((market) => [market.id, market]));
const marketByZip = new Map(
	Object.entries(hoodData.hoods).flatMap(([id, hoods]) => hoods.map((hood) => [hood.id, id]))
);

const cities = new Map();
for (const [zip, [, , listings, , name]] of Object.entries(zipData.zips)) {
	if (!name) continue;
	const city = cities.get(name) ?? { name, zips: [], listings: 0 };
	city.zips.push(zip);
	city.listings += listings;
	cities.set(name, city);
}
const biggestFirst = [...cities.values()].sort((a, b) => b.listings - a.listings);

const tidy = (text) =>
	String(text ?? '')
		.toLowerCase()
		.replace(/[.’']/g, '')
		.replace(/\s+/g, ' ')
		.trim();

export function cityKey(text) {
	const [name = '', state = ''] = tidy(text)
		.split(',')
		.map((part) => part.trim());
	return state ? `${name}, ${STATE_CODES.get(state) ?? state}` : name;
}

export function cityLabel(key) {
	const [name, state] = key.split(', ');
	const words = name.replace(/(^|[\s-])\p{L}/gu, (start) => start.toUpperCase());
	return `${words}, ${(state ?? '').toUpperCase()}`;
}

export function searchCities(text) {
	const key = cityKey(text);
	if (key.length < SHORTEST_SEARCH) return [];
	return biggestFirst
		.filter((city) => city.name.startsWith(key))
		.slice(0, MOST_CITIES)
		.map((city) => cityLabel(city.name));
}

function median(numbers) {
	const sorted = numbers.filter((n) => n > 0).sort((a, b) => a - b);
	if (!sorted.length) return 0;
	const middle = Math.floor(sorted.length / 2);
	return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

function mostCommon(ids) {
	const counts = new Map();
	for (const id of ids.filter(Boolean)) counts.set(id, (counts.get(id) ?? 0) + 1);
	return [...counts].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}

function twoYearChange(line) {
	const values = line?.values ?? [];
	const now = values.at(-1);
	const before = values.at(-1 - TREND_MONTHS);
	return now > 0 && before > 0 ? now / before - 1 : null;
}

function laborFor(zips) {
	for (const zip of zips) {
		const code = safmr.codes[safmr.zips[zip]?.[0]] ?? '';
		const area = code.startsWith('M')
			? labor.metros[code.slice(1)]
			: code.startsWith('C')
				? labor.states[code.slice(1, 3)]
				: null;
		if (!area) continue;
		const [name, ...wages] = area;
		return { name, index: laborIndex(labor.trades, wages, labor.national), year: labor.year };
	}
	return null;
}

function describe(label, state, zips) {
	const prices = zips.map((zip) => zipData.zips[zip]).filter(Boolean);
	const homes = zips.map((zip) => zipData.zillow.zips[zip]).filter(Boolean);
	const rents = zips.map((zip) => safmr.zips[zip]?.slice(1)).filter(Boolean);
	const market = marketsById.get(mostCommon(zips.map((zip) => marketByZip.get(zip))));
	const lines = market ? trendData.markets[market.id] : null;
	return {
		label,
		state,
		zips: zips.length,
		market: market ? `${market.name}, ${market.state}` : '',
		perSqft: Math.round(median(prices.map(([perSqft]) => perSqft))),
		listings: prices.reduce((sum, [, , listings]) => sum + listings, 0),
		pricesAsOf: zipData.as_of,
		valueByBeds: Array.from({ length: BEDROOM_CHOICES }, (_, i) =>
			Math.round(median(homes.map((home) => home[i + 1])))
		),
		valuesAsOf: zipData.zillow.as_of,
		rents: rents.length
			? Array.from({ length: HUD_SIZES }, (_, i) =>
					Math.round(median(rents.map((sizes) => sizes[i])))
				)
			: [],
		rentYear: safmr.year,
		taxRate: market?.metrics.property_tax_rate ?? taxRateFor(state),
		taxFrom: market?.metrics.property_tax_rate ? 'metro' : 'state',
		labor: laborFor(zips),
		change: { rent: twoYearChange(lines?.rent), value: twoYearChange(lines?.price) }
	};
}

export function areaForZip(zip) {
	const name = zipData.zips[zip]?.[4];
	if (!name && !safmr.zips[zip] && !zipData.zillow.zips[zip]) return null;
	const state = name ? name.split(', ')[1].toUpperCase() : '';
	return describe(name ? `${cityLabel(name)} ${zip}` : zip, state, [zip]);
}

export function areaForCity(text) {
	const key = cityKey(text);
	const city = cities.get(key);
	return city ? describe(cityLabel(key), key.split(', ')[1].toUpperCase(), city.zips) : null;
}
