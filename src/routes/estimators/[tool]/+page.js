import { error } from '@sveltejs/kit';
import { findTool } from '#lib/estimators/tools.js';

export function load({ params }) {
	if (!findTool(params.tool)) error(404, 'There’s no estimator by that name.');
	return { id: params.tool };
}
