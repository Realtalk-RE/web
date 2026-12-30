import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findCalculator } from '#lib/calculators/index.js';
import { loanFor } from '#lib/calculators/loan.js';
import { flowSteps, profitByYear, profitView } from '../../src/routes/analyze/profitModel.js';

const values = {
	taxState: 'OH',
	sqft: '1600',
	beds: '3',
	homeBaths: '2',
	price: '180000',
	down: '25',
	rate: '6.75',
	term: '30',
	rent: '2100',
	rehab: '40000',
	arv: '290000',
	units: '2',
	unitRent1: '1200',
	unitRent2: '1200',
	adr: '160',
	strOpex: '900',
	strFurnish: '15000',
	mtrRent: '2900',
	mtrOpex: '700',
	mtrFurnish: '10000',
	zip: '44102',
	fmr: '1900',
	expenses: '700'
};

const viewOf = (id, own = values) => {
	const calculator = findCalculator(id);
	return profitView({
		id,
		summary: calculator.run(own),
		figures: calculator.figures?.(own),
		ratios: calculator.receipt?.(own)?.ratios ?? [],
		loan: loanFor(calculator, own)
	});
};
const near = (a, b) => assert.ok(Math.abs(a - b) < 1, `${a} is not ${b}`);
const signed = (part) => (part.key === 'loss' ? -part.amount : part.amount);

for (const id of [
	'cash-flow',
	'brrrr',
	'flip',
	'house-hack',
	'small-multifamily',
	'short-term',
	'mid-term',
	'section-8-cash-flow'
])
	test(`${id} parts add up to the income and the profit is what is left`, () => {
		const view = viewOf(id);
		near(
			view.parts.reduce((sum, part) => sum + signed(part), 0),
			view.income.amount
		);
		near(view.flow.in - view.flow.out, view.value);
	});

test('a losing rental shows a loss, and costs plus the loss still equal the rent', () => {
	const view = viewOf('cash-flow', { ...values, rent: '900' });
	assert.equal(view.label, 'Loss a month');
	assert.equal(view.parts.at(-1).key, 'loss');
	near(
		view.parts.reduce((sum, part) => sum + signed(part), 0),
		900
	);
});

test('BRRRR profit is the value after rehab minus everything it cost', () => {
	const view = viewOf('brrrr');
	near(view.value, 45940);
	assert.equal(view.numbers[0].label, 'Cash left in the deal');
});

test('BRRRR without a rent has no profit line', () => {
	const view = viewOf('brrrr', { ...values, rent: '' });
	near(view.value, 45940);
	assert.equal(view.line, null);
});

test('better than cash flow splits its total into its parts', () => {
	const view = viewOf('better-than-cash-flow');
	near(
		view.parts.reduce((sum, part) => sum + part.amount, 0),
		view.value
	);
	assert.equal(view.flow, null);
});

test('the profit line adds the loan paid down on top of the cash kept', () => {
	const line = profitByYear({ monthly: 100, loan: 135000, rate: 6.75, payment: 875.61 });
	assert.equal(line.kept[10], 12000);
	near(line.owned[10] - line.kept[10], 19844);
});

test('each cost in the money flow starts where the last one ended', () => {
	const steps = flowSteps(viewOf('cash-flow'));
	assert.deepEqual([steps[0].key, steps[0].start, steps[0].end], ['income', 0, 100]);
	assert.equal(steps[1].start, 0);
	for (let i = 2; i < steps.length; i++) near(steps[i].start, steps[i - 1].end);
	near(steps.at(-1).end, 100);
});

test('a loss in the money flow covers what the income could not pay', () => {
	const steps = flowSteps(viewOf('cash-flow', { ...values, rent: '900' }));
	const loss = steps.at(-1);
	assert.equal(loss.key, 'loss');
	near(loss.start, steps[0].end);
	near(loss.end, 100);
	near(steps.at(-2).end, 100);
});
