import { redirect } from '@sveltejs/kit';

/** The market research tool moved from Learn to the Map. Old links and bookmarks land there. */
export function GET({ params, url }) {
	const rest = params.rest ? `/${params.rest}` : '';
	redirect(308, `/map/markets${rest}${url.search}`);
}
