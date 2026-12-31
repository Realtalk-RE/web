import test from 'node:test';
import assert from 'node:assert/strict';
import {
	fromTyped,
	keptBoxes,
	periodOf,
	toMonth,
	toYear,
	yearText,
	yearlyKeys
} from '../../src/lib/calculators/yearly.js';

test('a yearly bill is kept as a monthly amount and reads back the same', () => {
	for (const year of ['2400', '2500', '1', '7', '18999']) assert.equal(toYear(toMonth(year)), year);
	assert.equal(toMonth(''), '');
	assert.equal(toYear(''), '');
	assert.equal(toMonth('0'), '0');
});

test('typed yearly text stays as typed until the amount changes somewhere else', () => {
	const typed = { key: 'tax', text: '2400', month: '200' };
	assert.equal(yearText(typed, 'tax', '200'), '2400');
	assert.equal(yearText(typed, 'tax', '300'), '3600');
	assert.equal(yearText(typed, 'ins', '100'), '1200');
});

test('each box keeps its own period, and the heading only moves the others', () => {
	const boxes = { tax: 'year', hoa: 'year' };
	assert.equal(periodOf(boxes, 'tax', 'month'), 'year');
	assert.equal(periodOf(boxes, 'ins', 'month'), 'month');
	assert.deepEqual(keptBoxes(boxes, { tax: '200', hoa: '' }), { tax: 'year' });
});

test('choosing the period keeps the number that was typed', () => {
	assert.equal(fromTyped('2400', 'year'), '200');
	assert.equal(fromTyped('2400', 'month'), '2400');
});

test('only monthly dollar bills in Expenses switch to yearly', () => {
	const fields = [
		{ key: 'rent', prefix: '$', suffix: '/mo' },
		{ key: 'tax', prefix: '$', suffix: '/mo' },
		{ key: 'management', suffix: '%' }
	];
	const groups = [
		{ label: 'Income', keys: ['rent'] },
		{ label: 'Expenses', keys: ['tax', 'management'] }
	];
	assert.deepEqual(yearlyKeys(fields, groups), ['tax']);
});
