import { placeFor } from '#lib/places/places.js';

const toNumber = (value) => {
	const number = Number(value);
	return Number.isFinite(number) ? number : 0;
};

export function worldHomesOf(properties, spots) {
	return properties.flatMap((property) => {
		const spot = spots.get(property.id);
		if (!spot) return [];
		return [
			{
				id: property.id,
				title: property.name,
				propertyType: property.type,
				price: toNumber(property.current_value) || toNumber(property.purchase_price),
				rent: toNumber(property.monthly_rent),
				units: Math.max(1, toNumber(property.units)),
				market: property.market,
				lat: spot.lat,
				lon: spot.lon
			}
		];
	});
}

export function districtsOf(properties) {
	const counts = new Map();
	for (const property of properties) {
		const code = String(property.market ?? '').toUpperCase();
		if (code) counts.set(code, (counts.get(code) ?? 0) + 1);
	}
	return [...counts]
		.map(([code, count]) => ({ code, count, name: placeFor(code)?.short ?? code }))
		.sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
}

export function centerOf(homes, fallback) {
	if (!homes.length) return fallback ?? null;
	const sum = homes.reduce((acc, h) => ({ lat: acc.lat + h.lat, lon: acc.lon + h.lon }), {
		lat: 0,
		lon: 0
	});
	return { lat: sum.lat / homes.length, lon: sum.lon / homes.length };
}
