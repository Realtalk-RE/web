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
const { cashReturn, dealWorks, highestWorking, priceAt, priceRange } =
	await import('../../src/lib/calculators/priceSlider.js');

const filled = (calculator, price) => ({
	...Object.fromEntries(calculator.steps.map((step) => [step.key, step.default ?? ''])),
	price: String(price),
	rent: '4200',
	arv: '340000',
	rehab: '30000',
	adr: '180',
	mtrRent: '3000',
	fmr: '2600',
	beds: '3'
});

test('the bar keeps the typed price and rounds every other stop', () => {
	for (const price of [7, 950, 87350, 250000, 1234567]) {
		const { step, reach } = priceRange(price);
		assert.ok(reach > 0, String(price));
		assert.equal(priceAt(price, step, 0), price);
		assert.equal(priceAt(price, step, -1) % step, 0);
		assert.ok(priceAt(price, step, -reach) > 0);
		for (let n = -reach; n < reach; n++)
			assert.ok(priceAt(price, step, n) < priceAt(price, step, n + 1), `${price} at ${n}`);
	}
});

test('a lower price raises the return all along the bar', () => {
	for (const id of ['cash-flow', 'brrrr', 'flip', 'mid-term', 'short-term', 'commercial']) {
		const calculator = findCalculator(id);
		const { step, reach } = priceRange(250000);
		let last = Infinity;
		for (let n = -reach; n <= reach; n++) {
			const { value } = cashReturn(calculator, filled(calculator, priceAt(250000, step, n)));
			assert.ok(value < last, `${id} at ${n}`);
			last = value;
		}
	}
});

test('BRRRR has no bar while the refi leaves no cash flow', () => {
	const brrrr = findCalculator('brrrr');
	assert.equal(cashReturn(brrrr, { ...filled(brrrr, 250000), rent: '1500' }), null);
});

test('no bar without a price or a cash-on-cash return', () => {
	const cashFlow = findCalculator('cash-flow');
	assert.equal(cashReturn(cashFlow, filled(cashFlow, 0)), null);
	const afford = findCalculator('afford');
	assert.equal(cashReturn(afford, filled(afford, 250000)), null);
});

test('the highest working price works and the next stop up does not', () => {
	for (const id of ['mid-term', 'flip', 'commercial', 'small-multifamily']) {
		const calculator = findCalculator(id);
		const works = (price) =>
			dealWorks(calculator, { ...filled(calculator, price), rent: '1500', mtrRent: '1700' });
		const range = priceRange(400000);
		const limit = highestWorking(400000, range, works);
		assert.ok(limit < 0, `${id}: ${limit}`);
		assert.ok(works(priceAt(400000, range.step, limit)), id);
		assert.ok(!works(priceAt(400000, range.step, limit + 1)), id);
	}
});

test('no working price is reported as none', () => {
	assert.equal(
		highestWorking(400000, priceRange(400000), () => false),
		null
	);
});
