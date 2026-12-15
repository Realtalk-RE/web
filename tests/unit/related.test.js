import test from 'node:test';
import assert from 'node:assert/strict';
import { relatedLinks, topicIdFor } from '../../src/lib/related.js';

const austin = { code: 'AUS', name: 'Austin', covered: true };
const dallas = { code: 'DFW', name: 'Dallas' };

test('topic labels map to their topic page ids', () => {
	assert.equal(topicIdFor('Rates'), 'rates');
	assert.equal(topicIdFor('investing'), 'investing');
	assert.equal(topicIdFor('Weather'), '');
	assert.equal(topicIdFor(undefined), '');
});

test('an article links its markets, its topic, the calculator, the map and deals', () => {
	const links = relatedLinks({ kind: 'article', markets: [austin], topicLabel: 'Rates' });
	assert.deepEqual(
		links.map((l) => l.href),
		['/markets/AUS', '/topics/rates', '/analyze/cash-flow', '/map?market=AUS', '/deals']
	);
	assert.equal(links[0].city, true);
});

test('an article that names two markets sends the map to the whole map', () => {
	const links = relatedLinks({ kind: 'article', markets: [austin, dallas], topicLabel: 'Rates' });
	assert.ok(links.some((l) => l.href === '/map'));
	assert.equal(links.filter((l) => l.city).length, 2);
});

test('an article with no market and an unknown topic still links onward', () => {
	const hrefs = relatedLinks({ kind: 'article', topicLabel: 'Weather' }).map((l) => l.href);
	assert.deepEqual(hrefs, ['/analyze/cash-flow', '/map', '/deals']);
});

test('a market page links its map, calculator, local news, deals and the market list', () => {
	const hrefs = relatedLinks({ kind: 'market', market: austin }).map((l) => l.href);
	assert.deepEqual(hrefs, [
		'/map?market=AUS',
		'/analyze/cash-flow',
		'/topics/local?market=AUS',
		'/deals',
		'/markets'
	]);
});

test('calculators, threads and deals never link to themselves', () => {
	const calculator = relatedLinks({ kind: 'calculator' }).map((l) => l.href);
	const thread = relatedLinks({ kind: 'thread' }).map((l) => l.href);
	const deals = relatedLinks({ kind: 'deals' }).map((l) => l.href);
	assert.ok(!calculator.includes('/analyze/cash-flow'));
	assert.ok(thread.includes('/analyze/cash-flow'));
	assert.ok(!deals.includes('/deals'));
});

test('an unknown kind links nowhere', () => {
	assert.deepEqual(relatedLinks({ kind: 'nope' }), []);
	assert.deepEqual(relatedLinks(), []);
});
