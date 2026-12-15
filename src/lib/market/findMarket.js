import { allMarkets } from './markets.js';

export const MIN_QUERY_CHARS = 2;

const norm = (text) => text.trim().toLowerCase();
const names = (market) => [market.name, ...(market.mentions ?? [])].map(norm);

export function findMarket(text) {
	const query = norm(text);
	if (query.length < MIN_QUERY_CHARS) return null;
	return (
		allMarkets.find((m) => m.code.toLowerCase() === query || names(m).includes(query)) ??
		allMarkets.find((m) => names(m).some((name) => name.startsWith(query))) ??
		null
	);
}

export function marketForCityId(id) {
	const [, city, state] = id.match(/^(.+)-([a-z]{2})$/) ?? [];
	if (!city) return null;
	const name = city.replaceAll('-', ' ');
	return (
		allMarkets.find(
			(m) => m.place?.endsWith(`, ${state.toUpperCase()}`) && names(m).includes(name)
		) ?? null
	);
}

export function nearestCity({ lat, lon }) {
	const shrink = Math.cos((lat * Math.PI) / 180);
	const distance = ({ center }) => Math.hypot(center.lat - lat, (center.lon - lon) * shrink);
	return allMarkets
		.filter((m) => m.center)
		.reduce((best, m) => (!best || distance(m) < distance(best) ? m : best), null);
}

export function cityForTimeZone(timeZone) {
	const city = timeZone.split('/').at(-1).replaceAll('_', ' ');
	const named = findMarket(city);
	if (named?.timeZone === timeZone) return named;
	return allMarkets.find((m) => m.timeZone === timeZone) ?? null;
}
