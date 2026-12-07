import { redirect } from '@sveltejs/kit';

// Find my market now lives on the Markets page, next to the globe.
export function load() {
	redirect(307, '/learn/markets?ask=1');
}
