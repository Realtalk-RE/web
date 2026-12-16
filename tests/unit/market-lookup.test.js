import test from 'node:test';
import assert from 'node:assert/strict';
import './support/stubClerk.js';

const { findMarket, marketForCityId, nearestCity, cityForTimeZone, MIN_QUERY_CHARS } =
	await import('../../src/lib/market/findMarket.js');

const codeOf = (market) => market?.code ?? null;

test('findMarket resolves every market by its code in any case', () => {
	for (const code of ['PHX', 'AUS', 'DFW', 'IND', 'LAS']) {
		assert.equal(codeOf(findMarket(code)), code);
		assert.equal(codeOf(findMarket(code.toLowerCase())), code);
	}
});

test('findMarket resolves every market by its full name', () => {
	assert.equal(codeOf(findMarket('Phoenix')), 'PHX');
	assert.equal(codeOf(findMarket('Austin')), 'AUS');
	assert.equal(codeOf(findMarket('Dallas–Fort Worth')), 'DFW');
	assert.equal(codeOf(findMarket('Indianapolis')), 'IND');
	assert.equal(codeOf(findMarket('Las Vegas')), 'LAS');
});

test('findMarket resolves the mention aliases of each market', () => {
	assert.equal(codeOf(findMarket('Scottsdale')), 'PHX');
	assert.equal(codeOf(findMarket('Tempe')), 'PHX');
	assert.equal(codeOf(findMarket('Valley of the Sun')), 'PHX');
	assert.equal(codeOf(findMarket('Travis County')), 'AUS');
	assert.equal(codeOf(findMarket('Dallas')), 'DFW');
	assert.equal(codeOf(findMarket('Fort Worth')), 'DFW');
	assert.equal(codeOf(findMarket('Plano')), 'DFW');
	assert.equal(codeOf(findMarket('Indy')), 'IND');
	assert.equal(codeOf(findMarket('Henderson')), 'LAS');
	assert.equal(codeOf(findMarket('Clark County')), 'LAS');
});

test('findMarket ignores case and surrounding spaces', () => {
	assert.equal(codeOf(findMarket('  pHoEnIx  ')), 'PHX');
	assert.equal(codeOf(findMarket('  ph ')), 'PHX');
});

test('findMarket matches the start of a name when nothing matches exactly', () => {
	assert.equal(codeOf(findMarket('Aus')), 'AUS');
	assert.equal(codeOf(findMarket('Ind')), 'IND');
	assert.equal(codeOf(findMarket('Las')), 'LAS');
	assert.equal(codeOf(findMarket('Dal')), 'DFW');
	assert.equal(codeOf(findMarket('DAL')), 'DFW');
	assert.equal(codeOf(findMarket('Texas')), 'AUS');
	assert.equal(codeOf(findMarket('Nevada')), 'LAS');
});

test('findMarket returns null for short, empty and unknown text', () => {
	assert.equal(MIN_QUERY_CHARS, 2);
	assert.equal(findMarket(''), null);
	assert.equal(findMarket('a'), null);
	assert.equal(findMarket('  p  '), null);
	assert.equal(findMarket('Atlantis'), null);
});

test('findMarket does not know a city id or a nickname it has no alias for', () => {
	assert.equal(findMarket('phoenix-az'), null);
	assert.equal(findMarket('dallas-tx'), null);
	assert.equal(findMarket('Vegas'), null);
});

test('findMarket also reaches the other metros, not only the five markets', () => {
	assert.equal(codeOf(findMarket('Tucson')), 'TUS');
	assert.equal(codeOf(findMarket('Reno')), 'RNO');
	assert.equal(codeOf(findMarket('Mobile')), 'MOB');
});

test('findMarket matches whole names only, so "renovation" and "mobile home" find nothing', () => {
	assert.equal(findMarket('renovation'), null);
	assert.equal(findMarket('mobile home'), null);
});

test('marketForCityId resolves saved city ids for each market', () => {
	assert.equal(codeOf(marketForCityId('phoenix-az')), 'PHX');
	assert.equal(codeOf(marketForCityId('austin-tx')), 'AUS');
	assert.equal(codeOf(marketForCityId('dallas-tx')), 'DFW');
	assert.equal(codeOf(marketForCityId('indianapolis-in')), 'IND');
	assert.equal(codeOf(marketForCityId('las-vegas-nv')), 'LAS');
});

test('marketForCityId resolves suburb and alias city ids to their market', () => {
	assert.equal(codeOf(marketForCityId('fort-worth-tx')), 'DFW');
	assert.equal(codeOf(marketForCityId('plano-tx')), 'DFW');
	assert.equal(codeOf(marketForCityId('scottsdale-az')), 'PHX');
	assert.equal(codeOf(marketForCityId('tempe-az')), 'PHX');
	assert.equal(codeOf(marketForCityId('henderson-nv')), 'LAS');
});

test('marketForCityId resolves other metros by their own city id', () => {
	assert.equal(codeOf(marketForCityId('tucson-az')), 'TUS');
	assert.equal(codeOf(marketForCityId('reno-nv')), 'RNO');
	assert.equal(codeOf(marketForCityId('mobile-al')), 'MOB');
});

test('marketForCityId needs the right state and lower-case ids', () => {
	assert.equal(marketForCityId('dallas-az'), null);
	assert.equal(marketForCityId('PHOENIX-AZ'), null);
	assert.equal(marketForCityId('phoenix'), null);
	assert.equal(marketForCityId('dallas-fort-worth-tx'), null);
	assert.equal(marketForCityId(''), null);
});

test('nearestCity picks the closest market center for a point in each market', () => {
	assert.equal(codeOf(nearestCity({ lat: 33.4, lon: -112 })), 'PHX');
	assert.equal(codeOf(nearestCity({ lat: 30.3, lon: -97.7 })), 'AUS');
	assert.equal(codeOf(nearestCity({ lat: 32.8, lon: -96.8 })), 'DFW');
	assert.equal(codeOf(nearestCity({ lat: 39.8, lon: -86.2 })), 'IND');
	assert.equal(codeOf(nearestCity({ lat: 36.2, lon: -115.1 })), 'LAS');
});

test('nearestCity searches every metro and always returns one', () => {
	assert.equal(codeOf(nearestCity({ lat: 40.7, lon: -74 })), 'NYC');
	assert.equal(codeOf(nearestCity({ lat: 0, lon: 0 })), 'YYT');
});

test('cityForTimeZone prefers the city named by the zone, then the first city in that zone', () => {
	assert.equal(codeOf(cityForTimeZone('America/Phoenix')), 'PHX');
	assert.equal(codeOf(cityForTimeZone('America/Indiana/Indianapolis')), 'IND');
	assert.equal(codeOf(cityForTimeZone('America/Chicago')), 'CHI');
	assert.equal(codeOf(cityForTimeZone('America/Los_Angeles')), 'LAX');
	assert.equal(codeOf(cityForTimeZone('America/New_York')), 'NYC');
	assert.equal(codeOf(cityForTimeZone('America/Denver')), 'DEN');
});

test('cityForTimeZone returns null for a zone no city uses', () => {
	assert.equal(cityForTimeZone('Europe/London'), null);
});
