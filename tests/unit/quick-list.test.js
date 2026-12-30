import test from 'node:test';
import assert from 'node:assert/strict';
import { findCalculator } from '#lib/calculators/index.js';
import {
	needsNow,
	pretty,
	sections,
	sideAmount,
	stepLabel,
	stepped,
	subline,
	totalReturn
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

test('rows show the dollars behind a percent and the yearly total', () => {
	assert.equal(subline(field('down'), fields, values), '$31,000');
	assert.equal(subline(field('rent'), fields, values), '$22,200/yr');
	assert.equal(subline(field('price'), fields, values), '');
	assert.equal(sideAmount(field('vacancy'), fields, values), '$93');
	assert.equal(pretty(field('price'), '155000'), '155,000');
});

test('price comes first, the mortgage follows the rent and the house is last', () => {
	const list = sections(fields, calculator.fields, true);
	assert.deepEqual(
		list.map((s) => s.title),
		['The loan', 'Monthly', 'The house']
	);
	assert.equal(list[0].rows[0].key, 'price');
	assert.equal(list[1].mortgageAfter, 'rent');
	assert.ok(!list.some((s) => s.rows.some((f) => f.key === 'term')));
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
