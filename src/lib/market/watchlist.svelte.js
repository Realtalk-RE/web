import { readMemberCities } from '#lib/member.js';
import { marketForCityId } from './findMarket.js';
import { allMarkets, markets } from './markets.js';

const STORAGE_KEY = 'rt-watched-markets';
const STARTER_CODES = markets.map((m) => m.code);

let codes = $state(STARTER_CODES);
let chosen = false;

const marketOf = (code) => allMarkets.find((m) => m.code === code);

function readWatched() {
	try {
		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
		return Array.isArray(stored) ? stored.filter(marketOf) : null;
	} catch {
		return null;
	}
}

function save(next) {
	codes = next;
	chosen = true;
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
	} catch {
		return;
	}
}

export function loadWatchlist() {
	const stored = readWatched();
	chosen = stored !== null;
	if (chosen) {
		codes = stored;
		return;
	}
	const picks = readMemberCities()
		.map((id) => marketForCityId(id)?.code)
		.filter(Boolean);
	codes = picks.length ? [...new Set(picks)] : STARTER_CODES;
}

export function suggestMarket(code) {
	if (!chosen && !codes.includes(code)) codes = [code, ...codes];
}

export function watchMarket(code) {
	if (!codes.includes(code)) save([code, ...codes]);
}

export function unwatchMarket(code) {
	save(codes.filter((c) => c !== code));
}

export const watchedMarkets = () => codes.map(marketOf);
