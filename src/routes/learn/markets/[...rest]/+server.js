import { redirect } from '@sveltejs/kit';

export function GET({ params, url }) {
	const rest = params.rest ? `/${params.rest}` : '';
	redirect(308, `/map/markets${rest}${url.search}`);
}
