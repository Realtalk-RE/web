import test from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '#lib/calculators/index.js';
import {
	cells,
	detail,
	headline,
	needsNow,
	pretty,
	sections,
	stepLabel,
	stepped,
	totalReturn,
	totals
} from '#lib/calculators/quickList.js';

const calculator = findCalculator('cash-flow');
const fields = calculator.steps.map((s) => ({
	...s,
	name: s.label,
	decimal: s.suffix === '%',
	optional: !!s.canSkip || !!s.options || s.key === 'down'
}));
const field = (key) => fields.find((f) => f.key === key);
const values = { price: '155000', down: '20', rate: '7.125', rent: '1850', vacancy: '5' };

test('the step buttons move each number by the amount they show', () => {
	assert.equal(stepLabel(field('price'), -1), '−$10K');
	assert.equal(stepped(field('price'), values, 1), '165000');
	assert.equal(stepLabel(field('rate'), 1), '+¼%');
	assert.equal(stepped(field('rate'), values, 1), '7.375');
	assert.equal(stepLabel(field('down'), 1), '+5%');
	assert.equal(stepped(field('down'), { ...values, down: '98' }, 1), '100');
	assert.equal(stepLabel(field('rent'), 1), '+$50');
	assert.equal(stepped(field('rent'), { rent: '20' }, -1), '0');
});

test('a step from a blank box starts at the suggestion in it', () => {
	assert.equal(stepped(field('down'), { price: '155000' }, 1), '30');
});

test('each row works out its dollars beside the input', () => {
	assert.deepEqual(cells('once', field('down'), fields, values), ['$31,000', '20.0%']);
	assert.deepEqual(cells('monthly', field('rent'), fields, values), ['$1,850', '$22,200']);
	assert.deepEqual(cells('monthly', field('vacancy'), fields, values), ['$93', '$1,110']);
	assert.equal(pretty(field('price'), '155000'), '155,000');
});

test('price comes first, the term follows the rate and the house is last', () => {
	const list = sections(fields, calculator.fields);
	assert.deepEqual(
		list.map((s) => s.title),
		['The loan', 'Income', 'Expenses', 'Set aside', 'The house']
	);
	assert.deepEqual(
		list[0].rows.map((f) => f.key),
		['price', 'down', 'rate', 'term', 'loanClosing', 'pmi']
	);
	assert.deepEqual(
		list.map((s) => s.kind),
		['once', 'monthly', 'monthly', 'monthly', 'plain']
	);
});

test('the loan totals show the loan, the cash to close and the payment', () => {
	const loan = { amount: 124000, payment: 835.41, pmi: 0 };
	const list = sections(fields, calculator.fields);
	assert.deepEqual(
		totals(list[0], fields, values, loan).map((t) => [t.label, t.cells[0]]),
		[
			['Loan amount', '$124,000'],
			['Cash to close', '$34,720'],
			['Loan payment', '$835/mo']
		]
	);
	assert.deepEqual(totals(list[3], fields, values)[0].cells, ['$278', '$3,330']);
});

test('house details are not needed to see the results', () => {
	const missing = [field('sqft'), field('price')];
	assert.deepEqual(
		needsNow(missing, calculator.fields).map((f) => f.key),
		['price']
	);
});

test('total ROI adds the loan paid down in year one to the cash flow', () => {
	const roi = totalReturn({
		cashFlow: 552,
		cashIn: 34250,
		loan: 124000,
		rate: 7.125,
		payment: 835.41
	});
	assert.equal(roi.toFixed(1), '22.9');
	assert.equal(totalReturn({ cashFlow: 100, cashIn: 0 }), 0);
});

test('each group shows its total and each box shows its math', () => {
	const loan = { amount: 124000, payment: 835.41, pmi: 0 };
	const list = sections(fields, calculator.fields);
	assert.equal(headline(list[0], fields, values, loan), '$835/mo');
	assert.equal(headline(list[1], fields, values), '$1,850/mo');
	assert.equal(headline(list[1], fields, {}), '');
	assert.equal(headline(list[4], fields, values), '');
	assert.equal(detail('once', field('price'), fields, values), '');
	assert.equal(detail('once', field('down'), fields, values), '$31,000');
	assert.equal(detail('monthly', field('rent'), fields, values), '$22,200 a year');
	assert.equal(detail('monthly', field('vacancy'), fields, values), '$93 a month');
});
