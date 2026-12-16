import test from 'node:test';
import assert from 'node:assert/strict';
import {
	publicTownHomes,
	savedSpots,
	townChoice,
	townFileName,
	townLink,
	visibilityBody
} from '../../src/lib/portfolio/townShare.js';

test('a town is private unless the server says area or exact', () => {
	assert.equal(townChoice(null), 'private');
	assert.equal(townChoice('area'), 'area');
	assert.equal(townChoice('world'), 'private');
	assert.equal(visibilityBody('private'), null);
	assert.equal(visibilityBody('exact'), 'exact');
});

test('the link points at the public town page', () => {
	assert.equal(townLink('https://realtalk.test', 'ann_b'), 'https://realtalk.test/town/ann_b');
});

test('public homes use saved coordinates and fall back to the market', () => {
	const homes = publicTownHomes({
		homes: [
			{
				id: 'a',
				name: '',
				type: 'duplex',
				market: 'PHX',
				units: 2,
				latitude: 33.43,
				longitude: -111.94
			},
			{
				id: 'b',
				name: 'Lot',
				type: 'land',
				market: 'PHX',
				units: 0,
				latitude: null,
				longitude: null
			},
			{
				id: 'c',
				name: 'Nowhere',
				type: 'land',
				market: '',
				units: 1,
				latitude: null,
				longitude: null
			}
		]
	});
	assert.deepEqual(
		homes.map((home) => home.id),
		['a', 'b']
	);
	assert.equal(homes[0].title, 'Home');
	assert.equal(homes[0].lat, 33.43);
	assert.equal(homes[1].units, 1);
	assert.ok(Number.isFinite(homes[1].lat));
});

test('saved spots come only from properties with both coordinates', () => {
	const spots = savedSpots([
		{ id: 'a', latitude: 1, longitude: 2 },
		{ id: 'b', latitude: null, longitude: null }
	]);
	assert.deepEqual([...spots], [['a', { lat: 1, lon: 2 }]]);
});

test('the image file name is safe', () => {
	assert.equal(townFileName('a/b c'), 'abc-town.png');
});

test('a shared town link is open to guests', async () => {
	const { gateApplies } = await import('../../src/lib/guestGate.js');
	assert.equal(gateApplies('/town/ann'), false);
	assert.equal(gateApplies('/portfolio'), true);
});
