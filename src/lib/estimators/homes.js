import { addressKey } from '#lib/calculators/addressKey.js';
import { KINDS } from './estimate.js';

const STORE = 'rt_estimates';

export function listHomes() {
	try {
		const homes = JSON.parse(localStorage.getItem(STORE) ?? '[]');
		return Array.isArray(homes) ? homes.filter((home) => home?.id && home.estimates) : [];
	} catch {
		return [];
	}
}

export function storeHomes(homes) {
	try {
		localStorage.setItem(STORE, JSON.stringify(homes));
		return true;
	} catch {
		return false;
	}
}

export function withEstimate(homes, { homeId = '', facts, type, estimate, id, at }) {
	const key = addressKey(facts.address);
	const existing =
		homes.find((home) => home.id === homeId) ??
		(key ? homes.find((home) => addressKey(home.address) === key) : undefined);
	const saved = {
		...existing,
		...facts,
		id: existing?.id ?? id,
		estimates: { ...existing?.estimates, [type]: { ...estimate, at } }
	};
	return [saved, ...homes.filter((home) => home.id !== saved.id)];
}

export const withoutHome = (homes, id) => homes.filter((home) => home.id !== id);

const kindName = (id) => {
	const kind = KINDS.find((choice) => choice.id === id);
	return kind?.name ?? (kind?.label ?? 'Home').toLowerCase();
};

export const homeName = (home) =>
	home.address ? home.address.split(',')[0].trim() : `${home.beds}-bedroom ${kindName(home.kind)}`;

export function homeFacts(home) {
	return [
		home.address ? `${home.beds} bd` : '',
		home.baths ? `${home.baths} ba` : '',
		`${home.sqft.toLocaleString('en-US')} sq ft`,
		home.city?.split(',')[0]
	]
		.filter(Boolean)
		.join(' · ');
}
