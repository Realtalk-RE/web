import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	SAMPLE_PEOPLE,
	nearCamera,
	nearPins,
	peopleNear,
	withSamples
} from '../../src/lib/people/near.js';
import { milesBetween, resolveCity } from '../../src/lib/connect/cities.js';

const phoenix = resolveCity('Phoenix, AZ');
const member = (handle, place) => ({ handle, city: place ? resolveCity(place) : null });

test('only other members within reach of the city are near', () => {
	const people = [
		member('zed', 'Phoenix, AZ'),
		member('me', 'Phoenix, AZ'),
		member('far', 'Austin, TX'),
		member('unplaced', '')
	];
	assert.deepEqual(
		peopleNear(people, phoenix, 'me').map(({ handle }) => handle),
		['zed']
	);
	assert.deepEqual(peopleNear(people, null), []);
});

test('a suburb counts as near its metro, but not a same-named town elsewhere', () => {
	const near = peopleNear([member('mo', 'Mesa, AZ'), member('meg', 'Mesa, CO')], phoenix);
	assert.deepEqual(
		near.map(({ handle, city }) => [handle, city.label]),
		[['mo', 'Mesa, AZ']]
	);
});

test('samples are marked and step aside as members join', () => {
	const alone = withSamples([], phoenix);
	assert.equal(alone.length, SAMPLE_PEOPLE.length);
	assert.ok(alone.every(({ sample, city }) => sample && city === phoenix));
	const crowd = Array.from({ length: 6 }, (_, i) => member(`m${i}`, 'Phoenix, AZ'));
	assert.deepEqual(withSamples(crowd, phoenix), crowd);
	assert.deepEqual(withSamples([], null), []);
});

test('sample handles can never belong to a member', () => {
	for (const { handle } of SAMPLE_PEOPLE) assert.doesNotMatch(handle, /^[a-z0-9_]{2,30}$/);
});

test('pins in one city spread apart and stay inside the map', () => {
	const people = withSamples([], phoenix);
	const pins = nearPins(people, phoenix);
	assert.equal(new Set(pins.map(({ lat, lon }) => `${lat},${lon}`)).size, people.length);
	for (const pin of pins) assert.ok(milesBetween(phoenix.center, pin) < 12);
});

test('the map zooms out to fit the farthest member', () => {
	const close = nearCamera([{ miles: 0 }], phoenix);
	const wide = nearCamera([{ miles: 0 }, { miles: 90 }], phoenix);
	assert.ok(wide.zoom < close.zoom);
});
