import { error } from '@sveltejs/kit';
import { MESSAGING } from '#lib/messages/messages.svelte.js';

export function load({ params }) {
	if (!MESSAGING) error(404, 'Not found');
	return { handle: params.handle ?? '' };
}
