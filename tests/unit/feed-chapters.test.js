import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	buildColumns,
	chapterFeeds,
	fedWatch,
	foldColumns,
	hotMarkets,
	rankPosts,
	storyLean,
	weaveColumns,
	CHAPTER_SIZES
} from '../../src/lib/home/feedChapters.js';

const card = (kind, data) => ({ key: `${kind}:${data.id}`, kind, data });
const story = (id, headline, topicLabel = 'Local') => card('story', { id, headline, topicLabel });
const post = (id, extra = {}) =>
	card('post', { id, likes: 0, comments: 0, createdAt: '2026-12-15T00:00:00Z', ...extra });

test('market news goes left and fun news goes right', () => {
	assert.equal(storyLean({ headline: 'Fed holds rates steady', topicLabel: 'Local' }), 'market');
	assert.equal(storyLean({ headline: 'City bans new Airbnb permits' }), 'market');
	assert.equal(storyLean({ headline: 'Anything', topicLabel: 'Policy' }), 'market');
	assert.equal(storyLean({ headline: 'Kim Kardashian buys a mansion' }), 'fun');
	assert.equal(
		storyLean({ headline: '$14 Million Tahoe Compound Comes With a Skate Park' }),
		'fun'
	);
	assert.equal(storyLean({ headline: 'Realtors name new presidents' }), 'fun');
});

test('each column takes its next pick, falling back when a queue runs out', () => {
	const columns = weaveColumns({ a: [1, 2], b: ['x', 'y'] }, [[['a', 'b']], ['b'], [['b', 'a']]]);
	assert.deepEqual(columns, [[1, 2], ['x'], ['y']]);
});

test('every column carries news, each with its own lean', () => {
	const stories = [
		story(1, 'Mortgage rates jump'),
		story(2, 'Fed holds rates'),
		story(3, 'City bans new Airbnb permits'),
		story(4, 'Celebrity mansion lists'),
		story(5, 'Realtors name new presidents'),
		story(6, 'Phoenix home sales roundup')
	];
	const posts = Array.from({ length: 6 }, (_, n) => post(`p${n}`));
	const [left, middle, right] = buildColumns({
		stories,
		posts,
		videos: [card('video', { id: 'v1' }), card('video', { id: 'v2' })],
		interests: { cities: ['phoenix-az'] }
	});
	for (const column of [left, middle, right]) {
		assert.ok(column.some((i) => i.kind === 'story'));
		assert.ok(column.some((i) => i.kind !== 'story'));
	}
	assert.equal(left.find((i) => i.kind === 'story').key, 'story:1');
	assert.equal(middle.find((i) => i.kind === 'story').key, 'story:6');
	assert.equal(right.find((i) => i.kind === 'story').key, 'story:4');
});

test('fewer screens fold the columns together', () => {
	const cols = [['l1', 'l2'], ['m1'], ['r1', 'r2']];
	assert.deepEqual(foldColumns(cols, 3), cols);
	assert.deepEqual(foldColumns(cols, 2), [
		['l1', 'l2', 'r1'],
		['m1', 'r2']
	]);
	assert.deepEqual(foldColumns(cols, 1), [['l1', 'm1', 'r1', 'l2', 'r2']]);
});

test('on two screens the third column is split across both, one item in every three', () => {
	const left = ['l1', 'l2', 'l3', 'l4', 'l5', 'l6'];
	const middle = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'];
	const right = ['r1', 'r2', 'r3', 'r4', 'r5', 'r6'];
	const [a, b] = foldColumns([left, middle, right], 2);
	assert.deepEqual(a, ['l1', 'l2', 'r1', 'l3', 'l4', 'r3', 'l5', 'l6', 'r5']);
	assert.deepEqual(b, ['m1', 'm2', 'r2', 'm3', 'm4', 'r4', 'm5', 'm6', 'r6']);
	assert.equal(a.length, b.length);
});

test('posts from the member’s cities and busy posts rank first', () => {
	const now = Date.parse('2026-12-16T00:00:00Z');
	const posts = [
		{ id: 'quiet', likes: 0, comments: 0, createdAt: '2026-12-15T00:00:00Z', cityLabel: 'Ohio' },
		{ id: 'busy', likes: 40, comments: 20, createdAt: '2026-12-15T00:00:00Z', cityLabel: 'Ohio' },
		{
			id: 'home',
			likes: 0,
			comments: 0,
			createdAt: '2026-12-15T00:00:00Z',
			cityLabel: 'Phoenix, AZ'
		}
	];
	assert.equal(rankPosts(posts, {}, now)[0].id, 'busy');
	assert.equal(rankPosts(posts, { cities: ['phoenix'] }, now)[1].id, 'home');
});

test('hot markets lead with the fastest rent growth, the member’s cities first', () => {
	const profiles = {
		A: { code: 'A', name: 'Austin', rent_growth_1y: 1 },
		B: { code: 'B', name: 'Boise', rent_growth_1y: 4 },
		C: { code: 'C', name: 'Cleveland', rent_growth_1y: 2 }
	};
	assert.deepEqual(
		hotMarkets(profiles).map((m) => m.code),
		['B', 'C', 'A']
	);
	assert.equal(hotMarkets(profiles, { cities: ['austin-tx'] })[0].code, 'A');
});

test('feeds split into chapters with the rest in the last one', () => {
	const feed = Array.from({ length: 30 }, (_, n) => n);
	const chapters = chapterFeeds([feed, feed.slice(0, 5), []]);
	assert.equal(chapters.length, CHAPTER_SIZES.length + 1);
	assert.deepEqual(
		chapters.map((c) => c[0].length),
		[10, 20]
	);
});

test('an empty feed keeps one chapter', () => {
	assert.equal(chapterFeeds([[], [], []]).length, 1);
});

test('Fed watch counts down to the next rate decision', () => {
	const watch = fedWatch(new Date(2026, 11, 15));
	assert.equal(watch.days, 43);
	assert.equal(watch.decision, 'Wed, Jan 27');
	assert.equal(watch.meeting, 'Jan 26–27');
	assert.equal(watch.after, 'Mar 17');
});

test('Fed watch skips the October strategy meeting', () => {
	const watch = fedWatch(new Date(2027, 9, 1));
	assert.equal(watch.decision, 'Wed, Nov 17');
});

test('David’s X posts lean by topic: markets left, the member’s cities middle, life right', () => {
	const post = (id, text) => card('x', { id, text });
	const [left, middle, right] = buildColumns({
		xPosts: [
			post('fed', 'The Fed held rates again. Here is what it means for mortgage payments.'),
			post('phx', 'Just toured three rentals in Phoenix this morning.'),
			post('gym', 'Leg day with the crew before the show.')
		],
		interests: { cities: ['phoenix'] }
	});
	const where = (key) =>
		[left, middle, right].findIndex((column) => column.some((item) => item.key === key));
	assert.equal(where('x:fed'), 0);
	assert.equal(where('x:phx'), 1);
	assert.equal(where('x:gym'), 2);
});
