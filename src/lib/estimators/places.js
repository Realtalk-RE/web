import { zipFrom } from '#lib/calculators/hudRent.js';

async function get(path) {
	const res = await fetch(path);
	if (res.status === 404) return null;
	if (!res.ok) throw new Error('unavailable');
	return res.json();
}

const areas = new Map();

export function fetchArea(place) {
	if (!areas.has(place)) {
		const found = get(`/estimators/area?place=${encodeURIComponent(place)}`).then(
			(body) => body?.area ?? null
		);
		areas.set(place, found);
		found.catch(() => areas.delete(place));
	}
	return areas.get(place);
}

export async function fetchCities(text) {
	const body = await get(`/estimators/cities?q=${encodeURIComponent(text)}`).catch(() => null);
	return body?.cities ?? [];
}

const CITY_AND_STATE = /([^,]+),\s*([A-Za-z]{2})\s*(?:\d{5}(?:-\d{4})?)?\s*(?:,\s*(?:USA|US))?\s*$/;

export function placeIn(address) {
	const zip = zipFrom(address);
	if (zip) return zip;
	const found = String(address ?? '').match(CITY_AND_STATE);
	return found ? `${found[1].trim()}, ${found[2].toUpperCase()}` : '';
}
