import test from 'node:test';
import assert from 'node:assert/strict';
import { neighbouringMarkets } from '../../src/lib/places/neighbours.js';
import { coveredPlaces, placeFor } from '../../src/lib/places/places.js';

test('neighbouringMarkets lists every other covered market, nearest first', () => {
	const codes = neighbouringMarkets(placeFor('PHX')).map((p) => p.code);
	assert.equal(codes.length, coveredPlaces.length - 1);
	assert.ok(!codes.includes('PHX'));
	assert.equal(codes[0], 'LAS');
});

test('neighbouringMarkets honours the count and handles no place', () => {
	assert.equal(neighbouringMarkets(placeFor('AUS'), 2).length, 2);
	assert.deepEqual(neighbouringMarkets(null), []);
	assert.deepEqual(neighbouringMarkets({ code: 'XXX' }), []);
});

test('neighbouringMarkets starts from an alias too', () => {
	const codes = neighbouringMarkets(placeFor('DAL')).map((p) => p.code);
	assert.ok(!codes.includes('DFW'));
});
