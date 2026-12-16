import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	chaptersFor,
	fedWatch,
	splitStories,
	NEWS_PER_CHAPTER,
	MIN_CHAPTERS
} from '../../src/lib/home/feedChapters.js';

const story = (id, topicLabel) => ({ id: `s${id}`, topicLabel, headline: `Story ${id}` });
const stories = (n, topicLabel) => Array.from({ length: n }, (_, i) => story(i, topicLabel));

test('market, rates and policy stories go to the middle column', () => {
	const { news, market } = splitStories([
		story(1, 'Local'),
		story(2, 'Market'),
		story(3, 'Rates'),
		story(4, 'Policy'),
		story(5, 'Investing')
	]);
	assert.deepEqual(
		news.map((s) => s.id),
		['s1', 's5']
	);
	assert.deepEqual(
		market.map((s) => s.id),
		['s2', 's3', 's4']
	);
});

test('rows alternate three columns and breaks', () => {
	const rows = chaptersFor(stories(25, 'Local'));
	assert.deepEqual(
		rows.map((r) => (r.kind === 'break' ? `${r.id}:${r.span}` : r.kind)),
		['lanes', 'alerts:3', 'lanes', 'fed:2', 'lanes', 'whats-new:3', 'lanes']
	);
	assert.equal(rows[0].news.length, NEWS_PER_CHAPTER);
	assert.equal(rows.at(-1).news.length, 1);
});

test('the two-column break keeps the right column going beside it', () => {
	const fed = chaptersFor([]).find((r) => r.id === 'fed');
	assert.equal(fed.span, 2);
	assert.deepEqual(fed.side, ['greene-pill', 'tools']);
});

test('an empty feed still has the market and trending columns', () => {
	const rows = chaptersFor([]);
	const lanes = rows.filter((r) => r.kind === 'lanes');
	assert.equal(lanes.length, MIN_CHAPTERS);
	assert.deepEqual(lanes[0].market.blocks, ['your-market']);
	assert.deepEqual(lanes[0].trending, ['episodes', 'posts']);
	assert.equal(rows.at(-1).kind, 'lanes');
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
