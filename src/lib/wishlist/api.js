import { getToken } from 'svelte-clerk';
import { errorMessage, toSaveBody, toSaved } from './format.js';

export class WishlistError extends Error {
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
 * @param {'list' | 'save' | 'remove'} action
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
		res = await fetch(`/api/v1/wishlist${path}`, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch {
		throw new WishlistError(errorMessage(action, 0), 0);
	}
	const data = await res.json().catch(() => null);
	if (!res.ok || !data) {
		throw new WishlistError(errorMessage(action, res.status, data?.error), res.status);
	}
	return data.items.map(toSaved);
}

export const listWishlist = () => request('list', 'GET', '');

/**
 * @param {string} market
 * @param {{ id: string, title?: string, specs?: string, image?: string, price: number }} listing
 */
export const saveHome = (market, listing) =>
	request('save', 'PUT', `/${encodeURIComponent(listing.id)}`, toSaveBody(market, listing));

/** @param {string} id */
export const removeHome = (id) => request('remove', 'DELETE', `/${encodeURIComponent(id)}`);
