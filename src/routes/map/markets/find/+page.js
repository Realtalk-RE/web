import { redirect } from '@sveltejs/kit';

// Find my market now lives on the Markets page, next to the globe.
export function load() {
	redirect(307, '/map?ask=1#research');
}
