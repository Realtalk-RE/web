import test from 'node:test';
import assert from 'node:assert/strict';
import './support/stubClerk.js';

const { markets, allMarkets, marketFor } = await import('../../src/lib/market/markets.js');
const { metros } = await import('../../src/lib/market/metros.js');

const FIVE = ['PHX', 'AUS', 'DFW', 'IND', 'LAS'];

test('the five markets are Phoenix, Austin, Dallas-Fort Worth, Indianapolis and Las Vegas in order', () => {
	assert.deepEqual(
		markets.map((m) => m.code),
		FIVE
	);
	assert.deepEqual(
		markets.map((m) => m.name),
		['Phoenix', 'Austin', 'Dallas–Fort Worth', 'Indianapolis', 'Las Vegas']
	);
	assert.deepEqual(
		markets.map((m) => m.place),
		['Phoenix, AZ', 'Austin, TX', 'Dallas–Fort Worth, TX', 'Indianapolis, IN', 'Las Vegas, NV']
	);
});

test('every market carries its time zone and map center', () => {
	const byCode = Object.fromEntries(markets.map((m) => [m.code, m]));
	assert.equal(byCode.PHX.timeZone, 'America/Phoenix');
	assert.equal(byCode.AUS.timeZone, 'America/Chicago');
	assert.equal(byCode.DFW.timeZone, 'America/Chicago');
	assert.equal(byCode.IND.timeZone, 'America/Indiana/Indianapolis');
	assert.equal(byCode.LAS.timeZone, 'America/Los_Angeles');
	assert.deepEqual(byCode.PHX.center, { lat: 33.4484, lon: -112.074 });
	assert.deepEqual(byCode.AUS.center, { lat: 30.2672, lon: -97.7431 });
	assert.deepEqual(byCode.DFW.center, { lat: 32.7767, lon: -96.797 });
	assert.deepEqual(byCode.IND.center, { lat: 39.7684, lon: -86.1581 });
	assert.deepEqual(byCode.LAS.center, { lat: 36.1699, lon: -115.1398 });
});

test('every market lists the words that mention it', () => {
	const byCode = Object.fromEntries(markets.map((m) => [m.code, m.mentions]));
	assert.deepEqual(byCode.PHX, [
		'Phoenix',
		'Valley of the Sun',
		'Scottsdale',
		'Tempe',
		'Mesa',
		'Chandler',
		'Arizona'
	]);
	assert.deepEqual(byCode.AUS, ['Austin', 'Travis County', 'Texas Hill Country']);
	assert.deepEqual(byCode.DFW, ['Dallas', 'Fort Worth', 'DFW', 'Plano', 'Frisco']);
	assert.deepEqual(byCode.IND, ['Indianapolis', 'Indiana', 'Indy']);
	assert.deepEqual(byCode.LAS, ['Las Vegas', 'Henderson', 'Clark County', 'Nevada']);
});

test('allMarkets is the five markets first, then every other metro, with no repeated code', () => {
	assert.deepEqual(
		allMarkets.slice(0, FIVE.length).map((m) => m.code),
		FIVE
	);
	assert.equal(allMarkets.length, markets.length + metros.length);
	assert.equal(new Set(allMarkets.map((m) => m.code)).size, allMarkets.length);
});

test('allMarkets gives every entry a landmark, a place and a map center', () => {
	for (const market of allMarkets) {
		assert.ok(market.landmark, `${market.code} landmark`);
		assert.ok(market.place, `${market.code} place`);
		assert.ok(Number.isFinite(market.center.lat), `${market.code} lat`);
		assert.ok(Number.isFinite(market.center.lon), `${market.code} lon`);
	}
});

test('allMarkets has no Dallas entry apart from DFW', () => {
	assert.equal(allMarkets.filter((m) => m.code === 'DAL').length, 0);
	assert.equal(allMarkets.filter((m) => m.name === 'Dallas').length, 0);
});

test('metros name themselves as their only mention', () => {
	const reno = metros.find((m) => m.code === 'RNO');
	const mobile = metros.find((m) => m.code === 'MOB');
	assert.deepEqual(reno.mentions, ['Reno']);
	assert.equal(reno.place, 'Reno, NV');
	assert.deepEqual(mobile.mentions, ['Mobile']);
	assert.equal(mobile.place, 'Mobile, AL');
});

test('marketFor finds a market by code in any case', () => {
	for (const code of FIVE) {
		assert.equal(marketFor(code).code, code);
		assert.equal(marketFor(code.toLowerCase()).code, code);
	}
	assert.equal(marketFor('MOB').name, 'Mobile');
});

test('marketFor returns null for unknown, empty and missing codes', () => {
	assert.equal(marketFor('XYZ'), null);
	assert.equal(marketFor(''), null);
	assert.equal(marketFor(undefined), null);
	assert.equal(marketFor(null), null);
});

test('marketFor does not know DAL, a city name or a city id', () => {
	assert.equal(marketFor('DAL'), null);
	assert.equal(marketFor('Phoenix'), null);
	assert.equal(marketFor('phoenix-az'), null);
});
