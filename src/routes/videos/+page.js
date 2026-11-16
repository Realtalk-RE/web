import { redirect } from '@sveltejs/kit';

// Videos is no longer a section: recorded shows live under Podcasts. Old links land there.
export function load() {
	redirect(308, '/podcasts');
}
