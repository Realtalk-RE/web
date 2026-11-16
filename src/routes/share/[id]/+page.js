import { error } from '@sveltejs/kit';
import { sharedDeal } from '#lib/landlord/data.js';

// The deal is read from the API by its link token. Rendered in the browser only: the link is
// private to whoever holds it, so the server never renders or caches it.
export const ssr = false;

export async function load({ params, fetch }) {
	const deal = await sharedDeal(params.id, fetch);
	if (!deal) error(404, 'This link has expired');
	return { deal };
}
