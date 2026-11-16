import { error } from '@sveltejs/kit';
import { sectionIds } from './sections.js';

export function load({ params }) {
	if (!sectionIds.includes(params.section)) error(404, 'There’s no setting by that name.');
}
