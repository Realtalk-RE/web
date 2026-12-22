import { redirect } from '@sveltejs/kit';

export function load({ url }) {
	const params = new URLSearchParams(url.search);
	params.set('tab', 'doors');
	redirect(307, `/me/profile?${params}`);
}
