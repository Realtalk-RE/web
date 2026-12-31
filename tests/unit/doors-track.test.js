import './support/stubClerk.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { blankDraft, houseFrom } from '../../src/lib/doors/record.js';

const { addDay, changeStarts, monthChange } = await import('../../src/lib/doors/track.js');

const DAY = 86_400_000;
const NOW = Date.parse('2026-12-30T12:00:00Z');
const ago = (days) => new Date(NOW - days * DAY).toISOString().slice(0, 10);

const house = (id, value, rent) => ({
	...houseFrom({
		...blankDraft(),
		address: id,
		city: 'Mesa, AZ',
		value: String(value),
		paid: '100000',
		rent: String(rent),
		tax: '0',
		insurance: '0',
		hasLoan: 'no'
	}),
	id
});
const cash = (home) => monthChange({ houses: [home], now: NOW }).cashFlow;

test('equity and cash flow compare with the last day saved 30 or more days ago', () => {
	const [then] = addDay([], [house('a', 200000, 1000)], NOW - 40 * DAY);
	const days = [then, ...addDay([], [house('a', 250000, 1500)], NOW - 5 * DAY)];
	const change = monthChange({ houses: [house('a', 210000, 1000)], days, now: NOW });
	assert.deepEqual(change, { equity: 10000, cashFlow: 0 });
});

test('a home added since then is not counted as an increase', () => {
	const days = addDay([], [house('a', 200000, 1000)], NOW - 31 * DAY);
	const houses = [house('a', 200000, 1000), house('new', 900000, 5000)];
	assert.deepEqual(monthChange({ houses, days, now: NOW }), { equity: 0, cashFlow: 0 });
});

test('with nothing saved, equity uses past values and cash flow stays unknown', () => {
	const home = house('a', 210000, 1000);
	const properties = [
		{
			id: 'a',
			history: [
				{ date: ago(60), value: 190000 },
				{ date: ago(33), value: 200000 },
				{ date: ago(2), value: 209000 }
			]
		}
	];
	assert.equal(monthChange({ houses: [home], properties, now: NOW }).equity, 10000);
	assert.equal(cash(home), null);
});

test('one entry a day is kept, back to the last one that is 30 days old', () => {
	let days = [];
	for (const back of [70, 45, 10, 0, 0]) days = addDay(days, [house('a', 1, 1)], NOW - back * DAY);
	assert.deepEqual(
		days.map((day) => day.date),
		[ago(45), ago(10), ago(0)]
	);
	assert.equal(changeStarts(days.slice(1), [{ id: 'a' }], NOW), Date.parse(ago(-20)));
});
