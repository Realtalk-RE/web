import { getToken } from 'svelte-clerk';

export class DealsError extends Error {
	constructor(message, status) {
		super(message);
		this.status = status;
	}
}

export async function request(method, path, body) {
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
		throw new DealsError('Could not reach the server.', 0);
	}
	return res;
}

const keyPath = (key) => `/deals/${encodeURIComponent(key)}`;

export async function fetchDeals() {
	const res = await request('GET', '/deals');
	if (!res.ok) throw new DealsError('Could not load your deals.', res.status);
	const body = await res.json().catch(() => null);
	if (!Array.isArray(body?.deals)) throw new DealsError('Could not load your deals.', res.status);
	return body.deals;
}

export async function putDeal(doc) {
	const body = { ...doc };
	delete body.key;
	delete body.created_at;
	const res = await request('PUT', keyPath(doc.key), body);
	if (res.status === 409) {
		const stale = await res.json().catch(() => null);
		return { stale: stale?.deal ?? null };
	}
	if (!res.ok) throw new DealsError('Could not save the deal.', res.status);
	return { saved: true };
}

export async function deleteRemoteDeal(key) {
	const res = await request('DELETE', keyPath(key));
	if (!res.ok && res.status !== 404) throw new DealsError('Could not remove the deal.', res.status);
}
