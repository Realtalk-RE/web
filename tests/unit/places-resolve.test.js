import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './support/stubClerk.js';

const { placesIn, placeOfContent, mentionsWholeWord } =
	await import('../../src/lib/places/resolve.js');

const codes = (places) => places.map((place) => place.code);

test('placesIn finds a place by a whole-word mention', () => {
	assert.deepEqual(codes(placesIn('Phoenix rents cool')), ['PHX']);
	assert.deepEqual(codes(placesIn('Buyers in Las Vegas wait')), ['LAS']);
	assert.deepEqual(codes(placesIn('Frisco schools draw buyers')), ['DFW']);
});

test('placesIn ignores case', () => {
	assert.deepEqual(codes(placesIn('AUSTIN PERMITS CLIMB')), ['AUS']);
	assert.deepEqual(codes(placesIn('indy landlords')), ['IND']);
});

test('placesIn does not match inside a longer word', () => {
	assert.deepEqual(placesIn('Renovation costs jump'), []);
	assert.deepEqual(placesIn('Mobile home parks sell'), []);
	assert.deepEqual(placesIn('Austinite writes a book'), []);
	assert.deepEqual(placesIn('Mesaverde ruins'), []);
});

test('placesIn covers the five markets only', () => {
	assert.deepEqual(placesIn('Reno rents climb'), []);
	assert.deepEqual(placesIn('Mobile, Alabama permits rise'), []);
	assert.deepEqual(placesIn('Tucson condos'), []);
});

test('placesIn matches Indiana because the Indianapolis mention list names it', () => {
	assert.deepEqual(codes(placesIn('Indiana Jones turns 45')), ['IND']);
	assert.deepEqual(placesIn('Industrial rents rise'), []);
});

test('placesIn returns every place named in one text', () => {
	assert.deepEqual(codes(placesIn('Austin and Dallas builders pause while Phoenix grows')).sort(), [
		'AUS',
		'DFW',
		'PHX'
	]);
});

test('placesIn returns nothing when no place is named', () => {
	assert.deepEqual(placesIn('Mortgage rates fall'), []);
	assert.deepEqual(placesIn(''), []);
	assert.deepEqual(placesIn(undefined), []);
});

test('placeOfContent uses the market field when present', () => {
	assert.deepEqual(codes(placeOfContent({ market: 'AUS', headline: 'Phoenix rents cool' })), [
		'AUS'
	]);
	assert.deepEqual(codes(placeOfContent({ code: 'las' })), ['LAS']);
	assert.deepEqual(codes(placeOfContent({ marketCode: 'DAL' })), ['DFW']);
	assert.deepEqual(codes(placeOfContent({ market: { code: 'IND' } })), ['IND']);
});

test('placeOfContent reads headline, dek and topic for a story', () => {
	assert.deepEqual(codes(placeOfContent({ headline: 'Phoenix rents cool' })), ['PHX']);
	assert.deepEqual(codes(placeOfContent({ headline: 'Rates', dek: 'Buyers in Austin wait' })), [
		'AUS'
	]);
	assert.deepEqual(codes(placeOfContent({ headline: 'Rates', topicLabel: 'Plano' })), ['DFW']);
});

test('placeOfContent reads title and topic for a thread or deal', () => {
	assert.deepEqual(codes(placeOfContent({ title: 'Henderson duplex numbers' })), ['LAS']);
	assert.deepEqual(codes(placeOfContent({ title: 'Rates', topic: 'Indianapolis' })), ['IND']);
});

test('placeOfContent falls back to the text when the market field is unknown', () => {
	assert.deepEqual(codes(placeOfContent({ market: 'ZZZ', title: 'Austin flips' })), ['AUS']);
});

test('placeOfContent returns every place in the text and an empty list for none', () => {
	assert.deepEqual(codes(placeOfContent({ headline: 'Austin versus Phoenix' })).sort(), [
		'AUS',
		'PHX'
	]);
	assert.deepEqual(placeOfContent({ headline: 'Kitchen renovation costs' }), []);
	assert.deepEqual(placeOfContent({}), []);
	assert.deepEqual(placeOfContent(null), []);
});

test('placeOfContent finds the same covered markets for an article as the article market check', async () => {
	await import('./support/stubClerk.js');
	const { mentionsMarket } = await import('../../src/lib/market/feed.js');
	const { markets } = await import('../../src/lib/market/markets.js');
	const articles = [
		{ headline: 'Phoenix rents cool', dek: '', topicLabel: 'Rents' },
		{ headline: 'Rates', dek: 'Buyers in Austin and Dallas wait', topicLabel: 'Rates' },
		{ headline: 'Rates', dek: '', topicLabel: 'Henderson' },
		{ headline: 'Renovation costs jump', dek: 'Mobile home parks sell', topicLabel: 'Costs' },
		{ headline: 'Mortgage rates fall', dek: '', topicLabel: 'Rates' }
	];
	for (const article of articles) {
		assert.deepEqual(
			codes(placeOfContent(article)),
			markets.filter((market) => mentionsMarket(article, market)).map((market) => market.code),
			article.headline
		);
	}
});

test('mentionsWholeWord matches at the start of the text and after punctuation', () => {
	assert.equal(mentionsWholeWord('Austin', ['Austin']), true);
	assert.equal(mentionsWholeWord('Austin rents climb', ['Austin']), true);
	assert.equal(mentionsWholeWord('Rents: Austin', ['Austin']), true);
	assert.equal(mentionsWholeWord('(Austin)', ['Austin']), true);
	assert.equal(mentionsWholeWord('Rents—Austin', ['Austin']), true);
});

test('mentionsWholeWord rejects a letter or digit before the word', () => {
	assert.equal(mentionsWholeWord('Pastaustin', ['Austin']), false);
	assert.equal(mentionsWholeWord('3Austin', ['Austin']), false);
	assert.equal(mentionsWholeWord('éAustin', ['Austin']), false);
	assert.equal(mentionsWholeWord('Austin2', ['Austin']), false);
});

test('mentionsWholeWord finds a later word after an earlier near miss', () => {
	assert.equal(mentionsWholeWord('Austinite and Austin', ['Austin']), true);
	assert.equal(mentionsWholeWord('Mobile homes and Mobile', ['Mobile']), true);
});

test('the matcher source has no look-behind, which old Safari rejects', () => {
	const source = readFileSync(new URL('../../src/lib/places/resolve.js', import.meta.url), 'utf8');
	assert.equal(source.includes('(?<'), false);
});

test('mentionsWholeWord treats punctuation as a boundary and escapes special characters', () => {
	assert.equal(mentionsWholeWord('Austin, TX', ['Austin']), true);
	assert.equal(mentionsWholeWord("St. John's rents", ["St. John's"]), true);
	assert.equal(mentionsWholeWord('Stx John', ['St. John']), false);
	assert.equal(mentionsWholeWord('anything', []), false);
});
