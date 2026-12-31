import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	FIRST_PAGE,
	PAGE_SIZE,
	keepPlace,
	nextPage,
	notShown
} from '../../src/lib/home/feedPaging.js';

const cards = (count, name = 's') => Array.from({ length: count }, (_, i) => ({ key: name + i }));
const keys = (items) => items.map((item) => item.key);

test('the first page is longer than the rest', () => {
	const list = cards(40);
	assert.equal(nextPage(list, 0).length, FIRST_PAGE);
	assert.equal(nextPage(list, FIRST_PAGE).length, PAGE_SIZE);
});

test('paging to the end visits every card once, in order', () => {
	const list = cards(30);
	let shown = [];
	while (notShown(list, shown).length)
		shown = [...shown, ...nextPage(notShown(list, shown), shown.length)];
	assert.deepEqual(shown, list);
});

test('the last page keeps whatever is left, and an empty feed has none', () => {
	assert.equal(nextPage(cards(2), FIRST_PAGE).length, 2);
	assert.deepEqual(nextPage([], 0), []);
});

test('late cards do not take away what a reader has scrolled through', () => {
	const shown = cards(FIRST_PAGE + PAGE_SIZE);
	const later = [{ key: 'late' }, ...cards(30).filter((card) => card.key !== 's3')];
	const kept = keepPlace(later, shown);
	assert.deepEqual(
		keys(kept),
		keys(shown).filter((key) => key !== 's3')
	);
	assert.equal(notShown(later, kept)[0].key, 'late');
});

test('new posts still go on top for a reader who has scrolled', () => {
	const shown = cards(FIRST_PAGE + PAGE_SIZE);
	const kept = keepPlace([{ key: 's5', lead: true }, ...cards(30).toSpliced(5, 1)], shown);
	assert.equal(kept[0].key, 's5');
	assert.equal(kept.length, shown.length);
});

test('a reader still on the first page gets the fresh order', () => {
	assert.equal(keepPlace(cards(30), cards(FIRST_PAGE)), null);
});
