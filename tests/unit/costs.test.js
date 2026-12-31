import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '../../src/lib/calculators/index.js';
import {
	pmiRateFor,
	stateFrom,
	taxRateFor,
	NATIONAL_TAX
} from '../../src/lib/calculators/costs.js';

test('PMI follows the down payment and stops at 20%', () => {
	assert.equal(pmiRateFor(3), 0.7);
	assert.equal(pmiRateFor(5), 0.53);
	assert.equal(pmiRateFor(10), 0.38);
	assert.equal(pmiRateFor(15), 0.2);
	assert.equal(pmiRateFor(20), 0);
	assert.equal(pmiRateFor(25), 0);
});

test('every amortized loan asks PMI, hard money and DSCR do not', () => {
	for (const id of [
		'cash-flow',
		'house-hack',
		'home-cost',
		'rent-vs-buy',
		'section-8-cash-flow',
		'mid-term'
	]) {
		assert.ok(
			findCalculator(id).steps.some((s) => s.key === 'pmi'),
			id
		);
	}
	for (const id of ['flip', 'brrrr', 'dscr']) {
		assert.ok(!findCalculator(id).steps.some((s) => s.key === 'pmi'), id);
	}
});

test('cash flow takes PMI out when the down payment is under 20%', () => {
	const calc = findCalculator('cash-flow');
	const base = { price: '300000', rate: '7', term: '30', rent: '2500', tax: '200', ins: '100' };
	const twenty = calc.run({ ...base, down: '20' }).value;
	const ten = calc.run({ ...base, down: '10' });
	assert.ok(ten.rows.some((r) => r.label === 'PMI' && Math.round(r.amount) === 86));
	assert.ok(!calc.run({ ...base, down: '20' }).rows.some((r) => r.label === 'PMI'));
	assert.ok(Number.isFinite(twenty));
	assert.equal(Math.round(calc.run({ ...base, down: '10', pmi: '0' }).value - ten.value), 86);
});

test('blank tax and insurance are worked out from the price and state', () => {
	const calc = findCalculator('cash-flow');
	const tax = calc.steps.find((s) => s.key === 'tax');
	const ins = calc.steps.find((s) => s.key === 'ins');
	assert.equal(
		Math.round(tax.guess({ price: '300000' })),
		Math.round((300000 * NATIONAL_TAX) / 1200)
	);
	assert.ok(ins.guess({ price: '300000' }) > 0);
	assert.ok(Number.isFinite(calc.run({ price: '300000', down: '25', rent: '2500' }).value));
	assert.equal(
		stateFrom('12 Elm St, Austin, TX 78704'),
		taxRateFor('TX') === NATIONAL_TAX ? '' : 'TX'
	);
});

test('blank insurance uses the average bill for the ZIP code, scaled to the price', () => {
	const calc = findCalculator('cash-flow');
	const guess = calc.steps.find((s) => s.key === 'ins').guess;
	const area = { zipInsBill: '2000', zipInsValue: '200000', taxState: 'OH' };
	assert.equal(
		Math.round(guess({ price: '200000', ...area })),
		Math.round((2000 * 1.38 * 1.25) / 12)
	);
	assert.equal(
		Math.round(guess({ price: '800000', ...area })),
		Math.round((2 * 2000 * 1.38 * 1.25) / 12)
	);
	const lives = findCalculator('house-hack').steps.find((s) => s.key === 'ins').guess;
	assert.equal(Math.round(lives({ price: '200000', ...area })), Math.round((2000 * 1.38) / 12));
	assert.equal(Math.round(guess({ price: '0', ...area })), 0);
});

test('the state is found with or without a ZIP code', () => {
	assert.equal(stateFrom('12 Elm St, Cleveland, OH'), 'OH');
	assert.equal(stateFrom('12 Elm St, Cleveland, OH 44102'), 'OH');
	assert.equal(stateFrom('12 Elm St'), '');
});

test('the ZIP code tax rate wins over the state, and a typed bill wins over both', () => {
	const calc = findCalculator('cash-flow');
	const guess = calc.steps.find((s) => s.key === 'tax').guess;
	const base = { price: '200000', down: '25', rent: '1650', taxState: 'OH' };
	assert.equal(Math.round(guess(base)), 227);
	assert.equal(Math.round(guess({ ...base, zipTaxRate: '' })), 227);
	assert.equal(Math.round(guess({ ...base, zipTaxRate: '2.77' })), 462);
	const byZip = calc.run({ ...base, zipTaxRate: '2.77' }).value;
	assert.equal(Math.round(calc.run(base).value - byZip), 235);
	const typed = { ...base, tax: '300' };
	assert.equal(calc.run(typed).value, calc.run({ ...typed, zipTaxRate: '2.77' }).value);
});
