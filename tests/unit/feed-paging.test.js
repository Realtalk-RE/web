import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	FIRST_PAGE,
	PAGE_SIZE,
	hasMoreAt,
	listKey,
	pageAt
} from '../../src/lib/home/feedPaging.js';

const stories = (count) => Array.from({ length: count }, (_, i) => ({ id: `s${i}` }));

test('the first page is longer than the rest', () => {
	const list = stories(40);
	assert.equal(pageAt(list, 0).length, FIRST_PAGE);
	assert.equal(pageAt(list, FIRST_PAGE).length, PAGE_SIZE);
});

test('paging to the end visits every story once, in order', () => {
	const list = stories(30);
	const seen = [];
	let cursor = 0;
	while (hasMoreAt(list, cursor)) {
		const page = pageAt(list, cursor);
		seen.push(...page);
		cursor += page.length;
	}
	assert.deepEqual(seen, list);
});

test('the last page keeps whatever is left', () => {
	assert.equal(pageAt(stories(10), FIRST_PAGE).length, 2);
});

test('an empty feed has nothing more', () => {
	assert.deepEqual(pageAt([], 0), []);
	assert.equal(hasMoreAt([], 0), false);
});

test('a feed with fewer stories than one page has nothing more after it', () => {
	assert.equal(hasMoreAt(stories(3), 3), false);
});

test('the same stories make the same key, so a feed is not reset for nothing', () => {
	assert.equal(listKey(stories(5)), listKey(stories(5)));
	assert.notEqual(listKey(stories(5)), listKey(stories(6)));
});
