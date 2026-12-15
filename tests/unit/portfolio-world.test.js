import test from 'node:test';
import assert from 'node:assert/strict';
import {
	locateHome,
	lookupQuery,
	marketSpot,
	scatterSpot,
	spotKey
} from '../../src/lib/portfolio/geocode.js';
import { centerOf, districtsOf, worldHomesOf } from '../../src/lib/portfolio/worldHomes.js';

const home = {
	id: 'a1',
	name: 'Mesa ranch',
	address: '12 Main St',
	city: 'Mesa',
	market: 'PHX',
	type: 'single-family',
	current_value: 395000,
	monthly_rent: 2400
};

test('spotKey ignores case and spacing', () => {
	assert.equal(spotKey(home), spotKey({ ...home, address: ' 12 MAIN st ' }));
});

test('lookupQuery joins address, city and market state', () => {
	assert.equal(lookupQuery(home), '12 Main St, Mesa, AZ');
	assert.equal(lookupQuery({ ...home, address: '' }), 'Mesa, AZ');
});

test('scatterSpot is stable and stays near the center', () => {
	const center = { lat: 33.4, lon: -111.8 };
	const spot = scatterSpot(center, 'a1');
	assert.deepEqual(spot, scatterSpot(center, 'a1'));
	assert.ok(Math.abs(spot.lat - center.lat) <= 0.006);
	assert.notDeepEqual(spot, scatterSpot(center, 'b2'));
});

test('marketSpot is null for an unknown market', () => {
	assert.equal(marketSpot({ id: 'x', market: 'ZZZZ' }), null);
	assert.ok(marketSpot(home));
});

test('locateHome reads coordinates from the geocoder and falls back to the market', async () => {
	const realFetch = globalThis.fetch;
	globalThis.fetch = async () => ({
		ok: true,
		json: async () => ({ features: [{ geometry: { coordinates: [-111.83, 33.41] } }] })
	});
	try {
		const found = await locateHome({ ...home, id: 'g1', address: '1 Test Way' });
		assert.deepEqual(found, { lat: 33.41, lon: -111.83 });
		globalThis.fetch = async () => {
			throw new Error('offline');
		};
		const fallback = await locateHome({ ...home, id: 'g2', address: '2 Other Way' });
		assert.deepEqual(fallback, marketSpot({ ...home, id: 'g2' }));
	} finally {
		globalThis.fetch = realFetch;
	}
});

test('worldHomesOf skips homes without a spot and maps fields', () => {
	const spots = new Map([['a1', { lat: 33.4, lon: -111.8 }]]);
	const homes = worldHomesOf([home, { ...home, id: 'b2' }], spots);
	assert.equal(homes.length, 1);
	assert.equal(homes[0].price, 395000);
	assert.equal(homes[0].rent, 2400);
	assert.equal(homes[0].propertyType, 'single-family');
});

test('districtsOf counts homes per market and centerOf averages spots', () => {
	const districts = districtsOf([home, home, { ...home, market: 'IND' }]);
	assert.deepEqual(
		districts.map((d) => [d.code, d.count]),
		[
			['PHX', 2],
			['IND', 1]
		]
	);
	assert.deepEqual(
		centerOf([
			{ lat: 2, lon: 4 },
			{ lat: 4, lon: 8 }
		]),
		{ lat: 3, lon: 6 }
	);
	assert.deepEqual(centerOf([], { lat: 1, lon: 1 }), { lat: 1, lon: 1 });
});
