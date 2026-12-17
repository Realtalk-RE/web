import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_FEEDS, MENU_WIDTH, dealToFeeds, feedCountFor } from '../../src/lib/home/feedLayout.js';

test('phones and tablets get one feed', () => {
	assert.equal(feedCountFor(390), 1);
	assert.equal(feedCountFor(768), 1);
	assert.equal(feedCountFor(1023), 1);
});

test('laptops get two feeds', () => {
	assert.equal(feedCountFor(1024), 2);
	assert.equal(feedCountFor(1199), 2);
});

test('wide screens get three feeds, never more', () => {
	assert.equal(feedCountFor(1200), 3);
	assert.equal(feedCountFor(3840), 3);
	assert.equal(MAX_FEEDS, 3);
});

test('with the menu open, a laptop drops to two feeds until there is room for three', () => {
	assert.equal(feedCountFor(1280 - MENU_WIDTH), 2);
	assert.equal(feedCountFor(1440 - MENU_WIDTH), 3);
	assert.equal(feedCountFor(1100 - MENU_WIDTH), 1);
});

test('items are dealt one at a time across the feeds, keeping their order', () => {
	const items = [1, 2, 3, 4, 5, 6, 7];
	assert.deepEqual(dealToFeeds(items, 3), [
		[1, 4, 7],
		[2, 5],
		[3, 6]
	]);
	assert.deepEqual(dealToFeeds(items, 2), [
		[1, 3, 5, 7],
		[2, 4, 6]
	]);
	assert.deepEqual(dealToFeeds(items, 1), [items]);
});

test('every item lands in exactly one feed', () => {
	const items = Array.from({ length: 40 }, (_, i) => i);
	for (const count of [1, 2, 3]) {
		assert.deepEqual(
			dealToFeeds(items, count)
				.flat()
				.sort((a, b) => a - b),
			items
		);
	}
});

test('counts outside 1 to 3 are clamped', () => {
	assert.equal(dealToFeeds([1, 2, 3], 0).length, 1);
	assert.equal(dealToFeeds([1, 2, 3], 7).length, 3);
});
