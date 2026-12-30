import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateFor, verdictFor } from '#lib/estimators/estimate.js';
import { homeFacts, homeName, withEstimate, withoutHome } from '#lib/estimators/homes.js';
import { placeIn } from '#lib/estimators/places.js';
import {
	REPAIRS,
	addJobs,
	quantityOf,
	quantityText,
	readRepairs,
	repairBid
} from '#lib/estimators/repairs.js';

const area = {
	label: 'Columbus, OH',
	state: 'OH',
	perSqft: 200,
	pricesAsOf: '2026-11',
	valueByBeds: [100000, 200000, 260000, 300000, 400000],
	valuesAsOf: '2026-10',
	rents: [900, 1000, 1200, 1500, 1800],
	rentYear: 2027,
	taxRate: 1.2,
	labor: { index: 100, name: 'Columbus, OH' },
	change: { rent: 0.05, value: -0.02 }
};
const home = { kind: 'house', beds: 3, sqft: 1500 };

test('rent follows bedrooms, and an exact address estimate wins', () => {
	const rent = estimateFor('rent', { area, home });
	assert.equal(rent.amount, 1500);
	assert.deepEqual([rent.low, rent.high], [1350, 1650]);
	assert.equal(rent.change.amount, 70);
	const exact = estimateFor('rent', { area, home, lookup: { rentEstimate: 1875 } });
	assert.equal(exact.amount, 1875);
});

test('home value is the middle of the size and bedroom numbers', () => {
	assert.equal(estimateFor('value', { area, home }).amount, 280000);
	assert.equal(estimateFor('value', { area: { ...area, perSqft: 0 }, home }).amount, 260000);
});

test('expenses use the home’s own saved rent and value', () => {
	const typical = estimateFor('expenses', { area, home });
	const own = estimateFor('expenses', { area, home, known: { rent: 3000, value: 600000 } });
	assert.ok(own.amount > typical.amount * 1.9);
	const total = typical.lines.reduce((sum, line) => sum + line.amount, 0);
	assert.ok(Math.abs(total - typical.amount) <= 5);
});

test('without a city only repairs can be estimated', () => {
	for (const type of ['rent', 'value', 'expenses'])
		assert.equal(estimateFor(type, { area: null, home }), null);
	assert.ok(estimateFor('repairs', { area: null, home, jobs: [{ id: 'roof' }] }).amount > 0);
	assert.equal(estimateFor('repairs', { area, home, jobs: [] }), null);
});

test('every repair costs something and costs more when there is more of it', () => {
	for (const { id, by } of REPAIRS) {
		const qty = quantityOf({ id }, 1500);
		const one = repairBid([{ id, qty }], 1500).total;
		const more = repairBid([{ id, qty: qty + by * 20 }], 1500).total;
		assert.ok(one > 0 && more > one, id);
	}
});

test('typed repairs become jobs with their counts', () => {
	assert.deepEqual(readRepairs('New roof, two bathrooms, paint'), {
		jobs: [
			{ id: 'roof', qty: undefined },
			{ id: 'bathroom', qty: 2 },
			{ id: 'inside', qty: undefined }
		],
		unknown: []
	});
	assert.deepEqual(
		readRepairs('heating and cooling, paint the outside and 1,200 sq ft of floors').jobs,
		[
			{ id: 'hvac', qty: undefined },
			{ id: 'outside', qty: undefined },
			{ id: 'floors', qty: 1200 }
		]
	);
	assert.deepEqual(readRepairs('a hot tub').unknown, ['a hot tub']);
	assert.deepEqual(readRepairs('new water heater').jobs, [{ id: 'waterHeater', qty: undefined }]);
});

test('adding a job twice keeps one row, with the newest count', () => {
	const jobs = addJobs([{ id: 'bathroom' }], [{ id: 'bathroom', qty: 2 }, { id: 'roof' }]);
	assert.deepEqual(jobs, [{ id: 'bathroom', qty: 2 }, { id: 'roof' }]);
	assert.equal(quantityText('bathroom', 2), '2 bathrooms');
	assert.equal(quantityText('floors', 1200), '1,200 sq ft');
});

test('a second estimate lands on the same home, and a redo replaces the first', () => {
	const facts = { ...home, address: '613 Park Ave, Columbus, OH 43201', city: 'Columbus, OH' };
	const save = (homes, entry) => withEstimate(homes, { id: 'new', at: 'now', facts, ...entry });
	let homes = save([], { type: 'rent', estimate: { amount: 1500 }, id: 'one' });
	homes = save(homes, { type: 'value', estimate: { amount: 280000 } });
	homes = save(homes, { type: 'rent', estimate: { amount: 1600 }, homeId: 'one' });
	assert.equal(homes.length, 1);
	assert.equal(homes[0].id, 'one');
	assert.equal(homes[0].estimates.rent.amount, 1600);
	assert.equal(homes[0].estimates.value.amount, 280000);
	assert.equal(homeName(homes[0]), '613 Park Ave');
	assert.equal(homeFacts(homes[0]), '3 bd · 1,500 sq ft · Columbus');
	assert.deepEqual(withoutHome(homes, 'one'), []);
});

test('a multi-family home is named in full', () => {
	assert.equal(homeName({ beds: 4, kind: 'multi' }), '4-bedroom multi-family home');
});

test('two homes without addresses stay two homes', () => {
	const entry = { facts: { ...home, address: '' }, type: 'rent', estimate: { amount: 1 }, at: '' };
	const homes = withEstimate(withEstimate([], { ...entry, id: 'a' }), { ...entry, id: 'b' });
	assert.equal(homes.length, 2);
	assert.equal(homeName(homes[0]), '3-bedroom house');
});

test('the line under a home says what is left or what to add', () => {
	const amounts = (all) =>
		Object.fromEntries(Object.entries(all).map(([id, amount]) => [id, { amount }]));
	assert.equal(
		verdictFor(amounts({ rent: 1875, expenses: 610 })).text,
		'Leaves about $1,265 a month before the loan payment.'
	);
	assert.equal(verdictFor(amounts({ rent: 500, expenses: 610 })).tone, 'down');
	assert.equal(
		verdictFor(amounts({ repairs: 36720 })).text,
		'Add home value to see if the repairs are worth it.'
	);
});

test('an address gives a ZIP code or a city', () => {
	assert.equal(placeIn('613 Park Ave, Columbus, OH 43201'), '43201');
	assert.equal(placeIn('613 Park Ave, Columbus, OH'), 'Columbus, OH');
	assert.equal(placeIn('613 Park Ave'), '');
});
