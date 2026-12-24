import { test } from 'node:test';
import assert from 'node:assert/strict';

const { liveLines, mergePosts, postsByCity, snippet, unseenPosts } =
	await import('../../src/lib/live/live.js');
const { firstUnseen, MAX_CIRCLES, stepStory, storyGroups } =
	await import('../../src/lib/home/stories.js');
const { tickerItems, MEMBER_POSTS } = await import('../../src/lib/ticker/tickerItems.js');

const NOW = Date.parse('2026-12-24T12:00:00Z');
const HOUR = 3600000;
const post = (id, handle, hoursAgo, more = {}) => ({
	id,
	handle,
	body: `Post ${id}`,
	createdAt: new Date(NOW - hoursAgo * HOUR).toISOString(),
	...more
});

test('the live feed reads newest first and can show only questions or thoughts', () => {
	const posts = [
		post('a', 'ann', 1, { body: 'Is 7% a good cap rate?' }),
		post('b', 'bob', 2, { body: 'Closed today.' })
	];
	const ids = (show) => liveLines(posts, show).map((p) => p.id);
	assert.deepEqual(ids('all'), ['a', 'b']);
	assert.deepEqual(ids('questions'), ['a']);
	assert.deepEqual(ids('thoughts'), ['b']);
});

test('merging keeps one copy of each post, the newer copy, newest first', () => {
	const merged = mergePosts(
		[post('a', 'ann', 3), post('b', 'bob', 1)],
		[post('a', 'ann', 3, { likes: 9 }), post('c', 'cat', 2)]
	);
	assert.deepEqual(
		merged.map((p) => p.id),
		['b', 'c', 'a']
	);
	assert.equal(merged[2].likes, 9);
});

test('only real posts that are not on the page yet count as new', () => {
	const posts = [post('a', 'ann', 1), post('b', 'bob', 1), post('m', 'sample', 1, { mock: true })];
	assert.deepEqual(
		unseenPosts(posts, [posts[0]]).map((p) => p.id),
		['b']
	);
});

test('posts are grouped by city from a name or a market code, and unknown places are left out', () => {
	const cities = postsByCity([
		post('a', 'ann', 1, { cityLabel: 'PHX' }),
		post('b', 'bob', 1, { cityLabel: 'Phoenix, AZ' }),
		post('c', 'cat', 1, { cityLabel: 'Nowhere At All' }),
		post('d', 'dan', 1)
	]);
	assert.deepEqual([...cities.keys()], ['Phoenix, AZ']);
	assert.equal(cities.get('Phoenix, AZ').length, 2);
});

test('a long post is cut at a word', () => {
	assert.equal(snippet('one two three four', 10), 'one two…');
	assert.equal(snippet('short\n one', 10), 'short one');
});

test('stories keep a week of posts, one circle a member, with mine and unseen ones first', () => {
	const posts = [
		post('a1', 'ann', 1),
		post('a2', 'ann', 5),
		post('b', 'bob', 2),
		post('me', 'dave', 90, { mine: true }),
		post('old', 'cat', 24 * 8),
		post('r', 'dan', 1, { parentId: 'a1' })
	];
	const groups = storyGroups(posts, { now: NOW, seen: new Set(['a1', 'a2']) });
	assert.deepEqual(
		groups.map((g) => g.handle),
		['dave', 'bob', 'ann']
	);
	assert.deepEqual(
		groups[2].posts.map((p) => p.id),
		['a2', 'a1']
	);
	assert.equal(firstUnseen(groups[2], new Set(['a2'])), 1);
	const many = Array.from({ length: 40 }, (_, i) => post(`p${i}`, `u${i}`, 1));
	assert.equal(storyGroups(many, { now: NOW }).length, MAX_CIRCLES);
});

test('stepping moves through a member, then to the next one, and ends after the last', () => {
	const groups = storyGroups([post('a1', 'ann', 3), post('a2', 'ann', 1), post('b', 'bob', 2)], {
		now: NOW
	});
	assert.deepEqual(stepStory(groups, { handle: 'ann', index: 0 }, 1), { handle: 'ann', index: 1 });
	assert.deepEqual(stepStory(groups, { handle: 'ann', index: 1 }, 1), { handle: 'bob', index: 0 });
	assert.deepEqual(stepStory(groups, { handle: 'bob', index: 0 }, -1), {
		handle: 'ann',
		index: 1
	});
	assert.equal(stepStory(groups, { handle: 'bob', index: 0 }, 1), null);
});

test('the ticker carries a few member posts that open their thread', () => {
	const posts = Array.from({ length: 9 }, (_, i) => post(`p${i}`, `u${i}`, i));
	const members = tickerItems({ posts, now: NOW }).filter((item) => item.id.startsWith('post-'));
	assert.equal(members.length, MEMBER_POSTS);
	assert.equal(members[0].href, '/forums/p0');
	assert.equal(members[0].label, 'u0');
});
