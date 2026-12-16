import test from 'node:test';
import assert from 'node:assert/strict';
import './support/stubClerk.js';

const { mentionsMarket } = await import('../../src/lib/market/feed.js');
const { marketFor } = await import('../../src/lib/market/markets.js');

const article = (headline, dek = '', topicLabel = '') => ({ headline, dek, topicLabel });

test('mentionsMarket finds each of the five markets by a city name in the headline', () => {
	assert.equal(mentionsMarket(article('Phoenix rents cool'), marketFor('PHX')), true);
	assert.equal(mentionsMarket(article('Austin permits climb'), marketFor('AUS')), true);
	assert.equal(mentionsMarket(article('Dallas builders pause'), marketFor('DFW')), true);
	assert.equal(mentionsMarket(article('Indianapolis rents rise'), marketFor('IND')), true);
	assert.equal(mentionsMarket(article('Las Vegas condos slip'), marketFor('LAS')), true);
});

test('mentionsMarket finds the suburbs, counties and states in each market list', () => {
	assert.equal(mentionsMarket(article('Scottsdale lots sell out'), marketFor('PHX')), true);
	assert.equal(mentionsMarket(article('Arizona water rules tighten'), marketFor('PHX')), true);
	assert.equal(mentionsMarket(article('Travis County taxes'), marketFor('AUS')), true);
	assert.equal(mentionsMarket(article('Frisco schools draw buyers'), marketFor('DFW')), true);
	assert.equal(mentionsMarket(article('Indy rents'), marketFor('IND')), true);
	assert.equal(mentionsMarket(article('Henderson new builds'), marketFor('LAS')), true);
	assert.equal(mentionsMarket(article('Nevada insurance rates'), marketFor('LAS')), true);
});

test('mentionsMarket reads the dek and the topic label as well as the headline', () => {
	assert.equal(mentionsMarket(article('Rates', 'Buyers in Austin wait'), marketFor('AUS')), true);
	assert.equal(mentionsMarket(article('Rates', '', 'Plano'), marketFor('DFW')), true);
});

test('mentionsMarket ignores case', () => {
	assert.equal(mentionsMarket(article('PHOENIX RENTS COOL'), marketFor('PHX')), true);
	assert.equal(mentionsMarket(article('las vegas condos'), marketFor('LAS')), true);
});

test('mentionsMarket says no when another market is named', () => {
	assert.equal(mentionsMarket(article('Austin permits climb'), marketFor('PHX')), false);
	assert.equal(mentionsMarket(article('Mortgage rates fall'), marketFor('DFW')), false);
});

test('mentionsMarket does not match the market code or the short name for Dallas-Fort Worth', () => {
	assert.equal(mentionsMarket(article('PHX landlords'), marketFor('PHX')), false);
	assert.equal(mentionsMarket(article('DFW landlords'), marketFor('DFW')), true);
});

test('mentionsMarket matches whole words only: "renovation" is not Reno', () => {
	const reno = marketFor('RNO');
	assert.equal(mentionsMarket(article('Renovation costs jump'), reno), false);
	assert.equal(mentionsMarket(article('Kitchen renovations pay back', '', 'Rehab'), reno), false);
	assert.equal(mentionsMarket(article('Reno rents climb'), reno), true);
});

test('mentionsMarket matches whole words only: "mobile home" is not Mobile', () => {
	const mobile = marketFor('MOB');
	assert.equal(mentionsMarket(article('Mobile home parks sell'), mobile), false);
	assert.equal(mentionsMarket(article('Rates', 'Mobile homes sell fast'), mobile), false);
	assert.equal(mentionsMarket(article('Mobile, Alabama permits rise'), mobile), true);
});

test('mentionsMarket matches short names inside longer words in the five markets too', () => {
	assert.equal(mentionsMarket(article('Mesa Verde cliff dwellings'), marketFor('PHX')), true);
	assert.equal(mentionsMarket(article('Indiana Jones turns 45'), marketFor('IND')), true);
});
