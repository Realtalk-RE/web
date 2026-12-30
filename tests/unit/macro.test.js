import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
	BOARDS,
	PERIODS,
	activeMacroPage,
	bigPicture,
	faceOf,
	fedMeetings,
	leaders,
	loadAnswers,
	oddsTrend,
	questionsWith,
	saveAnswers
} from '../../src/lib/macro/macro.js';

const NOW = new Date('2026-12-30T17:00:00Z');

test('each macro address lights up its own page', () => {
	assert.equal(activeMacroPage('/macro'), 'big-picture');
	assert.equal(activeMacroPage('/macro/'), 'big-picture');
	assert.equal(activeMacroPage('/macro/fed-rates'), 'fed-rates');
	assert.equal(activeMacroPage('/map'), '');
});

test('the big picture changes match the ends of each line', () => {
	const [rate, recession] = bigPicture('1y', NOW);
	assert.equal(rate.change, '0.5 points');
	assert.equal(rate.up, false);
	assert.equal(rate.from, 'Dec 2025');
	assert.equal(recession.change, '8 points');
	for (const range of ['3m', '1y', '5y'])
		for (const { points } of bigPicture(range, NOW)) assert.ok(points.length > 2);
});

test('fed meetings show the next dates, count days and drop past ones', () => {
	const meetings = fedMeetings(NOW.getTime());
	assert.deepEqual(
		meetings.map(({ label }) => label),
		['Jan 27', 'Mar 17', 'Apr 28', 'Jun 9']
	);
	assert.equal(meetings[0].away, '28 days away');
	assert.equal(meetings[0].likely.id, 'hold');
	for (const { odds } of meetings)
		assert.equal(
			odds.reduce((sum, { percent }) => sum + percent, 0),
			100
		);
	for (const meeting of meetings)
		assert.equal(oddsTrend(meeting, '1y', NOW).points.at(-1), meeting.likely.percent);
	assert.equal(fedMeetings(Date.parse('2027-02-01T17:00:00Z'))[0].label, 'Mar 17');
	assert.deepEqual(fedMeetings(Date.parse('2040-01-01T00:00:00Z')), []);
});

test('an answer adds one vote and moves the share', () => {
	const [before] = questionsWith({});
	const [yes] = questionsWith({ [before.id]: 'yes' });
	const [no] = questionsWith({ [before.id]: 'no' });
	assert.equal(before.votes, 412);
	assert.equal(before.percent.toFixed(1), '38.1');
	assert.equal(yes.votes, 413);
	assert.ok(yes.percent > before.percent && no.percent < before.percent);
	assert.equal(questionsWith({ [before.id]: 'junk' })[0].votes, 412);
});

test('answers survive a reload and a blocked or broken store', () => {
	const kept = new Map();
	const storage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
	assert.deepEqual(loadAnswers(storage), {});
	assert.equal(saveAnswers(storage, { a: 'yes' }), true);
	assert.deepEqual(loadAnswers(storage), { a: 'yes' });
	assert.deepEqual(loadAnswers({ getItem: () => '{' }), {});
	assert.deepEqual(loadAnswers(undefined), {});
	assert.equal(saveAnswers(undefined, {}), false);
});

test('every board ranks people high to low and each has a face', () => {
	for (const { id } of BOARDS)
		for (const period of PERIODS) {
			const rows = leaders(id, period.id);
			assert.ok(rows.length > 0);
			const values = rows.map(({ score }) => parseInt(score.replaceAll(',', ''), 10));
			assert.deepEqual(
				values,
				values.toSorted((a, b) => b - a)
			);
			for (const row of rows) assert.ok(existsSync(`static${faceOf(row.id)}`));
		}
});

test('searching by name keeps each person at their real rank', () => {
	const [kai] = leaders('calls', 'monthly', ' KAI ');
	assert.equal(kai.rank, 2);
	assert.deepEqual(leaders('calls', 'monthly', 'nobody'), []);
});
