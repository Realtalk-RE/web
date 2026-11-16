import { error } from '@sveltejs/kit';
import { dev } from '$app/environment';

// /design is the dev-only style guide (every component with mock data). It is not part of
// the product, so production builds answer 404.
export function load() {
	if (!dev) error(404, 'Not found');
}
