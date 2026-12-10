import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sceneryOf } from '../../src/lib/components/PortfolioCity/scenery.js';
import { layoutCity } from '../../src/lib/components/PortfolioCity/city.js';

const home = (id, market, extra = {}) => ({
	id,
	market,
	type: 'single-family',
	units: 1,
	rented: true,
	...extra
});

test('the same portfolio always grows the same town', () => {
	const homes = [home('a', 'PHX'), home('b', 'AUS'), home('c', 'PHX')];
	assert.deepEqual(sceneryOf(homes), sceneryOf([...homes].reverse()));
});

test('each city a member owns in gets its own district color', () => {
	const scene = sceneryOf([home('a', 'PHX'), home('b', 'AUS'), home('c', 'IND')]);
	const tints = scene.districts.map((d) => d.tint);
	assert.equal(new Set(tints).size, 3);
});

test('a property outside the five markets lands in the Elsewhere district', () => {
	const scene = sceneryOf([home('a', ''), home('b', 'NYC')]);
	assert.deepEqual(
		scene.districts.map((d) => d.code),
		['ELSE']
	);
});

test('a train needs three properties and one of them in a rail city', () => {
	assert.equal(sceneryOf([home('a', 'PHX'), home('b', 'PHX')]).train, null);
	assert.equal(sceneryOf([home('a', 'AUS'), home('b', 'AUS'), home('c', 'AUS')]).train, null);
	const scene = sceneryOf([home('a', 'PHX'), home('b', 'AUS'), home('c', 'AUS')]);
	assert.ok(scene.train);
});

test('a plane needs two properties and one of them in an air hub', () => {
	assert.equal(sceneryOf([home('a', 'DFW')]).plane, null);
	assert.ok(sceneryOf([home('a', 'DFW'), home('b', 'AUS')]).plane);
});

test('two waterfront properties build a marina with yachts', () => {
	assert.equal(sceneryOf([home('a', 'AUS')]).marinas.length, 0);
	const scene = sceneryOf([home('a', 'AUS'), home('b', 'LAS')]);
	assert.equal(scene.marinas.length, 1);
	assert.ok(scene.marinas[0].yachts.length >= 1);
});

test('traffic grows with the portfolio but stops at fourteen vehicles', () => {
	const many = Array.from({ length: 40 }, (_, i) => home(`p${i}`, 'PHX'));
	assert.equal(sceneryOf(many).vehicles.length, 14);
	assert.equal(sceneryOf([home('a', 'PHX')]).vehicles.length, 4);
});

test('desert cities plant cacti and others do not', () => {
	assert.equal(sceneryOf([home('a', 'IND')]).cactusShare, 0);
	assert.equal(sceneryOf([home('a', 'PHX')]).cactusShare, 1);
});

test('a scenic city draws traffic, a train, a plane and a marina', () => {
	const homes = [home('a', 'PHX'), home('b', 'LAS'), home('c', 'AUS'), home('d', 'DFW')];
	const city = layoutCity(homes, { scene: sceneryOf(homes) });
	assert.equal(city.traffic.length, 7);
	assert.ok(city.train.parts.length > 0);
	assert.ok(city.plane.parts.length > 0);
	assert.ok(city.lots.some((lot) => lot.kind === 'marina' && lot.yachts.length > 0));
});

test('a property lot carries its district tint', () => {
	const homes = [home('a', 'PHX'), home('b', 'AUS')];
	const scene = sceneryOf(homes);
	const city = layoutCity(homes, { scene });
	const lot = city.lots.find((l) => l.property?.id === 'b');
	assert.equal(lot.tint, scene.tints.AUS);
});

test('a city with no scene has no traffic extras', () => {
	const city = layoutCity([home('a', 'PHX')]);
	assert.equal(city.traffic, undefined);
	assert.equal(city.plane, undefined);
});
