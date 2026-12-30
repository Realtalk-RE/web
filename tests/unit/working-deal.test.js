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
const { dealWorks } = await import('../../src/lib/calculators/priceSlider.js');
const { workingDeal } = await import('../../src/lib/calculators/workingDeal.js');
const { evaluateDeal } = await import('../../src/routes/analyze/fixNumbers.js');

const typed = {
	price: '500000',
	down: '20',
	rate: '7',
	term: '30',
	units: '2',
	rent: '2600',
	unitRent1: '1300',
	unitRent2: '1300',
	adr: '150',
	mtrRent: '2600',
	fmr: '2400',
	expenses: '900',
	arv: '480000',
	rehab: '40000',
	beds: '3',
	homeBaths: '2',
	sqft: '1500'
};
const TYPES = [
	'cash-flow',
	'brrrr',
	'dscr',
	'house-hack',
	'flip',
	'small-multifamily',
	'short-term',
	'mid-term',
	'section-8-cash-flow',
	'better-than-cash-flow'
];

for (const id of TYPES)
	test(`${id}: a deal that fails comes back working`, () => {
		const calculator = findCalculator(id);
		const values = {
			...Object.fromEntries(calculator.steps.map((s) => [s.key, s.default ?? ''])),
			...typed,
			...(id === 'better-than-cash-flow' ? { rent: '600', price: '900000' } : {})
		};
		const works = (v) => (id === 'cash-flow' ? evaluateDeal(v).good : dealWorks(calculator, v));
		assert.equal(works(values), false);
		const found = workingDeal(calculator, values, works);
		assert.equal(found.fixed, true);
		assert.equal(works({ ...values, ...found.patch }), true);
		assert.equal(works({ ...values, ...found.patch, ...found.undo }), false);
	});

test('small gaps never need a steep price cut', () => {
	const calculator = findCalculator('cash-flow');
	const works = (v) => evaluateDeal(v).good;
	const values = { ...typed, price: '330000' };
	const found = workingDeal(calculator, values, works);
	assert.equal(found.fixed, true);
	assert.equal(found.steep, false);
	assert.ok(Number(found.patch.price) >= 330000 * 0.85);
});

test('a deal no price can save is left for the member to decide', () => {
	const calculator = findCalculator('cash-flow');
	const found = workingDeal(calculator, typed, () => false);
	assert.equal(found.fixed, false);
});
