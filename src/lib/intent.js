import { marketFor } from '#lib/market/markets.js';

const STORAGE_KEY = 'rt-intent';
const GOALS = new Set(['cashflow', 'appreciation', 'fixrefi']);

export function saveIntent({ goal, market, city, beds }) {
	if (!GOALS.has(goal)) return;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify({ goal, market, city, beds }));
	} catch {
		return;
	}
}

export function readIntent() {
	try {
		const intent = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
		if (!intent || !GOALS.has(intent.goal) || typeof intent.city !== 'string') return null;
		return intent;
	} catch {
		return null;
	}
}

export function pitchFor(intent, fallback, place = null) {
	if (!intent && place?.city) return `Find the rental in ${place.city} that pays you every month`;
	if (!intent) return fallback;
	const { goal, city, beds } = intent;
	const home = Number(beds) > 0 ? `${beds}-bed` : 'home';
	if (goal === 'cashflow') return `Find the ${home} in ${city} that pays you every month`;
	if (goal === 'appreciation') return `Know what every ${home} in ${city} costs you to hold`;
	return `Run every fixer in ${city} before you make an offer`;
}

export function inferHomeMarket() {
	return marketFor(readIntent()?.market);
}
