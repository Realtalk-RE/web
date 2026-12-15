import { dev } from '$app/env';
import { API_ORIGIN } from '$app/env/private';
import { error, redirect } from '@sveltejs/kit';
import { GUIDES } from '#lib/guides.js';

const DEV_API_ORIGIN = 'http://localhost:8080';

export async function GET({ params, fetch }) {
	const guide = GUIDES.find((candidate) => candidate.id === params.id && candidate.file);
	if (!guide) error(404, 'Guide not found');

	const origin = API_ORIGIN || (dev ? DEV_API_ORIGIN : '');
	if (!origin) error(503, 'Guide downloads are not available yet');

	let link;
	try {
		const response = await fetch(new URL(`/api/v1/guides/${guide.id}/link`, origin));
		if (!response.ok) throw new Error();
		link = (await response.json()).url;
	} catch {
		error(503, 'Guide downloads are not available right now. Try again in a minute.');
	}
	if (!link) error(503, 'Guide downloads are not available right now. Try again in a minute.');

	redirect(302, link, { external: true });
}
