import { redirect } from '@sveltejs/kit';

export function load({ url }) {
	const view = url.searchParams.get('view');
	const tab = url.searchParams.get('tab');
	if (view === 'funnel' || tab === 'deals') redirect(308, '/funnel');
	redirect(308, `/portfolio${url.search}`);
}
