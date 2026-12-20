import test from 'node:test';
import assert from 'node:assert/strict';
import {
	compsEstimate,
	livingSqft,
	zillowEstimate,
	zipEstimate
} from '../../src/lib/calculators/salePrice.js';
import {
	mergeZillow,
	parseZillowZip,
	parseZipPrices,
	zipPrice
} from '../../src/lib/server/research/zipPrices.js';

const CSV = [
	'month_date_yyyymm,postal_code,zip_name,median_listing_price_per_square_foot,median_listing_price_per_square_foot_yy,median_square_feet,active_listing_count',
	'202611,33801,"lakeland, fl",187.0,-0.05,1506.0,125',
	'202611,1843,"lawrence, ma",381.0,-0.005,1116.0,20',
	'202611,99999,"tiny, ak",150.0,,900.0,2'
].join('\n');

test('zip prices keep zips with enough listings and pad short zips', () => {
	const data = parseZipPrices(CSV);
	assert.equal(data.as_of, '2026-11');
	assert.deepEqual(Object.keys(data.zips).sort(), ['01843', '33801']);
	assert.deepEqual(zipPrice(data, '33801'), {
		zip: '33801',
		place: 'lakeland, fl',
		perSqft: 187,
		medianSqft: 1506,
		listings: 125,
		yearChange: -5,
		as_of: '2026-11',
		source: data.source,
		zillow: null
	});
	assert.equal(zipPrice(data, '99999'), null);
});

test('the zip estimate prices the house and part of the space it could add', () => {
	assert.equal(livingSqft({ sqft: '1500', addSqft: '500' }), 1800);
	assert.deepEqual(zipEstimate({ perSqft: 200 }, { sqft: '1500' }), {
		value: 300000,
		low: 270000,
		high: 330000,
		perSqft: 200
	});
	assert.equal(zipEstimate({ perSqft: 200 }, { sqft: '' }), null);
});

test('comps use the middle price a square foot and their spread', () => {
	const found = compsEstimate(
		[
			{ price: '300000', sqft: '1500' },
			{ price: '330000', sqft: '1500' },
			{ price: '270000', sqft: '1500' },
			{ price: '', sqft: '1400' }
		],
		{ sqft: '1600' }
	);
	assert.deepEqual(found, { count: 3, perSqft: 200, value: 320000, low: 288000, high: 352000 });
	assert.equal(compsEstimate([], { sqft: '1600' }), null);
});

const ZHVI = [
	'RegionID,SizeRank,RegionName,RegionType,StateName,State,City,Metro,CountyName,2026-08-31,2026-09-30,2026-10-31,2026-11-30',
	'1,1,33801,zip,FL,FL,Lakeland,"Lakeland, FL",Polk,300000,305000,310000,313712',
	'2,2,1843,zip,MA,MA,Lawrence,"Boston, MA",Essex,500000,,,',
	'3,3,40001,zip,KY,KY,Town,,County,,,,'
].join('\n');

test('Zillow values keep the latest of the last three months and skip stale zips', () => {
	const parsed = parseZillowZip(ZHVI);
	assert.equal(parsed.month, '2026-11');
	assert.deepEqual(parsed.values, { 33801: 313700 });
	const zillow = mergeZillow({
		top: parsed,
		beds3: { month: '2026-11', values: { 33801: 236500 } }
	});
	const found = zipPrice({ zips: {}, zillow }, '33801');
	assert.equal(found.zillow.top, 313700);
	assert.deepEqual(found.zillow.byBeds, [null, null, 236500, null, null]);
	assert.equal(zipPrice({ zips: {}, zillow }, '01843'), null);
});

test('the Zillow estimate picks the bedroom count, with 5 meaning 5 or more', () => {
	const price = { zillow: { top: 313700, byBeds: [1, 2, 236500, 4, 347600], as_of: '2026-11' } };
	assert.deepEqual(zillowEstimate(price, { beds: '3' }), {
		top: 314000,
		beds: 3,
		bedsPlus: false,
		byBeds: 237000,
		as_of: '2026-11'
	});
	assert.equal(zillowEstimate(price, { beds: '7' }).byBeds, 348000);
	assert.equal(zillowEstimate(price, { beds: '' }).byBeds, null);
	assert.equal(zillowEstimate({}, { beds: '3' }), null);
});
