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
	'image',
	'details',
	'bid'
];

export const toSavedProperty = (property) =>
	Object.fromEntries(
		PROPERTY_FIELDS.map((key) => [
			key,
			property?.[key] ?? (key === 'details' || key === 'bid' ? null : '')
		])
	);

export const addressKey = (address) =>
	String(address ?? '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();

const REPEATED_PLACE =
	/^(.+?),\s*([^,]+),\s*([a-z]{2})(?:,?\s+(\d{5})(?:-\d{4})?)?,\s*(\2),\s*(\3(?:\s+\d{5}(?:-\d{4})?)?)$/i;

export function tidyAddress(address) {
	const match = REPEATED_PLACE.exec(String(address ?? '').trim());
	if (!match) return String(address ?? '').trim();
	const [, street, , , firstZip, city, region] = match;
	const lastZip = region.match(/\d{5}/)?.[0];
	if (firstZip && lastZip && firstZip !== lastZip) return String(address).trim();
	return `${street}, ${city}, ${region}${lastZip || !firstZip ? '' : ` ${firstZip}`}`;
}

export function renameSaved(from, to) {
	const key = addressKey(from);
	const list = listSaved().map((p) =>
		addressKey(p.address) === key ? { ...p, address: to, image: p.image || undefined } : p
	);
	try {
		localStorage.setItem(STORE, JSON.stringify(list));
	} catch {
		return list;
	}
	return list;
}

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

export function setSavedImage(address, image) {
	const key = addressKey(address);
	const list = listSaved().map((p) => (addressKey(p.address) === key ? { ...p, image } : p));
	try {
		localStorage.setItem(STORE, JSON.stringify(list));
	} catch {
		return list;
	}
	return list;
}

const ANALYSIS_FIELDS = ['price', 'rent', 'down', 'rate', 'term', 'tax', 'ins'];

export function setSavedNumbers(address, values) {
	const key = addressKey(address);
	const numbers = Object.fromEntries(
		ANALYSIS_FIELDS.filter((field) => values[field]).map((field) => [field, values[field]])
	);
	const list = listSaved().map((p) => (addressKey(p.address) === key ? { ...p, ...numbers } : p));
	try {
		localStorage.setItem(STORE, JSON.stringify(list));
	} catch {
		return list;
	}
	return list;
}

export function setSavedBid(address, bid) {
	const key = addressKey(address);
	const list = listSaved().map((p) => (addressKey(p.address) === key ? { ...p, bid } : p));
	try {
		localStorage.setItem(STORE, JSON.stringify(list));
	} catch {
		return list;
	}
	return list;
}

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

export function cityOf(address) {
	const parts = String(address ?? '')
		.split(',')
		.map((s) => s.trim())
		.filter(Boolean);
	if (parts.length < 3) return '';
	const state = parts[2].split(/\s+/)[0];
	return state ? `${parts[1]}, ${state}` : parts[1];
}

export function cityForValues(values) {
	const match = listSaved().find(
		(p) => p.price && p.price === values?.price && (!p.rent || p.rent === values?.rent)
	);
	return match ? cityOf(match.address) : '';
}
