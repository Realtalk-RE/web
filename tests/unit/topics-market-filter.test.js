import test from 'node:test';
import assert from 'node:assert/strict';
import './support/stubClerk.js';

const { coveredMarketFor, storiesInMarket } = await import('../../src/lib/market/feed.js');
const { load } = await import('../../src/routes/topics/[topic]/+page.js');

const stories = [
	{ id: 1, headline: 'Austin rents slip', dek: '', topicLabel: 'Local' },
	{ id: 2, headline: 'Phoenix permits climb', dek: 'Scottsdale too', topicLabel: 'Local' },
	{ id: 3, headline: 'Renovation costs rise', dek: '', topicLabel: 'Local' }
];

const loadWith = (topic, query = '') =>
	load({ params: { topic }, url: new URL(`https://realtalk.test/topics/${topic}${query}`) });

test('coveredMarketFor resolves a covered code or alias and nothing else', () => {
	assert.equal(coveredMarketFor('AUS').code, 'AUS');
	assert.equal(coveredMarketFor('aus').code, 'AUS');
	assert.equal(coveredMarketFor('DAL').code, 'DFW');
	assert.equal(coveredMarketFor('ATL'), null);
	assert.equal(coveredMarketFor('NOPE'), null);
	assert.equal(coveredMarketFor(''), null);
	assert.equal(coveredMarketFor(null), null);
});

test('storiesInMarket keeps only stories that name the market', () => {
	assert.deepEqual(
		storiesInMarket(stories, coveredMarketFor('AUS')).map((s) => s.id),
		[1]
	);
	assert.deepEqual(
		storiesInMarket(stories, coveredMarketFor('PHX')).map((s) => s.id),
		[2]
	);
});

test('storiesInMarket leaves the list alone when there is no market', () => {
	assert.equal(storiesInMarket(stories, null), stories);
});

test('the topic page load passes a known market and ignores an unknown or missing one', () => {
	assert.equal(loadWith('local', '?market=AUS').market.code, 'AUS');
	assert.equal(loadWith('local', '?market=ZZZ').market, null);
	assert.equal(loadWith('local').market, null);
	assert.equal(loadWith('local', '?market=AUS').topic.id, 'local');
});
