import { error } from '@sveltejs/kit';
import { featureOn } from '#lib/features.js';

export function load() {
	if (!featureOn('consult')) error(404, 'Not found');
}
