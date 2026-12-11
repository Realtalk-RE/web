import { error, redirect } from '@sveltejs/kit';
import { findCalculator } from '#lib/calculators/index.js';

const FOLDED_INTO_CASH_FLOW = new Set(['cap-rate', 'brrrr', 'dscr', 'house-hack', 'flip']);

export function load({ params, url }) {
	if (FOLDED_INTO_CASH_FLOW.has(params.calculator))
		redirect(307, `/analyze/cash-flow${url.search}`);
	const calculator = findCalculator(params.calculator);
	if (!calculator) error(404, 'There’s no calculator by that name.');
	return { id: calculator.id };
}
