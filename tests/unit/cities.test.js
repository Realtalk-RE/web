import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cityAt, milesFrom, resolveCity, suggestCities } from '../../src/lib/places/cities.js';

test('a city is found however a member typed it', () => {
	for (const text of ['Austin, TX', 'austin', 'Austin, Texas', ' austin,  tx ', 'Austin Texas'])
		assert.equal(resolveCity(text).label, 'Austin, TX', text);
	assert.equal(resolveCity(''), null);
	assert.equal(resolveCity(undefined), null);
});

test('a same-named city in another state is not mistaken for the big one', () => {
	const city = resolveCity('Phoenix, NY');
	assert.equal(city.label, 'Phoenix, NY');
	assert.equal(city.center, null);
	assert.equal(milesFrom(resolveCity('Phoenix, AZ'), city), null);
});

test('a town we have no map point for still matches itself', () => {
	assert.equal(milesFrom(resolveCity('bastrop'), resolveCity('Bastrop, TX')), 0);
});

test('typing a few letters suggests cities', () => {
	assert.ok(suggestCities('aus').some((city) => city.label === 'Austin, TX'));
	assert.deepEqual(suggestCities('a'), []);
});

test('a phone’s location becomes the nearest city, and the open ocean none', () => {
	assert.equal(cityAt({ lat: 33.42, lon: -111.83 }).label, 'Phoenix, AZ');
	assert.equal(cityAt({ lat: 0, lon: -140 }), null);
});
