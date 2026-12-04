import { redirect } from '@sveltejs/kit';

// Old links to the funnel side of the Vault (`?view=funnel`, `?tab=deals`) go to /funnel.
export function load({ url }) {
	const view = url.searchParams.get('view');
	const tab = url.searchParams.get('tab');
	if (view === 'funnel' || tab === 'deals') redirect(308, '/funnel');
}
