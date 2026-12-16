import test from 'node:test';
import assert from 'node:assert/strict';
import { footerColumns } from '../../src/lib/nav.js';

test('the footer Tools column links to market research on the Map, right after Map', () => {
	const tools = footerColumns().find((column) => column.title === 'Tools');
	const labels = tools.links.map((link) => link.label);
	assert.equal(labels[labels.indexOf('Map') + 1], 'Research markets');
	assert.equal(tools.links.find((link) => link.label === 'Research markets').href, '/map#research');
});
