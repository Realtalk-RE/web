import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	applyFilters,
	belongsIn,
	DEFAULT_KINDS,
	filtersFor,
	isKind,
	kindItems,
	KINDS
} from '../../src/lib/home/feedKinds.js';
import { withKind } from '../../src/lib/home/feedLayout.js';

const post = (id, extra = {}) => ({ id, createdAt: '2026-12-20T00:00:00Z', ...extra });
const property = { embed: { kind: 'property' } };
const calculation = { embed: { kind: 'calculation' } };
const keys = (items) => items.map((item) => item.key);

test('the feed opens on For you, Following and Deals', () => {
	assert.deepEqual(DEFAULT_KINDS, ['for-you', 'following', 'deals']);
	assert.ok(DEFAULT_KINDS.every(isKind));
	assert.equal(new Set(KINDS.map((kind) => kind.id)).size, KINDS.length);
	assert.ok(KINDS.every((kind) => kind.label && kind.icon));
	assert.ok(!isKind('nope'));
});

test('picking a feed another column shows swaps the two', () => {
	assert.deepEqual(withKind(DEFAULT_KINDS, 0, 'deals'), ['deals', 'following', 'for-you']);
	assert.deepEqual(withKind(DEFAULT_KINDS, 1, 'rates'), ['for-you', 'rates', 'deals']);
	assert.deepEqual(withKind(DEFAULT_KINDS, 2, 'deals'), DEFAULT_KINDS);
});

test('Following holds people the member follows, newest first', () => {
	const posts = [
		post('stranger'),
		post('older', { following: true, createdAt: '2026-12-18T00:00:00Z' }),
		post('newer', { following: true, createdAt: '2026-12-19T00:00:00Z' })
	];
	assert.deepEqual(keys(kindItems('following', { posts })), ['post:newer', 'post:older']);
});

test('Deals holds posts with a home, deal math or a poll', () => {
	const posts = [post('talk'), post('home', property), post('poll', { poll: { options: [] } })];
	assert.deepEqual(keys(kindItems('deals', { posts })), ['post:home', 'post:poll']);
	assert.ok(belongsIn('for-you', posts[0]));
	assert.ok(!belongsIn('deals', posts[0]));
	assert.ok(!belongsIn('news', posts[1]));
});

test('a topic feed holds only that topic, with its own cards on top', () => {
	const stories = [
		{ id: 1, topicLabel: 'Rates' },
		{ id: 2, topicLabel: 'Market' }
	];
	const rates = { kind: 'rates', key: 'rates:today' };
	assert.deepEqual(keys(kindItems('rates', { stories, extras: { rates: [rates, null] } })), [
		'rates:today',
		'story:1'
	]);
	assert.equal(kindItems('news', { stories }).length, 2);
});

test('turning a filter off hides only its posts', () => {
	const items = kindItems('deals', { posts: [post('home', property), post('math', calculation)] });
	assert.deepEqual(keys(applyFilters('deals', items, ['homes'])), ['post:math']);
	assert.equal(applyFilters('deals', items, []).length, 2);
	assert.deepEqual(filtersFor('podcasts'), []);
});
