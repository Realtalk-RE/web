import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './support/stubClerk.js';

const { places, coveredPlaces, otherPlaces, placeFor } =
	await import('../../src/lib/places/places.js');
const { markets } = await import('../../src/lib/market/markets.js');
const { metros } = await import('../../src/lib/market/metros.js');
const landlord = await import('../../src/lib/landlord/data.js');
const squad = await import('../../src/lib/squad/squad.js');

const SERVER_CODES = ['PHX', 'AUS', 'DFW', 'IND', 'LAS'];
const saved = JSON.parse(
	readFileSync(new URL('../../src/lib/server/research/markets.json', import.meta.url), 'utf8')
);
const savedIds = new Set(saved.markets.map((m) => m.id));

test('the covered places are exactly the five codes the server accepts, in order', () => {
	assert.deepEqual(
		coveredPlaces.map((p) => p.code),
		SERVER_CODES,
		'The server accepts exactly these five codes. To cover a sixth market, add its code in apps/server first, then here.'
	);
	assert.equal(places.length, coveredPlaces.length + otherPlaces.length);
	assert.deepEqual(
		places.slice(0, SERVER_CODES.length).map((p) => p.code),
		SERVER_CODES
	);
});

test('every id, code and alias resolves to its place in any case', () => {
	for (const place of places) {
		for (const key of [place.id, place.code, ...place.aliases]) {
			assert.equal(placeFor(key), place, key);
			assert.equal(placeFor(key.toUpperCase()), place, key);
			assert.equal(placeFor(`  ${key.toLowerCase()} `), place, key);
		}
	}
});

test('DAL resolves to Dallas-Fort Worth, which is DFW', () => {
	const dfw = placeFor('DAL');
	assert.equal(dfw.code, 'DFW');
	assert.equal(dfw.id, 'dallas-tx');
	assert.equal(dfw.place, 'Dallas–Fort Worth, TX');
	assert.equal(places.filter((p) => p.code === 'DAL').length, 0);
});

test('unknown, empty and missing keys resolve to nothing', () => {
	assert.equal(placeFor('XYZ'), null);
	assert.equal(placeFor(''), null);
	assert.equal(placeFor(undefined), null);
	assert.equal(placeFor(null), null);
});

test('no two places share an id, a code, an alias or a center', () => {
	const keys = places.flatMap((p) => [
		...new Set([p.id, p.code, ...p.aliases].map((k) => k.toLowerCase()))
	]);
	assert.equal(new Set(keys).size, keys.length);
	const centers = places.map((p) => `${p.center.lat},${p.center.lon}`);
	assert.equal(new Set(centers).size, centers.length);
});

test('saved city ids come from markets.json and a place without one uses its lowercase code', () => {
	for (const place of places) {
		if (savedIds.has(place.id)) continue;
		assert.equal(place.id, place.code.toLowerCase(), place.code);
	}
	for (const place of coveredPlaces) assert.ok(savedIds.has(place.id), place.id);
	for (const id of ['phoenix-az', 'austin-tx', 'dallas-tx', 'indianapolis-in', 'las-vegas-nv']) {
		assert.ok(savedIds.has(id), id);
		assert.ok(placeFor(id), id);
	}
});

test('every parent is an id in markets.json', () => {
	for (const place of places) {
		if (place.parent === null) continue;
		assert.ok(savedIds.has(place.parent), `${place.code} parent ${place.parent}`);
	}
});

test('every place carries the fields the pages read', () => {
	for (const place of places) {
		assert.ok(place.name && place.short && place.city && place.place, place.code);
		assert.match(place.state, /^[A-Z]{2}$/, place.code);
		assert.ok(place.timeZone.includes('/'), place.code);
		assert.ok(Number.isFinite(place.center.lat) && Number.isFinite(place.center.lon), place.code);
		assert.ok(Array.isArray(place.mentions) && place.mentions.length > 0, place.code);
		assert.ok(Array.isArray(place.aliases), place.code);
	}
});

test('short labels keep the names members already see', () => {
	assert.deepEqual(
		coveredPlaces.map((p) => p.short),
		['Phoenix', 'Austin', 'Dallas', 'Indy', 'Vegas']
	);
});

test('Phoenix has one center, the web value', () => {
	assert.deepEqual(placeFor('PHX').center, { lat: 33.4484, lon: -112.074 });
});

test('the market lists read from the registry', () => {
	assert.equal(markets, coveredPlaces);
	assert.equal(metros, otherPlaces);
	const expected = coveredPlaces.map((p) => ({ id: p.code, label: p.short }));
	assert.deepEqual(landlord.markets, expected);
	assert.deepEqual(squad.MARKETS, expected);
	assert.equal(squad.marketLabel('IND'), 'Indy');
	assert.equal(squad.marketLabel('LAS'), 'Vegas');
});
