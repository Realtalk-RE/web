import test from 'node:test';
import assert from 'node:assert/strict';
import {
	BEATS,
	HOME,
	LAST_BEAT,
	afterBeat,
	numbersFor
} from '../../src/lib/onboarding/introScene.js';

test('the intro goes from the news to the map to the numbers to the owners, then starts over', () => {
	assert.deepEqual(
		BEATS.map((beat) => beat.id),
		['news', 'map', 'numbers', 'owners']
	);
	assert.equal(afterBeat(0), 1);
	assert.equal(afterBeat(LAST_BEAT), 0);
});

test('the example numbers add up', () => {
	const { lines, left } = numbersFor(HOME);
	assert.deepEqual(lines, [
		{ label: 'Rent', value: '+$2,700' },
		{ label: 'Mortgage', value: '−$1,370' },
		{ label: 'Other costs', value: '−$980' }
	]);
	assert.equal(left, '$350');
});
