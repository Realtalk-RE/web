import './support/stubClerk.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	buildingOf,
	kindOf,
	layoutCity,
	sideFor
} from '../../src/lib/components/PortfolioCity/city.js';

const { cityOf, citySummary, totalsOf } = await import('../../src/lib/portfolio/holdings.js');

const home = (id, extra = {}) => ({ id, type: 'single-family', units: 1, rented: true, ...extra });
const homes = (count) => Array.from({ length: count }, (_, i) => home(`p${i}`));
const lotsOf = (city, kind) => city.lots.filter((lot) => lot.kind === kind);

for (const count of [0, 1, 8, 9, 20, 60]) {
	test(`a city of ${count} properties gives each one lot and keeps one empty lot to add`, () => {
		const city = layoutCity(homes(count));
		const ids = lotsOf(city, 'property').map((lot) => lot.property.id);
		assert.equal(ids.length, count);
		assert.equal(new Set(ids).size, count);
		assert.equal(lotsOf(city, 'add').length, 1);
		assert.equal(city.lots.length, city.side ** 2);
	});
}

test('a city with adding turned off has no empty add lot', () => {
	assert.equal(lotsOf(layoutCity(homes(2), { addLot: false }), 'add').length, 0);
});

test('a tiny portfolio still gets a street grid', () => {
	assert.equal(sideFor(0), 3);
	assert.equal(sideFor(10), 4);
});

test('lots are painted from the back of the city to the front', () => {
	const depths = layoutCity(homes(12)).lots.map((lot) => lot.offset[1]);
	assert.deepEqual(
		depths,
		[...depths].sort((a, b) => a - b)
	);
});

test('taller buildings stand behind shorter ones', () => {
	const city = layoutCity([home('house'), home('tower', { type: 'multifamily', units: 40 })]);
	const depth = (id) => city.lots.find((lot) => lot.property?.id === id).offset[1];
	assert.ok(depth('tower') <= depth('house'));
});

test('an apartment block with hundreds of doors stays a readable height', () => {
	const big = buildingOf({ type: 'multifamily', units: 400, rented: true });
	const mid = buildingOf({ type: 'multifamily', units: 10, rented: true });
	assert.equal(big.height, mid.height);
});

test('an unknown property type is drawn as a house', () => {
	assert.equal(kindOf('castle'), 'single-family');
	assert.ok(buildingOf({ type: 'castle' }).parts.length > 0);
});

test('a property with no rent has dark windows', () => {
	const materials = buildingOf({ type: 'single-family', rented: false }).parts.map(
		(part) => part.material
	);
	assert.ok(materials.includes('glassoff'));
	assert.ok(!materials.includes('glass'));
});

test('every drawn point is a finite number inside the view', () => {
	const city = layoutCity(
		['single-family', 'duplex', 'multifamily', 'commercial', 'short-term', 'fixer', 'land'].map(
			(type) => home(type, { type, units: 12 })
		)
	);
	const [left, top, width, height] = city.viewBox;
	for (const lot of city.lots) {
		for (const part of lot.parts) {
			for (const pair of part.points.split(' ')) {
				const [x, y] = pair.split(',').map(Number);
				assert.ok(x + lot.offset[0] >= left && x + lot.offset[0] <= left + width);
				assert.ok(y + lot.offset[1] >= top && y + lot.offset[1] <= top + height);
			}
		}
	}
});

test('a property that loses money says so and is marked down', () => {
	const [entry] = cityOf([
		{ id: 'a', name: 'Alder', units: 1, city: '', monthly_rent: 1000, monthly_mortgage: 1500 }
	]);
	assert.equal(entry.trend, 'down');
	assert.equal(entry.figure, '\u2212$500 / mo');
	assert.equal(entry.sub, '1 door');
});

test('the city summary counts one property and its doors in the singular and plural', () => {
	const properties = [{ id: 'a', units: 2, monthly_rent: 900 }];
	assert.equal(citySummary(properties, totalsOf(properties)).title, '1 property · 2 doors');
});
