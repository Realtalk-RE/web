import test from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '../../src/lib/calculators/index.js';
import { loanFor, closingGuess } from '../../src/lib/calculators/loan.js';

const WITH_LOAN = [
	'cash-flow',
	'brrrr',
	'dscr',
	'house-hack',
	'flip',
	'mid-term',
	'short-term',
	'rental-strategy',
	'better-than-cash-flow',
	'small-multifamily',
	'max-offer',
	'rent-vs-buy',
	'home-cost',
	'section-8-cash-flow',
	'commercial'
];

test('every calculator with a purchase loan ends its loan section with closing costs', () => {
	for (const id of WITH_LOAN) {
		const calc = findCalculator(id);
		const group = calc.fields.find((g) => g.keys.includes('loanClosing'));
		assert.ok(group, id);
		const tail = group.keys.slice(group.keys.indexOf('loanClosing'));
		assert.ok(
			tail.every((k) => k === 'loanClosing' || k === 'pmi'),
			id
		);
	}
	for (const id of ['afford', 'refinance', 'brrrr-scale', 'taxes']) {
		assert.ok(!findCalculator(id).steps.some((s) => s.key === 'loanClosing'), id);
	}
});

test('closing costs are 3% of the loan and follow the loan size', () => {
	const cash = findCalculator('cash-flow');
	assert.equal(closingGuess(cash, { price: '300000', down: '20' }), 7200);
	assert.equal(closingGuess(cash, { price: '400000', down: '20' }), 9600);
	assert.equal(closingGuess(cash, { price: '300000' }), 6750);
	const step = cash.steps.find((s) => s.key === 'loanClosing');
	assert.equal(step.guess({ price: '300000', down: '10' }), 8100);
});

test('monthly payment matches each calculator’s own mortgage', () => {
	const values = { price: '300000', term: '30' };
	assert.equal(Math.round(loanFor(findCalculator('cash-flow'), values).payment), 1459);
	assert.equal(Math.round(loanFor(findCalculator('house-hack'), values).payment), 1878);
	assert.equal(Math.round(loanFor(findCalculator('dscr'), values).payment), 1573);
});

test('hard money loans show an interest-only payment', () => {
	const flip = loanFor(findCalculator('flip'), { price: '250000' });
	assert.equal(flip.amount, 225000);
	assert.equal(Math.round(flip.payment), 2063);
	assert.equal(flip.interestOnly, true);
});

test('BRRRR counts the purchase loan before the refi', () => {
	const brrrr = findCalculator('brrrr');
	const f = brrrr.figures({ price: '200000', rehab: '40000', arv: '320000' });
	assert.equal(f.purchaseLoan, 180000);
	assert.equal(f.buyCosts, 5400);
	assert.equal(f.pointsCost, 3600);
	assert.equal(f.interest, 9900);
	assert.equal(f.loan, 240000);
	assert.equal(
		Math.round(f.back),
		Math.round(240000 - 4800 - (200000 + 40000 + 5400 + 3600 + 9900 + 3000))
	);
	assert.equal(Math.round(f.cashIn), Math.round(f.cost - 180000));
});
