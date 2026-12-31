import { findGuide } from '#lib/server/podcasts/guides.js';

export function load({ params }) {
	return { guide: findGuide(params.id) };
}
