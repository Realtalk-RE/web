import { error, redirect } from '@sveltejs/kit';
import { findCalculator } from '#lib/calculators/index.js';
import { FOLDED_INTO_CASH_FLOW, cashFlowHref } from '../cashFlowHref.js';

export function load({ params, url }) {
	if (FOLDED_INTO_CASH_FLOW.has(params.calculator))
		redirect(307, cashFlowHref(params.calculator, url.search));
	const calculator = findCalculator(params.calculator);
	if (!calculator) error(404, 'There’s no calculator by that name.');
	return { id: calculator.id };
}
