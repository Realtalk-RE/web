import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const { clearPassedDeals, listDeals, removeDeal, setStage, tidySavedAddresses, trackResult } =
	await import('../../src/lib/vault/deals.js');
const { listSaved, saveProperty, setSavedImage, tidyAddress } =
	await import('../../src/lib/calculators/savedProperties.js');

const ELM = '12 Elm St, Mesa, AZ 85201';
const OAK = '34 Oak St, Mesa, AZ 85201';
const RESULT = {
	at: '2026-01-01T00:00:00.000Z',
	id: 'cash-flow',
	name: 'Cash flow',
	label: 'Monthly',
	value: '$200',
	values: {}
};

beforeEach(() => {
	const items = new Map();
	globalThis.localStorage = {
		getItem: (key) => items.get(key) ?? null,
		setItem: (key, value) => items.set(key, String(value))
	};
});

const dealFor = (address) => listDeals().find((deal) => deal.title === address);

test('passing a property deletes it and adding it again starts on the watchlist', () => {
	saveProperty({ address: ELM });
	setStage(dealFor(ELM).id, 'offer');
	removeDeal(dealFor(ELM).id);
	assert.deepEqual(listSaved(), []);
	assert.deepEqual(listDeals(), []);
	saveProperty({ address: ELM });
	assert.equal(dealFor(ELM).stage, 'watch');
});

test('a passed calculator result stays gone', () => {
	trackResult(RESULT);
	removeDeal(listDeals()[0].id);
	assert.deepEqual(listDeals(), []);
	assert.ok(JSON.parse(localStorage.getItem('rt_vault_deals'))[`result:${RESULT.at}`].hidden);
});

test('deals passed or hidden before this version are cleared and others stay', () => {
	saveProperty({ address: ELM });
	saveProperty({ address: OAK });
	trackResult(RESULT);
	const passedId = dealFor(ELM).id;
	localStorage.setItem(
		'rt_vault_deals',
		JSON.stringify({
			[passedId]: { stage: 'passed' },
			[`result:${RESULT.at}`]: { stage: 'passed', result: RESULT }
		})
	);
	clearPassedDeals();
	assert.deepEqual(
		listDeals().map((deal) => deal.title),
		[OAK]
	);
	assert.deepEqual(
		listSaved().map((saved) => saved.address),
		[OAK]
	);
});

test('a photo is saved without changing dates or order', () => {
	localStorage.setItem(
		'rt_analyze_properties',
		JSON.stringify([
			{ address: OAK, savedAt: '2026-01-02' },
			{ address: ELM, savedAt: '2026-01-01' }
		])
	);
	assert.equal(dealFor(ELM).needsPhoto, true);
	setSavedImage(ELM, 'https://photos.zillowstatic.com/a.jpg');
	assert.deepEqual(
		listDeals().map((deal) => deal.title),
		[OAK, ELM]
	);
	assert.equal(dealFor(ELM).image, 'https://photos.zillowstatic.com/a.jpg');
	assert.equal(dealFor(ELM).needsPhoto, false);
	assert.equal(listSaved()[1].savedAt, '2026-01-01');
	setSavedImage(OAK, '');
	assert.equal(dealFor(OAK).needsPhoto, false);
});

test('an address names its city, state and ZIP once', () => {
	for (const [address, tidy] of [
		[
			'1777 W OCOTILLO RD, CHANDLER, AZ, 85248, Chandler, AZ 85248',
			'1777 W OCOTILLO RD, Chandler, AZ 85248'
		],
		['12 Main St, Mesa, AZ 85201, Mesa, AZ 85201', '12 Main St, Mesa, AZ 85201'],
		['12 Main St, Apt 4, Mesa, AZ 85201, Mesa, AZ 85201', '12 Main St, Apt 4, Mesa, AZ 85201'],
		['12 Main St, Mesa, AZ 85201, Mesa, AZ', '12 Main St, Mesa, AZ 85201'],
		['12 Mesa St, Mesa, AZ 85201', '12 Mesa St, Mesa, AZ 85201'],
		['12 Main St, Mesa, AZ 85201, Mesa, AZ 85202', '12 Main St, Mesa, AZ 85201, Mesa, AZ 85202'],
		['', '']
	])
		assert.equal(tidyAddress(address), tidy);
});

test('a saved home with a repeated address is tidied and keeps its stage', () => {
	const repeated = '12 ELM ST, MESA, AZ, 85201, Mesa, AZ 85201';
	saveProperty({ address: repeated, price: '300000' });
	setStage(dealFor(repeated).id, 'offer');
	tidySavedAddresses();
	const deal = dealFor('12 ELM ST, Mesa, AZ 85201');
	assert.equal(listDeals().length, 1);
	assert.equal(deal.stage, 'offer');
	assert.equal(deal.numbers.price, '300000');
	assert.equal(deal.needsPhoto, true);
});

test('tidying never replaces a home that is already saved', () => {
	saveProperty({ address: ELM, price: '1' });
	saveProperty({ address: `${ELM}, Mesa, AZ 85201`, price: '2' });
	tidySavedAddresses();
	assert.deepEqual(
		listSaved().map((saved) => saved.price),
		['2', '1']
	);
});
