import test from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '#lib/calculators/index.js';
import { withUnitRents } from '#lib/calculators/options.js';
import { rentGuessFor, withRentGuess } from '#lib/calculators/rentGuess.js';

const home = { rentEstimate: 2150.4, units: 1 };

test('the rent estimate shows as a gray suggestion in the rent box only', () => {
	for (const id of ['cash-flow', 'brrrr', 'better-than-cash-flow']) {
		const steps = withRentGuess(findCalculator(id), home).steps;
		const rent = steps.find((step) => step.key === 'rent');
		assert.equal(rent.placeholder, '2,150', id);
		assert.equal(rent.guess({}), 2150, id);
		assert.ok(!steps.find((step) => step.key === 'price').guess, id);
	}
});

test('each unit of a small multifamily gets the one-unit estimate', () => {
	const calculator = withUnitRents(findCalculator('small-multifamily'), 3);
	const steps = withRentGuess(calculator, { ...home, units: 3 }).steps;
	const units = steps.filter(
		(step) => /^unitRent\d$/.test(step.key) && (step.showIf?.({ units: '3' }) ?? true)
	);
	assert.deepEqual(
		units.map((step) => step.guess?.({})),
		[2150, 2150, 2150]
	);
});

test('Section 8 suggests it as the market rent, not HUD’s rent', () => {
	const steps = withRentGuess(findCalculator('section-8-cash-flow'), home).steps;
	assert.deepEqual(
		steps.filter((step) => step.placeholder === '2,150').map((step) => step.key),
		['marketRent']
	);
});

test('no suggestion without an accurate one', () => {
	const cash = findCalculator('cash-flow');
	assert.equal(withRentGuess(cash, null), cash);
	assert.equal(withRentGuess(cash, { rentEstimate: 0 }), cash);
	assert.equal(rentGuessFor('cash-flow', { rentEstimate: 1500, units: 4 }), 0);
	assert.equal(rentGuessFor('short-term', home), 0);
	assert.equal(rentGuessFor('house-hack', home), 0);
});
