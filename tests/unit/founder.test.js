import test from 'node:test';
import assert from 'node:assert/strict';
import { FOUNDER, withFounder } from '../../src/lib/people/founder.js';

test('David’s profile fills only what his account leaves blank, and no one else’s changes', () => {
	const blank = withFounder({ handle: 'david', bio: '', x: '' });
	assert.equal(blank.bio, FOUNDER.bio);
	assert.equal(blank.x, 'davidgreene24');
	assert.equal(withFounder({ handle: 'david', bio: 'Mine' }).bio, 'Mine');
	const other = { handle: 'david_5238', bio: '' };
	assert.equal(withFounder(other), other);
});
