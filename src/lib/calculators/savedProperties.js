import { devUnlocked } from './devAccess.js';
import { BETA } from '#lib/beta.js';

const STORE = 'rt_analyze_properties';

export const PROPERTY_FIELDS = [
	'address',
	'rentSource',
	'price',
	'rent',
	'down',
	'rate',
	'term',
	'tax',
	'ins',
	'details'
];

export const toSavedProperty = (property) =>
	Object.fromEntries(
		PROPERTY_FIELDS.map((key) => [key, property?.[key] ?? (key === 'details' ? null : '')])
	);

export const addressKey = (address) =>
	String(address ?? '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();

export function listSaved() {
	try {
		const list = JSON.parse(localStorage.getItem(STORE) ?? '[]');
		return Array.isArray(list) ? list : [];
	} catch {
		return [];
	}
}

export function saveProperty(property) {
	const key = addressKey(property.address);
	if (!key) return listSaved();
	const saved = { ...toSavedProperty(property), savedAt: new Date().toISOString() };
	const list = [saved, ...listSaved().filter((p) => addressKey(p.address) !== key)];
	try {
		localStorage.setItem(STORE, JSON.stringify(list));
	} catch {
		return list;
	}
	return list;
}

// "Try a sample deal" on /analyze fills the property form with these: the same numbers the
// form's boxes suggest, so the sample and the suggestions never disagree. No street
// number, so it can't be mistaken for a real listing; the ZIP lets HUD rent and
// contractor pay look it up.
export const SAMPLE_DEAL = {
	address: 'Sample house, Cleveland, OH 44102',
	price: '180000',
	rent: '1600',
	down: '25',
	rate: '7',
	term: '30',
	tax: '250',
	ins: '120',
	rentSource: 'mine',
	details: { bedrooms: 3, bathrooms: 1, squareFeet: 1200, propertyType: 'Single Family' }
};

export const isSample = (property) => property?.address === SAMPLE_DEAL.address;

export const PLUS_PREVIEW_PARAM = 'plus';
export const ACCOUNT_PREVIEW_PARAM = 'account';
export const SIGN_UP_HREF = '/auth?next=%2Fanalyze';

/**
 * Running calculators is free for everyone. Saving (properties, past results, side by side)
 * takes a free account. On the local dev site everyone counts as signed in; add ?locked=1 to
 * see the signed-out page, or ?account=1 on the live site to preview the signed-in one.
 */
export function canSave(signedIn) {
	if (signedIn || devUnlocked()) return true;
	try {
		return new URLSearchParams(location.search).get(ACCOUNT_PREVIEW_PARAM) === '1';
	} catch {
		return false;
	}
}

export function isPlusMember(status) {
	if (BETA) return true;
	if (['plus', 'pro', 'elite'].includes(status) || devUnlocked()) return true;
	try {
		return new URLSearchParams(location.search).get(PLUS_PREVIEW_PARAM) === '1';
	} catch {
		return false;
	}
}

export const savedLabel = (p) =>
	p.price ? `${p.address} · $${Number(p.price).toLocaleString('en-US')}` : String(p.address ?? '');

export function removeSaved(address) {
	const key = addressKey(address);
	const list = listSaved().filter((p) => addressKey(p.address) !== key);
	try {
		localStorage.setItem(STORE, JSON.stringify(list));
	} catch {
		return list;
	}
	return list;
}

/** "Phoenix, AZ" from "123 Main St, Phoenix, AZ 85001": the town and state, never the street. */
export function cityOf(address) {
	const parts = String(address ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
	if (parts.length < 3) return '';
	const state = parts[2].split(/\s+/)[0];
	return state ? `${parts[1]}, ${state}` : parts[1];
}

/** The city of the saved property these calculator numbers came from, if one matches. */
export function cityForValues(values) {
	const match = listSaved().find(
		(p) => p.price && p.price === values?.price && (!p.rent || p.rent === values?.rent)
	);
	return match ? cityOf(match.address) : '';
}
