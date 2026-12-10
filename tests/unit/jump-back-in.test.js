import { test } from 'node:test';
import assert from 'node:assert/strict';
import { jumpBackIn } from '../../src/lib/home/personal.js';

const NOW = Date.parse('2026-12-10T12:00:00Z');
const deal = (id, updatedAt, stage = 'analyze') => ({
	id,
	title: `Deal ${id}`,
	sub: '$200,000',
	value: '',
	stage,
	stageLabel: 'Analyze',
	updatedAt,
	href: `/analyze/cash-flow?id=${id}`
});
const run = (at, name = 'Cash flow') => ({
	name,
	label: 'Cash flow',
	value: '$412/mo',
	at,
	href: `/analyze/cash-flow?at=${at}`
});

test('the newest thing worked on comes first, deals and runs mixed', () => {
	const items = jumpBackIn({
		now: NOW,
		deals: [deal('a', '2026-12-08T12:00:00Z')],
		results: [run('2026-12-10T11:00:00Z'), run('2026-12-09T09:00:00Z', 'Rent vs buy')]
	});
	assert.deepEqual(
		items.map((i) => i.headline),
		['Cash flow', 'Rent vs buy', 'Deal a']
	);
	assert.equal(items[0].time, '1h ago');
	assert.equal(items[0].action, 'Open results');
	assert.equal(items[2].kicker, 'Deal Funnel · Analyze');
});

test('a run tracked as a deal shows once, as the deal', () => {
	const at = '2026-12-10T11:00:00Z';
	const items = jumpBackIn({
		now: NOW,
		deals: [deal(`result:${at}`, at)],
		results: [run(at)]
	});
	assert.equal(items.length, 1);
	assert.equal(items[0].action, 'Back to deal');
});

test('closed and passed deals are left out', () => {
	const items = jumpBackIn({
		now: NOW,
		deals: [deal('a', '2026-12-10T11:00:00Z', 'vault'), deal('b', '2026-12-10T10:00:00Z', 'passed')]
	});
	assert.deepEqual(items, []);
});

test('only the limit shows, and rows without a date or link are dropped', () => {
	const results = Array.from({ length: 6 }, (_, i) => run(`2026-12-0${i + 1}T10:00:00Z`));
	results.push({ ...run('not a date') }, { ...run('2026-12-09T10:00:00Z'), href: '' });
	assert.equal(jumpBackIn({ now: NOW, results }).length, 3);
	assert.equal(jumpBackIn({ now: NOW, results, limit: 10 }).length, 6);
});

test('nothing worked on means nothing to show', () => {
	assert.deepEqual(jumpBackIn({ now: NOW }), []);
});
