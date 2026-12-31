import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	columnIdAt,
	linkOptions,
	linkSelection,
	linkSummary,
	linkedIndexes,
	nextLinked
} from '../../src/lib/home/feedLink.js';

test('the picker names only the columns on screen', () => {
	assert.deepEqual(
		linkOptions(3).map((option) => option.label),
		['All', 'Left', 'Middle', 'Right']
	);
	assert.deepEqual(
		linkOptions(2).map((option) => option.label),
		['All', 'Left', 'Right']
	);
});

test('one picked column is not linked to anything yet', () => {
	assert.deepEqual(linkedIndexes(['left'], 3), []);
	assert.equal(linkSummary(['left'], 3), 'Left + pick one');
	assert.equal(linkSummary([], 3), 'Off');
});

test('any two columns can be linked', () => {
	assert.deepEqual(linkedIndexes(['right', 'left'], 3), [0, 2]);
	assert.equal(linkSummary(['right', 'left'], 3), 'Left + Right');
});

test('All links every column, and picking it again unlinks them', () => {
	const all = nextLinked([], 'all', 3);
	assert.deepEqual(linkedIndexes(all, 3), [0, 1, 2]);
	assert.deepEqual(linkSelection(all, 3), ['all', 'left', 'middle', 'right']);
	assert.equal(linkSummary(all, 3), 'All');
	assert.deepEqual(nextLinked(all, 'all', 3), []);
});

test('picking a linked column again takes it out', () => {
	assert.deepEqual(nextLinked(['left', 'middle'], 'left', 3), ['middle']);
});

test('a saved middle column is ignored when only two columns fit', () => {
	assert.deepEqual(linkedIndexes(['left', 'middle'], 2), []);
	assert.deepEqual(linkedIndexes(['left', 'middle', 'right'], 2), [0, 1]);
	assert.deepEqual(linkedIndexes(['left', 'middle', 'right'], 1), []);
});

test('a lock belongs to the place on screen, so the last of two columns is the right one', () => {
	assert.deepEqual(
		[0, 1, 2].map((index) => columnIdAt(index, 3)),
		['left', 'middle', 'right']
	);
	assert.deepEqual(
		[0, 1].map((index) => columnIdAt(index, 2)),
		['left', 'right']
	);
	assert.equal(columnIdAt(0, 1), '');
});
