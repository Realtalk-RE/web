import test from 'node:test';
import assert from 'node:assert/strict';
import './support/stubClerk.js';

const { placeLabelled } = await import('../../src/lib/places/resolve.js');
const { mockPosts } = await import('../../src/lib/forums/mockFeed.js');

test('placeLabelled finds the city a post is labelled with', () => {
	assert.equal(placeLabelled('Cleveland, OH').code, 'CLE');
	assert.equal(placeLabelled(' cleveland, oh ').code, 'CLE');
	assert.equal(placeLabelled('Dallas, TX').code, 'DFW');
});

test('placeLabelled returns null when the city is unknown or missing', () => {
	assert.equal(placeLabelled('Nowhere, ZZ'), null);
	assert.equal(placeLabelled(''), null);
	assert.equal(placeLabelled(undefined), null);
});

test('every shared deal in the sample feed has a real place to map', () => {
	const deals = mockPosts().filter((post) => post.embed?.kind === 'property');
	assert.ok(deals.length > 0);
	for (const deal of deals) {
		const { center } = placeLabelled(deal.cityLabel);
		assert.ok(Number.isFinite(center.lat) && Number.isFinite(center.lon), deal.cityLabel);
	}
});
