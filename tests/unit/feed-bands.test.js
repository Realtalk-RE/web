import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bandsOf } from '../../src/lib/home/feedBands.js';

const items = (count) => Array.from({ length: count }, (_, i) => i);

test('bands run one, two, three columns and repeat', () => {
	assert.deepEqual(
		bandsOf(items(12)).map((band) => band.length),
		[1, 2, 3, 1, 2, 3]
	);
});

test('the last band keeps whatever is left', () => {
	assert.deepEqual(
		bandsOf(items(4)).map((band) => band.length),
		[1, 2, 1]
	);
});

test('every item appears once, in order', () => {
	assert.deepEqual(bandsOf(items(10)).flat(), items(10));
});

test('no items make no bands', () => {
	assert.deepEqual(bandsOf([]), []);
});
