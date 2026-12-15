import { coveredPlaces } from './places.js';

export function neighbouringMarkets(place, count = coveredPlaces.length) {
	if (!place?.center) return [];
	const shrink = Math.cos((place.center.lat * Math.PI) / 180);
	const distance = ({ center }) =>
		Math.hypot(center.lat - place.center.lat, (center.lon - place.center.lon) * shrink);
	return coveredPlaces
		.filter((other) => other.code !== place.code && other.center)
		.sort((a, b) => distance(a) - distance(b))
		.slice(0, count);
}
