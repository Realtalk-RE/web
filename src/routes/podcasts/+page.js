import { redirect } from '@sveltejs/kit';
import { MOVED_TABS } from '#lib/podcasts/media.js';

export function load({ url }) {
	const moved = MOVED_TABS[url.searchParams.get('tab')];
	if (moved) redirect(307, moved);
}
