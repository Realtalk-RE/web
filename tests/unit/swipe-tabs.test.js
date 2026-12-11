import { test } from 'node:test';
import assert from 'node:assert/strict';
import { swipeTarget } from '../../src/lib/swipeTabs.js';

const ids = ['home', 'analyze', 'search', 'profile'];

test('left swipe goes to the next tab', () => {
	assert.equal(swipeTarget(ids, 'analyze', -120, 10), 'search');
});

test('right swipe goes to the previous tab', () => {
	assert.equal(swipeTarget(ids, 'analyze', 120, -10), 'home');
});

test('stops at the first and last tab', () => {
	assert.equal(swipeTarget(ids, 'home', 150, 0), null);
	assert.equal(swipeTarget(ids, 'profile', -150, 0), null);
});

test('ignores short swipes', () => {
	assert.equal(swipeTarget(ids, 'analyze', -40, 0), null);
});

test('ignores mostly vertical drags', () => {
	assert.equal(swipeTarget(ids, 'analyze', -100, 90), null);
});

test('does nothing when no tab is active', () => {
	assert.equal(swipeTarget(ids, '', -150, 0), null);
});
