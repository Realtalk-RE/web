import test from 'node:test';
import assert from 'node:assert/strict';
import { savedTitle } from '../../src/lib/forums/savedTitle.js';

test('a saved post is titled with its own words on one line', () => {
	assert.equal(savedTitle({ body: 'New roof\n\nis on.', handle: 'beth' }), 'New roof is on.');
});

test('a long post is cut short in the saved list', () => {
	const title = savedTitle({ body: 'word '.repeat(60), handle: 'beth' });
	assert.ok(title.length <= 91 && title.endsWith('…'));
});

test('a post with no words is saved under its author', () => {
	assert.equal(savedTitle({ body: '', handle: 'beth' }), 'Post by beth');
});
