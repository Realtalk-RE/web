import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	balanceEnds,
	buildColumns,
	fedWatch,
	foldColumns,
	hotMarkets,
	leadWith,
	leadsOf,
	rankPosts,
	roughHeight,
	storyLean,
	weaveColumns
} from '../../src/lib/home/feedChapters.js';
import { loadFedRate } from '../../src/lib/news/fed.js';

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

test('Fed watch sits in the left column after the first two stories', () => {
	const stories = [story(1, 'Mortgage rates jump'), story(2, 'Fed holds rates')];
	const [left, middle, right] = buildColumns({
		stories: [...stories, story(3, 'Celebrity mansion lists'), story(4, 'Home sales rise')],
		posts: [post('a'), post('b'), post('c')],
		fed: card('fed', { id: 'next' })
	});
	assert.equal(left[2].kind, 'fed');
	assert.ok(![...middle, ...right].some((item) => item.kind === 'fed'));
});

test('columns end near each other, keep their first items and lose nothing', () => {
	const deals = (name) =>
		Array.from({ length: 20 }, (_, n) => post(`${name}${n}`, { embed: { kind: 'property' } }));
	const talk = Array.from({ length: 20 }, (_, n) => post(`talk${n}`));
	const columns = [deals('left'), talk, deals('right')];
	const balanced = balanceEnds(columns);
	const heights = balanced.map((items) => items.reduce((sum, i) => sum + roughHeight(i), 0));
	assert.ok(Math.max(...heights) - Math.min(...heights) <= roughHeight(columns[0][0]));
	balanced.forEach((items, index) =>
		assert.deepEqual(items.slice(0, 10), columns[index].slice(0, 10))
	);
	assert.deepEqual(
		balanced
			.flat()
			.map((i) => i.key)
			.sort(),
		columns
			.flat()
			.map((i) => i.key)
			.sort()
	);
	assert.deepEqual(balanceEnds([[], [], []]), [[], [], []]);
});

test('Fed watch counts down to the next rate decision', () => {
	const watch = fedWatch(new Date(2026, 11, 15));
	assert.equal(watch.days, 43);
	assert.equal(watch.decision, 'Wed, Jan 27');
});

test('Fed watch only shows in the two weeks before a decision', () => {
	assert.equal(fedWatch(new Date(2026, 11, 21)).soon, false);
	assert.equal(fedWatch(new Date(2027, 0, 13)).soon, true);
	assert.equal(fedWatch(new Date(2027, 0, 27)).soon, true);
});

test('the Fed rate comes from the live feed and is blank when it fails', async () => {
	const ok = async () => ({ ok: true, json: async () => ({ range: '4.00%–4.25%' }) });
	const down = async () => ({ ok: false });
	assert.equal(await loadFedRate(ok), '4.00%–4.25%');
	assert.equal(await loadFedRate(down), '');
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

test('on one feed, Fed Watch comes right after the first two cards', () => {
	const at = (kind, id) => ({ key: `${kind}:${id}`, kind });
	const cols = [
		[at('story', 1), at('story', 2), at('story', 3), at('fed', 'next')],
		[at('post', 1), at('post', 2)],
		[at('video', 1)]
	];
	const [only] = foldColumns(cols, 1);
	assert.equal(only[2].kind, 'fed');
	assert.equal(only.length, 7);
});

test('on one feed, Fed Watch moves down to third when it would come first', () => {
	const at = (kind, id) => ({ key: `${kind}:${id}`, kind });
	const [only] = foldColumns(
		[[at('fed', 'next'), at('story', 1)], [at('post', 1)], [at('video', 1)]],
		1
	);
	assert.equal(only[2].kind, 'fed');
	assert.equal(only.length, 4);
});

test('creator posts are shared across all three columns', () => {
	const creators = Array.from({ length: 6 }, (_, n) => card('creator', { id: `c${n}` }));
	const columns = buildColumns({ creators });
	assert.deepEqual(
		columns.map((column) => column.map((item) => item.key)),
		[
			['creator:c0', 'creator:c3'],
			['creator:c1', 'creator:c4'],
			['creator:c2', 'creator:c5']
		]
	);
});

test('each column gets one idea from a book', () => {
	const concepts = Array.from({ length: 3 }, (_, n) => card('concept', { id: `b${n}` }));
	assert.deepEqual(
		buildColumns({ concepts }).map((column) => column.map((item) => item.key)),
		[['concept:b0'], ['concept:b1'], ['concept:b2']]
	);
});

test('the trending topic leads the first column and shows once', () => {
	const posts = [post('a', { likes: 90 }), post('hot', { likes: 40 }), post('b')];
	const columns = buildColumns({
		stories: [story(1, 'Mortgage rates jump')],
		posts,
		topic: { ...posts[1], trending: true }
	});
	assert.equal(columns[0][0].key, 'post:hot');
	assert.equal(columns[0][0].trending, true);
	assert.equal(columns.flat().filter((item) => item.key === 'post:hot').length, 1);
});

test('posts from people the member follows come first, newest on top', () => {
	const columns = buildColumns({
		posts: [
			post('busy', { likes: 500, comments: 90 }),
			post('older', { following: true, createdAt: '2026-12-14T00:00:00Z' }),
			post('newer', { following: true, createdAt: '2026-12-15T00:00:00Z' })
		]
	});
	const [first] = foldColumns(columns, 1);
	assert.equal(first.length, 3);
	const at = (key) => first.findIndex((item) => item.key === key);
	assert.ok(at('post:newer') < at('post:busy') && at('post:older') < at('post:busy'));
});

test('new posts go on top of the first column only, ahead of the trending topic', () => {
	const fresh = { ...post('new'), lead: true };
	const topic = { ...post('hot'), lead: true };
	const columns = leadWith([fresh], [[topic, post('a')], [post('b')]]);
	assert.deepEqual(
		columns.map((column) => column.map((item) => item.key)),
		[['post:new', 'post:hot', 'post:a'], ['post:b']]
	);
	assert.deepEqual(leadsOf(columns[0]), [fresh, topic]);
	assert.deepEqual(leadsOf(columns[1]), []);
});
