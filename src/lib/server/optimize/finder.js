import { placeKey, splitPlace } from '#lib/doors/places.js';

function middleOf(zips, field) {
	const sorted = [...zips].sort((a, b) => a[field] - b[field]);
	const half = sorted.reduce((sum, zip) => sum + zip.listings, 0) / 2;
	let seen = 0;
	for (const zip of sorted) {
		seen += zip.listings;
		if (seen >= half) return zip[field];
	}
	return null;
}

const numberOr = (value) => (typeof value === 'number' && Number.isFinite(value) ? value : null);

function metroOf(market) {
	if (!market) return null;
	const m = market.metrics;
	return {
		name: market.name,
		priceChange: numberOr(m.price_growth_1y),
		monthsOfSupply: numberOr(m.months_of_supply),
		priceCuts: numberOr(m.price_reduced_share),
		population: numberOr(m.population_growth_1y),
		jobs: numberOr(m.job_growth_1y),
		tenYears: numberOr(m.price_growth_10y)
	};
}

function furnishedOf(area, rentData) {
	if (!area) return null;
	return {
		name: area.n,
		shortDemand: area.sd,
		mediumDemand: area.md,
		hospitalBeds: area.beds,
		college: area.col ?? '',
		hotelJobs: area.ph,
		typicalHotelJobs: rentData.hotel_jobs_median,
		rows: area.r,
		sources: rentData.sources
	};
}

export function areaFinder(markets, zipData, rentData) {
	const metros = new Map(markets.map((market) => [market.cbsa, market]));
	const cbsaByTown = new Map();
	for (const [cbsa, area] of Object.entries(rentData.areas))
		for (const state of area.st)
			for (const name of area.names) {
				const key = `${placeKey(name)}|${state}`;
				if (!cbsaByTown.has(key)) cbsaByTown.set(key, cbsa);
			}

	const homesByTown = new Map();
	for (const [perSqft, sqft, listings, , place] of Object.values(zipData.zips)) {
		const { rest, state } = splitPlace(place.replace(/[a-z]{2}$/, (code) => code.toUpperCase()));
		if (!state || !sqft) continue;
		const key = `${placeKey(rest.join(' '))}|${state}`;
		if (!homesByTown.has(key)) homesByTown.set(key, []);
		homesByTown.get(key).push({ perSqft, sqft, listings });
	}

	return function areaFor(city) {
		const { rest, state } = splitPlace(city);
		if (!state || !rest.length) return null;
		const key = `${placeKey(rest.join(' '))}|${state}`;
		const cbsa = cbsaByTown.get(key);
		const zips = homesByTown.get(key);
		if (!cbsa && !zips) return null;
		return {
			metro: cbsa ? metroOf(metros.get(cbsa)) : null,
			furnished: cbsa ? furnishedOf(rentData.areas[cbsa], rentData) : null,
			homes: zips
				? { perSqft: middleOf(zips, 'perSqft'), sqft: middleOf(zips, 'sqft'), as_of: zipData.as_of }
				: null
		};
	};
}
