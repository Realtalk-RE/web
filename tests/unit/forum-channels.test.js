import { test } from 'node:test';
import assert from 'node:assert/strict';

const channels = await import('../../src/lib/forums/channels.js');
const { FORUMS, FORUM_GROUPS, forumOf, forumStats, forumById } = channels;

test('every forum has a unique id, a label and a one-line blurb', () => {
	const ids = FORUMS.map((f) => f.id);
	assert.equal(new Set(ids).size, ids.length);
	for (const f of FORUMS) assert.ok(f.label && f.blurb, f.id);
	assert.equal(FORUM_GROUPS.length, 5);
});

test('the Dec 10 channel ids are all kept', () => {
	for (const id of [
		'general',
		'financing',
		'ask-seeing-greene',
		'house-hacking',
		'brrrr',
		'long-distance',
		'short-and-mid-term-rentals',
		'multifamily-and-commercial',
		'contractor-bids',
		'analyze-my-deal',
		'just-closed'
	])
		assert.ok(forumById(id), id);
});

test('old property-type posts land in the matching forum', () => {
	assert.equal(forumOf({ category: 'fixers' }), 'flips-and-fixers');
	assert.equal(forumOf({ category: 'single-family' }), 'general');
	assert.equal(forumOf({ category: 'land' }), 'land-and-new-builds');
	assert.equal(
		forumOf({ category: 'multifamily', embed: { kind: 'calculation' } }),
		'analyze-my-deal'
	);
	assert.equal(forumOf({ category: 'brrrr', embed: { kind: 'calculation' } }), 'brrrr');
});

test('stats count posts and keep the latest time per forum', () => {
	const stats = forumStats([
		{ category: 'brrrr', createdAt: '2026-12-01T00:00:00Z' },
		{ category: 'brrrr', createdAt: '2026-12-05T00:00:00Z' }
	]);
	assert.deepEqual(stats.brrrr, { count: 2, latest: '2026-12-05T00:00:00Z' });
	assert.equal(stats.taxes.count, 0);
});

test('until the server knows forum ids, posts go out under an old category', () => {
	const { serverCategory } = channels;
	assert.equal(serverCategory('flips-and-fixers', 'single-family'), 'fixers');
	assert.equal(serverCategory('short-and-mid-term-rentals'), 'short-term');
	assert.equal(serverCategory('taxes', 'multifamily'), 'multifamily');
	assert.equal(serverCategory('taxes', 'taxes'), 'single-family');
	assert.equal(forumOf({ category: serverCategory('land-and-new-builds') }), 'land-and-new-builds');
});
