import { getToken } from 'svelte-clerk';
import { errorMessage } from './errors.js';

export class PortfolioError extends Error {
	/**
	 * @param {string} message
	 * @param {number} status
	 */
	constructor(message, status) {
		super(message);
		this.status = status;
	}
}

/**
 * @param {'list' | 'property' | 'save' | 'delete'} action
 * @param {string} method
 * @param {string} path
 * @param {any} [body]
 */
async function request(action, method, path, body) {
	/** @type {Record<string, string>} */
	const headers = {};
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	const token = await getToken().catch(() => null);
	if (token) headers.Authorization = `Bearer ${token}`;
	let res;
	try {
		res = await fetch(`/api/v1${path}`, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch {
		throw new PortfolioError(errorMessage(action, 0), 0);
	}
	if (res.status === 204) return null;
	const data = await res.json().catch(() => null);
	if (!res.ok || !data) {
		throw new PortfolioError(errorMessage(action, res.status, data?.error), res.status);
	}
	return data;
}

export const emptyDraft = () => ({
	name: '',
	address: '',
	city: '',
	market: '',
	type: 'single-family',
	units: '1',
	purchase_price: '',
	current_value: '',
	loan_balance: '',
	monthly_rent: '',
	monthly_mortgage: '',
	monthly_expenses: '',
	purchased_on: ''
});

const NUMBER_FIELDS = [
	'units',
	'purchase_price',
	'current_value',
	'loan_balance',
	'monthly_rent',
	'monthly_mortgage',
	'monthly_expenses'
];

/** @param {string} value */
export const toWholeDollars = (value) => {
	const n = Number(String(value).replace(/[^0-9.]/g, ''));
	return Number.isFinite(n) ? Math.round(n) : 0;
};

/** @param {Record<string, string>} draft */
function toBody(draft) {
	/** @type {Record<string, string | number>} */
	const body = { ...draft };
	for (const field of NUMBER_FIELDS) body[field] = toWholeDollars(draft[field]);
	return body;
}

/** @param {any} property */
export function toDraft(property) {
	const draft = emptyDraft();
	for (const key of Object.keys(draft)) {
		const value = property[key];
		/** @type {any} */ (draft)[key] = NUMBER_FIELDS.includes(key)
			? value
				? String(value)
				: ''
			: (value ?? '');
	}
	return draft;
}

/** @param {'list' | 'property'} [action] */
export async function listPortfolio(action = 'list') {
	const body = await request(action, 'GET', '/portfolio');
	if (!Array.isArray(body?.properties)) throw new PortfolioError(errorMessage(action, 200), 200);
	return body;
}

/** @param {Record<string, string>} draft */
export async function addProperty(draft) {
	await request('save', 'POST', '/portfolio', toBody(draft));
}

/**
 * @param {string} id
 * @param {Record<string, string>} draft
 */
export async function editProperty(id, draft) {
	await request('save', 'PUT', `/portfolio/${encodeURIComponent(id)}`, toBody(draft));
}

/** @param {string} id */
export async function removeProperty(id) {
	await request('delete', 'DELETE', `/portfolio/${encodeURIComponent(id)}`);
}

/**
 * @param {string} id
 * @param {boolean} isPublic
 */
export async function setDoorPublic(id, isPublic) {
	await request('save', 'PUT', `/portfolio/${encodeURIComponent(id)}/public`, { public: isPublic });
}

/** @param {string} id */
export const getPublicDoor = (id) => request('property', 'GET', `/doors/${encodeURIComponent(id)}`);

/** @param {string} handle */
export async function listPublicDoors(handle) {
	const body = await request('list', 'GET', `/profiles/${encodeURIComponent(handle)}/doors`);
	return Array.isArray(body?.doors) ? body.doors : [];
}

/**
 * @param {string} id
 * @param {{ lat: number, lon: number } | null} spot
 */
export async function setPropertyLocation(id, spot) {
	await request('save', 'PUT', `/portfolio/${encodeURIComponent(id)}/location`, {
		latitude: spot ? spot.lat : null,
		longitude: spot ? spot.lon : null
	});
}

export async function getTownShare() {
	const body = await request('list', 'GET', '/portfolio/town');
	return body?.visibility ?? null;
}

/** @param {'area' | 'exact' | null} visibility */
export async function setTownShare(visibility) {
	await request('save', 'PUT', '/portfolio/town', { visibility });
}

/** @param {string} handle */
export async function getPublicTown(handle) {
	try {
		return await request('list', 'GET', `/profiles/${encodeURIComponent(handle)}/town`);
	} catch (error) {
		if (error instanceof PortfolioError && error.status === 404) return null;
		throw error;
	}
}
