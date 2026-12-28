import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forumContext, trendingTopic, withFollowed } from '../../src/lib/forums/wall.js';

const NOW = Date.parse('2026-12-16T00:00:00Z');
const post = (id, extra = {}) => ({
	id,
	category: 'general',
	createdAt: '2026-12-15T00:00:00Z',
	likes: 0,
	bulls: 0,
	bears: 0,
	comments: 0,
	reposts: 0,
	shares: 0,
	...extra
});

test('the busiest recent forum post is the trending topic', () => {
	const posts = [post('quiet', { likes: 3 }), post('busy', { likes: 20, comments: 15 })];
	assert.equal(trendingTopic(posts, NOW).id, 'busy');
});

test('sample posts, replies, story comments, old posts and quiet posts never trend', () => {
	const busy = { likes: 50, comments: 50 };
	const posts = [
		post('sample', { ...busy, mock: true }),
		post('reply', { ...busy, parentId: 'x' }),
		post('comment', { ...busy, articleId: 'x' }),
		post('old', { ...busy, createdAt: '2026-12-01T00:00:00Z' }),
		post('quiet', { likes: 2 })
	];
	assert.equal(trendingTopic(posts, NOW), null);
});

test('followed posts are added once, ahead of the rest', () => {
	const merged = withFollowed([post('a'), post('b')], [post('b', { following: true }), post('c')]);
	assert.deepEqual(
		merged.map((p) => p.id),
		['b', 'c', 'a']
	);
	assert.equal(merged[0].following, true);
});

test('a post says which forum it is in and why it is in the feed', () => {
	assert.equal(forumContext(post('a'), { trending: true }).text, 'Trending in');
	assert.equal(forumContext(post('a', { following: true })).text, 'You follow ·');
	assert.equal(forumContext(post('a')).text, undefined);
	assert.match(forumContext(post('a')).href, /^\/forums\?forum=/);
	assert.equal(forumContext(post('a', { parentId: 'x' })), undefined);
});
