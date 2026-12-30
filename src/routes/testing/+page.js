import { error } from '@sveltejs/kit';
import { TESTING } from '#lib/testing/mode.js';

export function load() {
	if (!TESTING) error(404, 'Not found');
}
