import test from 'node:test';
import assert from 'node:assert/strict';
import { socialLinks } from '../../src/lib/forums/socials.js';
import { FOUNDER, withFounder } from '../../src/lib/people/founder.js';

test('David’s profile fills only what his account leaves blank, and no one else’s changes', () => {
	const blank = withFounder({ handle: 'david', bio: '', x: '' });
	assert.equal(blank.bio, FOUNDER.bio);
	assert.deepEqual(
		socialLinks(blank).map((link) => link.id),
		['instagram', 'linkedin', 'x', 'youtube']
	);
	assert.equal(withFounder({ handle: 'david', bio: 'Mine' }).bio, 'Mine');
	const second = withFounder({ handle: 'davidgreene24', bio: '' });
	assert.equal(second.handle, 'davidgreene24');
	assert.equal(second.bio, FOUNDER.bio);
	const other = { handle: 'david_5238', bio: '' };
	assert.equal(withFounder(other), other);
});
