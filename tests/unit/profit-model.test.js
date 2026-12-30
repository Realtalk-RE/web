import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findCalculator } from '#lib/calculators/index.js';
import { loanFor } from '#lib/calculators/loan.js';
import { flowSteps, profitView } from '../../src/routes/analyze/profitModel.js';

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
		near(view.income.amount - view.out, view.value);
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

test('BRRRR without a rent still shows its profit on paper', () => {
	const view = viewOf('brrrr', { ...values, rent: '' });
	near(view.value, 45940);
	assert.ok(!view.numbers.some((row) => /a year$/.test(row.label)));
});

test('better than cash flow splits its total into its parts', () => {
	const view = viewOf('better-than-cash-flow');
	near(
		view.parts.reduce((sum, part) => sum + part.amount, 0),
		view.value
	);
	assert.equal(view.adds, true);
});

test('the first year of loan paydown is listed', () => {
	const row = viewOf('cash-flow').numbers.find((n) => /^Loan paid down/.test(n.label));
	near(row.value, 1439);
});

test('each cost starts where the last one stopped, and profit stands on the floor', () => {
	const { zero, steps } = flowSteps(viewOf('cash-flow'));
	near(zero, 100);
	assert.deepEqual([steps[0].start, steps[0].height], [0, 100]);
	near(steps[1].start, 0);
	for (let i = 2; i < steps.length; i++)
		near(steps[i].start, steps[i - 1].start + steps[i - 1].height);
	near(steps.at(-1).start + steps.at(-1).height, zero);
});

test('bar heights match the dollars', () => {
	const { steps } = flowSteps(viewOf('flip'));
	for (const step of steps) near(step.height, (step.amount / 290000) * 100);
});

test('a loss hangs below the floor by exactly what the income could not pay', () => {
	const { zero, steps } = flowSteps(viewOf('cash-flow', { ...values, rent: '900' }));
	const loss = steps.at(-1);
	assert.equal(loss.key, 'loss');
	near(loss.start, zero);
	near(loss.start + loss.height, 100);
	near(steps.at(-2).start + steps.at(-2).height, 100);
});
