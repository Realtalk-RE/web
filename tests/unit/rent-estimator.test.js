import test from 'node:test';
import assert from 'node:assert/strict';
import { MOST_RENTALS, rentSummary, withRoom } from '#lib/estimators/rent.js';
import { ESTIMATORS, SECTIONS, activeSection } from '#lib/nav.js';

test('the estimate is the middle rent with the range of the middle half', () => {
	const found = rentSummary(['$1,800', '2000', '2,100', '2200', '4000', '']);
	assert.equal(found.count, 5);
	assert.equal(found.median, 2100);
	assert.equal(found.average, 2420);
	assert.deepEqual([found.low, found.high], [2000, 2200]);
});

test('fewer than three rents give no estimate', () => {
	assert.equal(rentSummary(['1800', '2000', 'abc']), null);
});

test('a new box opens when every box is filled, up to the limit', () => {
	assert.equal(withRoom(['1', '2', '3']).length, 4);
	assert.equal(withRoom(['1', '', '3']).length, 3);
	assert.equal(withRoom(Array(MOST_RENTALS).fill('1')).length, MOST_RENTALS);
});

test('Estimators sits right after Calculators and covers rent and rehab', () => {
	const ids = SECTIONS.map((section) => section.id);
	assert.equal(ids.indexOf('estimators'), ids.indexOf('analyze') + 1);
	for (const { href } of ESTIMATORS) assert.equal(activeSection(href), 'estimators');
	assert.equal(activeSection('/analyze/cash-flow'), 'analyze');
});
