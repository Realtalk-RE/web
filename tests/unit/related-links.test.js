import test from 'node:test';
import assert from 'node:assert/strict';
import { relatedLinks } from '../../src/lib/related.js';

const phoenix = { code: 'PHX', name: 'Phoenix', covered: true };
const austin = { code: 'AUS', name: 'Austin', covered: true };

const hrefs = (input) => relatedLinks(input).map((l) => l.href);

test('relatedLinks gives nothing for an unknown or missing kind', () => {
	assert.deepEqual(relatedLinks(), []);
	assert.deepEqual(relatedLinks({}), []);
	assert.deepEqual(relatedLinks({ kind: 'podcast' }), []);
});

test('a market page links its map, the calculator, local news, deals and all markets', () => {
	assert.deepEqual(relatedLinks({ kind: 'market', market: phoenix }), [
		{ label: 'Search the map', href: '/map?market=PHX' },
		{ label: 'Run the numbers', href: '/analyze/cash-flow' },
		{ label: 'Local news', href: '/topics/local?market=PHX' },
		{ label: 'Your deals', href: '/deals' },
		{ label: 'All markets', href: '/markets' }
	]);
});

test('a market page sends its map to the whole map when no market is given', () => {
	assert.equal(hrefs({ kind: 'market' })[0], '/map');
});

test('local news carries the market when there is one and stays plain when there is not', () => {
	for (const market of [phoenix, austin]) {
		assert.ok(hrefs({ kind: 'market', market }).includes(`/topics/local?market=${market.code}`));
	}
	assert.ok(hrefs({ kind: 'market' }).includes('/topics/local'));
});

test('an article links each market it names with the code as the label', () => {
	const links = relatedLinks({ kind: 'article', markets: [phoenix, austin] });
	assert.deepEqual(links.slice(0, 2), [
		{ label: 'PHX', name: 'Phoenix', href: '/markets/PHX', city: true },
		{ label: 'AUS', name: 'Austin', href: '/markets/AUS', city: true }
	]);
});

test('an article with one market points the map at that market', () => {
	assert.ok(hrefs({ kind: 'article', markets: [phoenix] }).includes('/map?market=PHX'));
});

test('an article with no market and no topic links the calculator, the map and deals', () => {
	assert.deepEqual(relatedLinks({ kind: 'article' }), [
		{ label: 'Run the numbers', href: '/analyze/cash-flow' },
		{ label: 'Search the map', href: '/map' },
		{ label: 'Your deals', href: '/deals' }
	]);
});

test('an article adds a More link only for a known topic label', () => {
	assert.deepEqual(
		relatedLinks({ kind: 'article', topicLabel: 'Rates' }).find((l) => l.label === 'More Rates'),
		{ label: 'More Rates', href: '/topics/rates' }
	);
	assert.equal(
		relatedLinks({ kind: 'article', topicLabel: 'Weather' }).some((l) =>
			l.label.startsWith('More')
		),
		false
	);
});

test('calculator, thread and deals pages each link a fixed set', () => {
	assert.deepEqual(hrefs({ kind: 'calculator' }), ['/markets', '/map', '/deals']);
	assert.deepEqual(hrefs({ kind: 'thread' }), ['/analyze/cash-flow', '/markets', '/map', '/deals']);
	assert.deepEqual(hrefs({ kind: 'deals' }), ['/analyze/cash-flow', '/markets', '/map']);
});

test('local news stays plain for a market the server does not cover', () => {
	const reno = { code: 'RNO', name: 'Reno', covered: false };
	assert.ok(hrefs({ kind: 'market', market: reno }).includes('/topics/local'));
});
