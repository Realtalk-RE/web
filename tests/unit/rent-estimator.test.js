import test from 'node:test';
import assert from 'node:assert/strict';
import {
	areaEstimate,
	areaRents,
	sizeFactor,
	sizeFrom,
	typicalSize
} from '#lib/estimators/areaRent.js';
import { mergeZipRents, parseRenterBeds } from '#lib/server/research/zipRents.js';
import { parseZillowZip } from '#lib/server/research/zipPrices.js';
import { ESTIMATORS, SECTIONS, activeSection } from '#lib/nav.js';

const HUD = [800, 1000, 1200, 1500, 1800];

test('Zillow sets the level and HUD sets how rent changes with bedrooms', () => {
	const rents = areaRents(HUD, [1080, 0, 0, 100, 0, 0, 0]);
	assert.equal(rents[2], 1080);
	assert.equal(rents[3], 1350);
	assert.equal(rents.length, 6);
	const mixed = areaRents(HUD, [1350, 0, 0, 50, 50, 0, 0]);
	assert.equal((mixed[2] + mixed[3]) / 2, 1350);
});

test('a ZIP without Zillow rents uses HUD, and one that disagrees wildly gives nothing', () => {
	assert.deepEqual(areaRents(HUD, undefined).slice(0, 5), HUD);
	assert.equal(areaRents(HUD, [9000, 0, 0, 100, 0, 0, 0]), null);
	assert.equal(areaRents(HUD, [500, 0, 0, 100, 0, 0, 0]), null);
});

test('the estimate is rounded to $25 with a low and a high', () => {
	assert.deepEqual(areaEstimate({ rents: [0, 0, 0, 1656] }, 3), {
		rent: 1650,
		low: 1325,
		high: 2075
	});
	assert.equal(areaEstimate(null, 3), null);
	assert.equal(areaEstimate({ rents: null }, 3), null);
});

test('square footage moves the rent around the typical size, within limits', () => {
	const area = { rents: [900, 1100, 1300, 1656, 1800, 2000] };
	assert.deepEqual(areaEstimate(area, 3, typicalSize(3)), areaEstimate(area, 3));
	assert.equal(areaEstimate(area, 3, 2000).rent, 1800);
	assert.equal(areaEstimate(area, 3, 900).rent, 1500);
	assert.equal(sizeFactor(3, 2800), sizeFactor(3, 9000));
	assert.equal(sizeFactor(3, 700), sizeFactor(3, 200));
	assert.equal(sizeFrom('1,850 sq ft'), 1850);
	for (const bad of ['', '12', 'abc', '999999']) assert.equal(sizeFrom(bad), 0);
});

test('the build keeps the exact Zillow rent and the bedroom mix of rentals', () => {
	const head = ['GEO_ID', ...Array.from({ length: 6 }, (_, i) => `B25042_E0${10 + i}`)].join('|');
	const beds = parseRenterBeds([
		head,
		'860Z200US44102|0|25|50|25|0|0',
		'860Z200US00001|1|1|0|0|0|0',
		'0400000US39|0|100|100|0|0|0'
	]);
	assert.deepEqual(beds, { 44102: [0, 25, 50, 25, 0, 0] });
	const rents = parseZillowZip('RegionName,2026-10-31,2026-11-30\n44102,1280.2,1288.49\n', 1);
	assert.deepEqual(mergeZipRents(rents, beds), {
		as_of: '2026-11',
		zips: { 44102: [1288, 0, 25, 50, 25, 0, 0] }
	});
});

test('Estimators sits right after Calculators and covers every estimator', () => {
	const ids = SECTIONS.map((section) => section.id);
	assert.equal(ids.indexOf('estimators'), ids.indexOf('analyze') + 1);
	for (const { href } of ESTIMATORS) assert.equal(activeSection(href), 'estimators');
	assert.equal(activeSection('/analyze/cash-flow'), 'analyze');
});
