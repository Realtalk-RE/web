import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '../../src/lib/calculators/index.js';

const brrrr = findCalculator('brrrr');
const deal = { price: '240000', rehab: '45000', arv: '340000', rent: '2600', taxState: 'OH' };

test('BRRRR asks the refi loan and the rent after the rehab', () => {
	const keys = brrrr.steps.map((s) => s.key);
	for (const key of ['refiRate', 'refiClosing', 'rent', 'tax', 'ins', 'hoa', 'vacancy', 'capex']) {
		assert.ok(keys.includes(key), key);
	}
	assert.ok(keys.indexOf('ltv') < keys.indexOf('refiRate'));
	assert.ok(keys.indexOf('refiClosing') < keys.indexOf('rent'));
});

test('refi closing costs are 2% of the refi loan and come out of the cash back', () => {
	const f = brrrr.figures(deal);
	assert.equal(f.loan, 255000);
	assert.equal(f.refiClosing, 5100);
	assert.equal(Math.round(f.back), Math.round(255000 - 5100 - f.cost));
	assert.equal(brrrr.figures({ ...deal, refiClosing: '3000' }).refiClosing, 3000);
});

test('cash flow after the refi uses the 30-year refi payment and rental bills', () => {
	const f = brrrr.figures(deal);
	assert.equal(Math.round(f.payment), 1740);
	assert.equal(Math.round(f.tax), 385);
	assert.equal(Math.round(f.reserves), 390);
	assert.equal(Math.round(f.cashFlow), Math.round(2600 - 1740 - 385 - 249 - 390));
	const receipt = brrrr.receipt(deal);
	assert.equal(receipt.ratios[0].label, 'Cash flow after the refi');
	assert.equal(receipt.ratios[1].format, 'ratio');
});
