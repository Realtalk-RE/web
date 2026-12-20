import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const { findCalculator } = await import('../../src/lib/calculators/index.js');

const run = (id, typed) => {
	const calculator = findCalculator(id);
	const values = {
		...Object.fromEntries(calculator.steps.map((step) => [step.key, ''])),
		...typed
	};
	return { calculator, values, ratios: calculator.receipt(values).ratios };
};

const cashOnCash = (ratios) => ratios.filter((r) => /^Cash-on-cash/.test(r.label));

test('every investment calculator shows one cash-on-cash return', () => {
	for (const id of [
		'cash-flow',
		'house-hack',
		'mid-term',
		'short-term',
		'small-multifamily',
		'commercial',
		'section-8-cash-flow',
		'flip',
		'brrrr',
		'dscr',
		'max-offer',
		'better-than-cash-flow'
	]) {
		const { ratios } = run(id, { price: '250000', rent: '2200', arv: '320000', rehab: '30000' });
		assert.equal(cashOnCash(ratios).length, 1, id);
	}
});

test('a flip’s cash-on-cash is its profit over the cash put in', () => {
	const { calculator, values, ratios } = run('flip', {
		price: '200000',
		rehab: '40000',
		arv: '320000',
		months: '6'
	});
	const f = calculator.figures(values);
	const [row] = cashOnCash(ratios);
	assert.equal(row.format, 'percent');
	assert.ok(Math.abs(row.value - (f.profit / f.cashIn) * 100) < 1e-9);
});
