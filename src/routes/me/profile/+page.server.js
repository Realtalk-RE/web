import { listGuides } from '#lib/server/podcasts/guides.js';

export function load() {
	return { guides: listGuides() };
}
