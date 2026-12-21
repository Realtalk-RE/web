import test from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '../../src/lib/calculators/index.js';

const flip = findCalculator('flip');
const deal = { price: '250000', rehab: '50000', arv: '400000', months: '6' };

test('Flip asks about the house, the loan and the sale', () => {
	assert.deepEqual(
		flip.steps.map((s) => s.key),
		[
			'sqft',
			'addSqft',
			'beds',
			'homeBaths',
			'price',
			'rehab',
			'flipDown',
			'flipRate',
			'points',
			'loanClosing',
			'arv',
			'months',
			'sellClosing'
		]
	);
	assert.equal(flip.steps.find((s) => s.key === 'arv').label, 'Sale price/ARV');
	assert.equal(flip.steps.find((s) => s.key === 'sqft').label, 'Square footage');
});

test('blank closing costs and loan use the stated estimates', () => {
	const f = flip.figures(deal);
	assert.equal(f.loan, 225000);
	assert.equal(f.buyClosing, 6750);
	assert.equal(f.sellClosing, 28000);
	assert.equal(f.pointsCost, 4500);
	assert.equal(f.interest, 12375);
	assert.equal(f.upkeep, 3750);
	assert.equal(f.profit, 44625);
	assert.equal(flip.run(deal).value, 44625);
});

test('typed closing costs and a cash purchase replace the estimates', () => {
	const f = flip.figures({ ...deal, loanClosing: '4000', sellClosing: '28000', flipDown: '100' });
	assert.equal(f.loan, 0);
	assert.equal(f.pointsCost + f.interest, 0);
	assert.equal(f.profit, 400000 - 300000 - 4000 - 28000 - 3750);
});

test('the cost to sell fills in from the sale price', () => {
	assert.equal(flip.steps.find((s) => s.key === 'sellClosing').guess(deal), 28000);
});

test('costs to sell break down into agent fees and title and escrow', () => {
	const step = flip.steps.find((s) => s.key === 'sellClosing');
	const parts = step.breakdown(deal);
	assert.deepEqual(
		parts.map((p) => p.amount),
		[24000, 4000]
	);
	assert.match(parts[0].label, /Agent fees · 6%/);
	assert.match(parts[1].label, /Title and escrow · 1%/);
});
