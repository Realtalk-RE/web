import { error } from '@sveltejs/kit';
import { findCalculator } from '#lib/calculators/index.js';

export function load({ params }) {
	const calculator = findCalculator(params.calculator);
	if (!calculator) error(404, 'There’s no calculator by that name.');
	return { id: calculator.id };
}
