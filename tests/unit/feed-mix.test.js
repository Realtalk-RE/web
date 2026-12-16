import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOOL_CARD_EVERY, mixFeed } from '../../src/lib/home/feedMix.js';
import { dealToFeeds } from '../../src/lib/home/feedLayout.js';

const list = (prefix, count) => Array.from({ length: count }, (_, i) => ({ id: `${prefix}${i}` }));
const kinds = (items) => items.map((item) => item.kind);

test('stories, posts and videos alternate in a steady pattern', () => {
	const mixed = mixFeed({ stories: list('s', 4), posts: list('p', 4), videos: list('v', 2) });
	assert.deepEqual(kinds(mixed).slice(0, 5), ['story', 'post', 'story', 'post', 'video']);
});

test('a kind that runs out is replaced by the others, and nothing is lost', () => {
	const mixed = mixFeed({ stories: list('s', 6), posts: list('p', 1), videos: [] });
	assert.equal(mixed.length, 7);
	assert.equal(mixed.filter((item) => item.kind === 'story').length, 6);
	assert.equal(mixed.filter((item) => item.kind === 'post').length, 1);
});

test('tool cards appear after every run of content and cycle through the list', () => {
	const toolCards = [{ id: 'numbers' }, { id: 'portfolio' }];
	const mixed = mixFeed({
		stories: list('s', 30),
		posts: list('p', 30),
		videos: list('v', 10),
		toolCards
	});
	const toolAt = mixed.map((item, i) => (item.kind === 'tool' ? i : -1)).filter((i) => i >= 0);
	assert.equal(toolAt[0], TOOL_CARD_EVERY);
	assert.equal(toolAt[1] - toolAt[0], TOOL_CARD_EVERY + 1);
	assert.deepEqual(
		toolAt.slice(0, 3).map((i) => mixed[i].data.id),
		['numbers', 'portfolio', 'numbers']
	);
});

test('every item has a unique key, even when tool cards repeat', () => {
	const mixed = mixFeed({
		stories: list('s', 40),
		posts: list('p', 40),
		videos: list('v', 10),
		toolCards: [{ id: 'numbers' }]
	});
	assert.equal(new Set(mixed.map((item) => item.key)).size, mixed.length);
});

test('pinned items go in at their position', () => {
	const mixed = mixFeed({
		stories: list('s', 6),
		posts: list('p', 6),
		pinned: [{ at: 2, kind: 'ad', data: { id: 'guests' } }]
	});
	assert.equal(mixed[2].kind, 'ad');
});

test('with no tool cards chosen, none appear', () => {
	const mixed = mixFeed({ stories: list('s', 20), posts: list('p', 20) });
	assert.ok(!kinds(mixed).includes('tool'));
});

test('each of three feeds gets a mix of kinds, not one kind each', () => {
	const mixed = mixFeed({
		stories: list('s', 40),
		posts: list('p', 40),
		videos: list('v', 10),
		toolCards: [{ id: 'numbers' }, { id: 'portfolio' }]
	});
	for (const feed of dealToFeeds(mixed, 3)) {
		const present = new Set(kinds(feed.slice(0, 12)));
		assert.ok(present.has('story') && present.has('post'));
	}
});
