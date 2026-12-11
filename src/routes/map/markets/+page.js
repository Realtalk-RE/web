import { redirect } from '@sveltejs/kit';

/** Market research now sits under the map. Old links land there, query string included. */
export function load({ url }) {
	redirect(308, `/map${url.search}#research`);
}
