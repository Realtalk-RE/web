import { STATES } from '#lib/learn/markets/quiz.js';
import { placeFor, places } from '#lib/places/places.js';
import { mentionsWholeWord, placeLabelled, placesIn } from '#lib/places/resolve.js';

export const NEAR_MILES = 100;
const EARTH_RADIUS_MILES = 3959;
const MAX_SUGGESTIONS = 5;
const CITY_LIMIT = 40;

const radians = (degrees) => (degrees * Math.PI) / 180;
const tidy = (text) =>
	String(text ?? '')
		.replace(/\s+/g, ' ')
		.trim();
const nameOf = (label) => label.split(',')[0].trim().toLowerCase();
const stateOf = (label) => label.split(',')[1]?.trim().toUpperCase() ?? '';

const CODES = new Map(Object.entries(STATES).map(([code, name]) => [name.toLowerCase(), code]));

export const cityOf = (place) => ({
	label: place.place,
	center: place.center,
	timeZone: place.timeZone
});

function withStateCode(text) {
	const [name, state] = text.split(',').map((part) => part.trim());
	if (!state) return text;
	const code = CODES.get(state.toLowerCase()) ?? (/^[a-z]{2}$/i.test(state) ? state : '');
	return code ? `${name}, ${code.toUpperCase()}` : text;
}

function inMetro(label) {
	const name = label.split(',')[0].trim().toLowerCase();
	const metro = placesIn(label).find(
		(place) =>
			place.state === stateOf(label) &&
			place.mentions.some((mention) => mention.toLowerCase() === name)
	);
	return metro ? { ...cityOf(metro), label } : null;
}

export function resolveCity(text) {
	const label = withStateCode(tidy(text)).slice(0, CITY_LIMIT);
	if (!label) return null;
	const exact = placeLabelled(label);
	if (exact) return cityOf(exact);
	const free = { label, center: null, timeZone: '' };
	if (stateOf(label)) return inMetro(label) ?? free;
	const named = places.find((place) => nameOf(place.place) === label.toLowerCase());
	const found =
		named ?? placeFor(label) ?? places.find((place) => mentionsWholeWord(label, [place.name]));
	return found ? cityOf(found) : free;
}

export function suggestCities(query, limit = MAX_SUGGESTIONS) {
	const words = tidy(query).toLowerCase();
	if (words.length < 2) return [];
	const starts = places.filter((place) => place.place.toLowerCase().startsWith(words));
	const inside = places.filter(
		(place) =>
			!starts.includes(place) &&
			(place.place.toLowerCase().includes(` ${words}`) ||
				place.mentions.some((name) => name.toLowerCase().startsWith(words)))
	);
	return [...starts, ...inside].slice(0, limit).map(cityOf);
}

export function milesBetween(a, b) {
	const lat = radians(b.lat - a.lat);
	const lon = radians(b.lon - a.lon);
	const h =
		Math.sin(lat / 2) ** 2 +
		Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(lon / 2) ** 2;
	return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
}

export function milesFrom(city, other) {
	if (!city || !other) return null;
	if (city.center && other.center) return milesBetween(city.center, other.center);
	if (nameOf(city.label) !== nameOf(other.label)) return null;
	const states = [stateOf(city.label), stateOf(other.label)].filter(Boolean);
	return new Set(states).size > 1 ? null : 0;
}

export function cityAt(center) {
	const nearest = places
		.map((place) => ({ place, miles: milesBetween(center, place.center) }))
		.sort((a, b) => a.miles - b.miles)[0];
	return nearest.miles <= NEAR_MILES ? { ...cityOf(nearest.place), center } : null;
}

export function splitByDistance(items, city) {
	const placed = items
		.map((item) => ({ ...item, miles: milesFrom(city, item.city) }))
		.filter((item) => item.miles !== null)
		.sort((a, b) => a.miles - b.miles);
	return {
		near: placed.filter((item) => item.miles <= NEAR_MILES),
		far: placed.filter((item) => item.miles > NEAR_MILES)
	};
}
