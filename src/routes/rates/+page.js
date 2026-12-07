import { error } from '@sveltejs/kit';
import { featureOn } from '#lib/features.js';

export function load() {
	if (!featureOn('rates')) error(404, 'Not found');
}
