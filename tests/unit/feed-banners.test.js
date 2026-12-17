import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	isCovered,
	layoutBanners,
	placedKinds,
	splitAtBanners
} from '../../src/lib/home/feedBanners.js';

const banner = (kind, start, span, after = 0) => ({ kind, start, span, after });
const widths = (layout) => layout.lanes.map((lane) => lane.span);

test('a top banner covers as many feeds as it asks for and every feed keeps its own scroll', () => {
	for (const span of [1, 2, 3]) {
		const layout = layoutBanners([banner('fed', 0, span)], 3);
		assert.deepEqual(widths(layout), [1, 1, 1]);
		assert.deepEqual(
			layout.lanes.map((lane) => isCovered(layout.top, lane)),
			[true, span > 1, span > 2]
		);
	}
});

test('a banner shrinks and shifts to fit the feeds on screen', () => {
	assert.deepEqual(layoutBanners([banner('fed', 0, 3)], 2).top, [banner('fed', 0, 2)]);
	assert.deepEqual(layoutBanners([banner('fed', 2, 2)], 3).top, [banner('fed', 1, 2)]);
});

test('with one feed, banners stay in the feed', () => {
	const layout = layoutBanners([banner('fed', 0, 2), banner('quiz', 0, 3, 4)], 1);
	assert.deepEqual(placedKinds(layout), []);
	assert.deepEqual(widths(layout), [1]);
});

test('top banners share the row, and one that would overlap stays in the feed', () => {
	const fed = banner('fed', 0, 2);
	assert.deepEqual(placedKinds(layoutBanners([fed, banner('quiz', 2, 1)], 3)), ['fed', 'quiz']);
	assert.deepEqual(placedKinds(layoutBanners([fed, banner('quiz', 1, 1)], 3)), ['fed']);
});

test('a mid-feed banner joins the feeds it crosses and leaves the rest alone', () => {
	assert.deepEqual(widths(layoutBanners([banner('fed', 0, 2, 3)], 3)), [2, 1]);
	assert.deepEqual(widths(layoutBanners([banner('fed', 1, 2, 3)], 3)), [1, 2]);
	assert.deepEqual(widths(layoutBanners([banner('fed', 0, 3, 3)], 3)), [3]);
	assert.deepEqual(widths(layoutBanners([banner('fed', 1, 1, 3)], 3)), [1, 1, 1]);
});

test('banners that touch joined feeds go inside them, highest first', () => {
	const layout = layoutBanners(
		[banner('quiz', 0, 2, 5), banner('fed', 0, 1), banner('deal', 1, 1, 2)],
		3
	);
	assert.deepEqual(layout.top, []);
	assert.deepEqual(
		layout.lanes[0].banners.map(({ kind }) => kind),
		['fed', 'deal', 'quiz']
	);
});

test('feeds are cut where their heights are closest, and nothing is lost', () => {
	const tall = [300, 300, 300, 300];
	const short = Array(12).fill(100);
	const rows = splitAtBanners([tall, short], [banner('fed', 0, 2, 3)], (height) => height);
	assert.equal(rows[0].feeds[0].length, 2);
	assert.equal(rows[0].feeds[1].length, 6);
	assert.equal(rows[1].banner.kind, 'fed');
	assert.deepEqual([...rows[0].feeds[0], ...rows[2].feeds[0]], tall);
	assert.deepEqual([...rows[0].feeds[1], ...rows[2].feeds[1]], short);
});

test('what already sits above a feed counts towards its height', () => {
	const items = Array(10).fill(100);
	const [first] = splitAtBanners(
		[items, items],
		[banner('fed', 0, 2, 4)],
		(height) => height,
		[0, 200]
	);
	assert.deepEqual(
		first.feeds.map((feed) => feed.length),
		[5, 3]
	);
});
