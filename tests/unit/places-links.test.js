import test from 'node:test';
import assert from 'node:assert/strict';
import { placeLinks } from '../../src/lib/places/links.js';
import { placeFor } from '../../src/lib/places/places.js';

test('placeLinks gives a place its storefront, map, local news and calculators', () => {
	assert.deepEqual(placeLinks(placeFor('AUS')), {
		storefront: { label: 'AUS', name: 'Austin', href: '/markets/AUS', city: true },
		map: { label: 'Search the map', href: '/map?market=AUS' },
		news: { label: 'Local news', href: '/topics/local?market=AUS' },
		calculators: { label: 'Run the numbers', href: '/analyze/cash-flow' }
	});
});

test('placeLinks follows an alias to the canonical code', () => {
	assert.equal(placeLinks(placeFor('DAL')).storefront.href, '/markets/DFW');
});

test('placeLinks gives nothing without a place or a code', () => {
	assert.equal(placeLinks(), null);
	assert.equal(placeLinks(null), null);
	assert.equal(placeLinks({ name: 'Nowhere' }), null);
});

test('placeLinks gives an uncovered place the plain local news link', () => {
	const links = placeLinks(placeFor('RNO'));
	assert.equal(links.news.href, '/topics/local');
	assert.equal(links.map.href, '/map?market=RNO');
	assert.equal(links.storefront.href, '/markets/RNO');
});
