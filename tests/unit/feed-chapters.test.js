import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	chapterFeeds,
	fedWatch,
	homeColumn,
	leanFeeds,
	CHAPTER_SIZES,
	LEND_EVERY
} from '../../src/lib/home/feedChapters.js';

const item = (kind, n, topicLabel = 'Local') => ({
	key: `${kind}:${n}`,
	kind,
	data: { id: n, topicLabel }
});

test('news leans left, market leans middle, forums and videos lean right', () => {
	assert.equal(homeColumn(item('story', 1, 'Local')), 0);
	assert.equal(homeColumn(item('story', 2, 'Rates')), 1);
	assert.equal(homeColumn(item('rents', 3)), 1);
	assert.equal(homeColumn(item('post', 4)), 2);
	assert.equal(homeColumn(item('video', 5)), 2);
	assert.equal(homeColumn(item('tool', 6)), null);
});

test('three feeds lean by kind but lend every few items to the others', () => {
	const items = Array.from({ length: 12 }, (_, n) => item('post', n));
	const [left, middle, right] = leanFeeds(items, 3);
	assert.equal(right.length, 12 - 12 / LEND_EVERY + 1);
	assert.equal(left.length + middle.length, 12 / LEND_EVERY - 1);
	assert.ok(left.length > 0 && middle.length > 0);
});

test('fewer than three feeds deal items in turn', () => {
	const items = Array.from({ length: 5 }, (_, n) => item('story', n));
	const [a, b] = leanFeeds(items, 2);
	assert.deepEqual(
		a.map((i) => i.data.id),
		[0, 2, 4]
	);
	assert.deepEqual(
		b.map((i) => i.data.id),
		[1, 3]
	);
});

test('feeds split into chapters with the rest in the last one', () => {
	const feed = Array.from({ length: 30 }, (_, n) => item('post', n));
	const chapters = chapterFeeds([feed, feed.slice(0, 5), []]);
	assert.equal(chapters.length, CHAPTER_SIZES.length + 1);
	assert.deepEqual(
		chapters.map((c) => c[0].length),
		[10, 10, 10]
	);
	assert.deepEqual(
		chapters.map((c) => c[1].length),
		[5, 0, 0]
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
