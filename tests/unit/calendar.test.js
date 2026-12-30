import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, addMonths, monthOf, pickDay } from '../../src/lib/components/Calendar/dates.js';

test('the first pick starts a range and a later pick ends it', () => {
	const first = pickDay({ start: '', end: '' }, '2026-11-17');
	assert.deepEqual(first, { start: '2026-11-17', end: '' });
	assert.deepEqual(pickDay(first, '2026-11-24'), { start: '2026-11-17', end: '2026-11-24' });
});

test('an earlier second pick moves the start', () => {
	assert.deepEqual(pickDay({ start: '2026-11-17', end: '' }, '2026-11-12'), {
		start: '2026-11-12',
		end: ''
	});
});

test('picking after a full range starts over', () => {
	assert.deepEqual(pickDay({ start: '2026-11-17', end: '2026-11-24' }, '2026-11-20'), {
		start: '2026-11-20',
		end: ''
	});
});

test('days and months roll over year ends and leap days', () => {
	assert.equal(addDays('2026-12-31', 1), '2027-01-01');
	assert.equal(addDays('2028-02-28', 1), '2028-02-29');
	assert.equal(addMonths('2026-12', 1), '2027-01');
	assert.equal(addMonths('2027-01', -1), '2026-12');
});

test('a month knows its weekday offset and length', () => {
	const month = monthOf('2026-12');
	assert.equal(month.name, 'December 2026');
	assert.equal(month.lead, 2);
	assert.equal(month.days.length, 31);
});
