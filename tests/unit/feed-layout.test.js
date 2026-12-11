import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	MAX_FEEDS,
	SPANNING_WIDGET,
	feedCountFor,
	feedsFor,
	widgetsOf
} from '../../src/lib/home/feedLayout.js';

const everyWidget = {
	news: ['politics', 'markets'],
	tools: ['rent', 'numbers'],
	details: ['rates', 'forums', 'podcast']
};

test('phones and tablets get one feed', () => {
	assert.equal(feedCountFor(390), 1);
	assert.equal(feedCountFor(768), 1);
	assert.equal(feedCountFor(1023), 1);
});

test('laptops get two feeds', () => {
	assert.equal(feedCountFor(1024), 2);
	assert.equal(feedCountFor(1439), 2);
});

test('wide screens get three feeds, never more', () => {
	assert.equal(feedCountFor(1440), 3);
	assert.equal(feedCountFor(3840), 3);
	assert.equal(MAX_FEEDS, 3);
});

test('one feed holds news, tools and details in order', () => {
	assert.deepEqual(feedsFor(1), [['news', 'tools', 'details']]);
});

test('two feeds keep news alone and pair tools with details', () => {
	assert.deepEqual(feedsFor(2), [['news'], ['tools', 'details']]);
});

test('three feeds give news, tools and details a feed each', () => {
	assert.deepEqual(feedsFor(3), [['news'], ['tools'], ['details']]);
});

test('counts outside 1 to 3 are clamped', () => {
	assert.equal(feedsFor(0).length, 1);
	assert.equal(feedsFor(7).length, 3);
});

test('every feed id appears exactly once at 1, 2 and 3 feeds', () => {
	for (const count of [1, 2, 3]) {
		assert.deepEqual(feedsFor(count).flat(), ['news', 'tools', 'details']);
	}
});

test('feedsFor returns copies, so callers cannot change the layout', () => {
	feedsFor(1)[0].push('extra');
	assert.deepEqual(feedsFor(1), [['news', 'tools', 'details']]);
});

test('the spanning widget is in no feed at 1, 2 or 3 feeds', () => {
	for (const count of [1, 2, 3]) {
		const widgets = widgetsOf(feedsFor(count), everyWidget).flat();
		assert.ok(!widgets.includes(SPANNING_WIDGET));
		assert.equal(widgets.length, 6);
	}
});

test('widgets follow their feed into one, two and three columns', () => {
	assert.deepEqual(widgetsOf(feedsFor(1), everyWidget), [
		['politics', 'markets', 'rent', 'numbers', 'forums', 'podcast']
	]);
	assert.deepEqual(widgetsOf(feedsFor(2), everyWidget), [
		['politics', 'markets'],
		['rent', 'numbers', 'forums', 'podcast']
	]);
	assert.deepEqual(widgetsOf(feedsFor(3), everyWidget), [
		['politics', 'markets'],
		['rent', 'numbers'],
		['forums', 'podcast']
	]);
});

test('a feed with no chosen widgets stays as an empty column', () => {
	assert.deepEqual(widgetsOf(feedsFor(3), { news: ['politics'] }), [['politics'], [], []]);
});
