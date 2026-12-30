import { error, redirect } from '@sveltejs/kit';
import { findCalculator } from '#lib/calculators/index.js';
import { cashFlowHref, foldsIntoCashFlow } from '../cashFlowHref.js';

export function load({ params, url }) {
	const calculator = findCalculator(params.calculator);
	if (!calculator) error(404, 'There’s no calculator by that name.');
	if (foldsIntoCashFlow(calculator.id)) redirect(307, cashFlowHref(calculator.id, url.search));
	return { id: calculator.id };
}
