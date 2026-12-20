import { error } from '@sveltejs/kit';
import { sharedDeal } from '#lib/landlord/data.js';

export const ssr = false;

export async function load({ params, fetch }) {
	const deal = await sharedDeal(params.id, fetch);
	if (!deal) error(404, 'This link has expired');
	return { deal };
}
