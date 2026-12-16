import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TOOL_CARDS, toolCardsFor } from '../../src/lib/home/toolCards.js';

test('every tool card has a destination inside the site and a label', () => {
	for (const card of TOOL_CARDS) {
		assert.match(card.href, /^\//);
		assert.ok(card.title && card.body && card.actionLabel && card.icon);
	}
});

test('tool card ids are unique', () => {
	assert.equal(new Set(TOOL_CARDS.map((card) => card.id)).size, TOOL_CARDS.length);
});

test('the chosen tool kinds decide which cards show', () => {
	assert.deepEqual(
		toolCardsFor(['portfolio']).map((card) => card.id),
		['portfolio']
	);
	assert.equal(toolCardsFor([]).length, 0);
	assert.equal(toolCardsFor(['numbers', 'portfolio']).length, TOOL_CARDS.length);
});
