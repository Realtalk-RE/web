import { getToken } from 'svelte-clerk';
import { featureOn } from '#lib/features.js';
import { errorMessage } from './errors.js';

export class PortfolioError extends Error {
	constructor(message, status) {
		super(message);
		this.status = status;
	}
}

async function request(action, method, path, body) {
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

export const toWholeDollars = (value) => {
	const n = Number(String(value).replace(/[^0-9.]/g, ''));
	return Number.isFinite(n) ? Math.round(n) : 0;
};

const BODY_FIELDS = Object.keys(emptyDraft());

function toBody(draft) {
	return Object.fromEntries(
		BODY_FIELDS.map((field) => [
			field,
			NUMBER_FIELDS.includes(field) ? toWholeDollars(draft[field]) : (draft[field] ?? '')
		])
	);
}

export function toDraft(property) {
	const draft = emptyDraft();
	for (const key of Object.keys(draft)) {
		const value = property[key];
		draft[key] = NUMBER_FIELDS.includes(key) ? (value ? String(value) : '') : (value ?? '');
	}
	return draft;
}

export async function listPortfolio(action = 'list') {
	const body = await request(action, 'GET', '/portfolio');
	if (!Array.isArray(body?.properties)) throw new PortfolioError(errorMessage(action, 200), 200);
	return body;
}

const withDetails = (body, details) =>
	details && featureOn('doorDetails') ? { ...body, details } : body;

export async function addProperty(draft, details = null) {
	const body = await request('save', 'POST', '/portfolio', withDetails(toBody(draft), details));
	return body?.property ?? null;
}

export async function editProperty(id, draft, details = null) {
	await request(
		'save',
		'PUT',
		`/portfolio/${encodeURIComponent(id)}`,
		withDetails(toBody(draft), details)
	);
}

export async function removeProperty(id) {
	await request('delete', 'DELETE', `/portfolio/${encodeURIComponent(id)}`);
}

export async function setDoorPublic(id, isPublic) {
	await request('save', 'PUT', `/portfolio/${encodeURIComponent(id)}/public`, { public: isPublic });
}

export const getPublicDoor = (id) => request('property', 'GET', `/doors/${encodeURIComponent(id)}`);

export async function listPublicDoors(handle) {
	const body = await request('list', 'GET', `/profiles/${encodeURIComponent(handle)}/doors`);
	return Array.isArray(body?.doors) ? body.doors : [];
}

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

export async function setTownShare(visibility) {
	await request('save', 'PUT', '/portfolio/town', { visibility });
}

export async function getPublicTown(handle) {
	try {
		return await request('list', 'GET', `/profiles/${encodeURIComponent(handle)}/town`);
	} catch (error) {
		if (error instanceof PortfolioError && error.status === 404) return null;
		throw error;
	}
}
