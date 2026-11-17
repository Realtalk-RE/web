import { getToken } from 'svelte-clerk';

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
 * @param {string} method
 * @param {string} path
 * @param {any} [body]
 */
async function request(method, path, body) {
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
		throw new PortfolioError('Can’t reach RealTalk right now. Check your connection.', 0);
	}
	if (res.status === 204) return null;
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new PortfolioError(data?.error ?? 'Something went wrong.', res.status);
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

export async function listPortfolio() {
	return request('GET', '/portfolio');
}

/** @param {Record<string, string>} draft */
export async function addProperty(draft) {
	return (await request('POST', '/portfolio', toBody(draft))).property;
}

/**
 * @param {string} id
 * @param {Record<string, string>} draft
 */
export async function editProperty(id, draft) {
	return (await request('PUT', `/portfolio/${encodeURIComponent(id)}`, toBody(draft))).property;
}

/** @param {string} id */
export async function removeProperty(id) {
	await request('DELETE', `/portfolio/${encodeURIComponent(id)}`);
}
