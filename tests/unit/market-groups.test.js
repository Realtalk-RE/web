import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
	aroundText,
	cameraFor,
	centerOf,
	countsAround,
	groupAround,
	labelsThatFit,
	underCenters
} from '#lib/learn/markets/groups.js';

const { markets } = JSON.parse(
	readFileSync(new URL('../../src/lib/server/research/markets.json', import.meta.url))
);
const byId = Object.fromEntries(markets.map((m) => [m.id, m]));

test('a searched city opens the group around its primary market', () => {
	assert.equal(centerOf(byId, byId['jefferson-ga']).id, 'atlanta-ga');
	const group = groupAround(markets, byId, 'jefferson-ga');
	assert.equal(group.center.id, 'atlanta-ga');
	assert.equal(group.picked.id, 'jefferson-ga');
	const gainesville = group.secondary.find(({ market }) => market.id === 'gainesville-ga');
	assert.ok(gainesville.smaller.some((m) => m.id === 'jefferson-ga'));
	assert.equal(groupAround(markets, byId, 'nowhere'), null);
});

test('secondary markets are listed closest first', () => {
	const miles = groupAround(markets, byId, 'atlanta-ga').secondary.map(
		({ market }) => market.distance_mi
	);
	assert.deepEqual(
		miles,
		[...miles].sort((a, b) => a - b)
	);
});

test('every smaller market is shown once, under its primary market or on its own', () => {
	const primaries = markets.filter((m) => m.tier === 'primary');
	for (const tier of ['secondary', 'tertiary']) {
		const list = markets.filter((m) => m.tier === tier);
		const shown = underCenters(list, primaries, byId).flatMap((s) => s.markets);
		assert.equal(shown.length, list.length);
		assert.equal(new Set(shown.map((m) => m.id)).size, list.length);
	}
});

test('the card line counts the markets around a primary market', () => {
	const counts = countsAround(markets, byId);
	const group = groupAround(markets, byId, 'atlanta-ga');
	assert.equal(
		counts['atlanta-ga'].secondary + counts['atlanta-ga'].tertiary,
		group.members.length - 1
	);
	assert.equal(
		aroundText({ secondary: 6, tertiary: 12 }),
		'6 secondary and 12 tertiary markets around it'
	);
	assert.equal(aroundText({ secondary: 1 }), '1 secondary market around it');
	assert.equal(aroundText(), '');
});

test('the map fits the whole group and always names the searched market', () => {
	const { members } = groupAround(markets, byId, 'atlanta-ga');
	const phone = cameraFor(members, { width: 358, height: 500 });
	const desktop = cameraFor(members, { width: 930, height: 540 });
	assert.ok(phone.zoom <= desktop.zoom);
	const named = labelsThatFit(members, phone.zoom, 'jefferson-ga').map((m) => m.id);
	assert.equal(named[0], 'jefferson-ga');
	assert.ok(named.length < members.length);
});
