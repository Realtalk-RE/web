import test from 'node:test';
import assert from 'node:assert/strict';
import { calculationPicks, propertyPicks } from '../../src/lib/forums/composerPicks.js';

const flip = {
	id: 'flip',
	name: 'Flip',
	label: 'Profit',
	value: '$42,000',
	up: true,
	title: '55 Pine St, Phoenix, AZ 85013',
	values: { price: 180000, arv: '310000', address: '55 Pine St' },
	at: '2026-12-20T12:00:00Z'
};

test('a past result becomes a card that posts its inputs as text and never its address', () => {
	const [pick] = calculationPicks([flip, { ...flip, id: 'gone' }]);
	assert.equal(pick.value, '$42,000');
	assert.equal(pick.date, 'Dec 20');
	assert.deepEqual(pick.calculation, { calculator: 'flip', price: '180000', arv: '310000' });
	assert.deepEqual(pick.rows, [
		{ label: 'Price', value: '$180,000' },
		{ label: 'Sells for', value: '$310,000' }
	]);
	assert.equal(calculationPicks([flip, { ...flip, id: 'gone' }]).length, 1);
});

test('a saved property posts its city and keeps its street private', () => {
	const [pick, listing] = propertyPicks(
		[
			{ address: '55 Pine St, Phoenix, AZ 85013', price: '280000', rent: '2800' },
			{ address: 'No price, Phoenix, AZ 85013', price: '' }
		],
		[{ id: 'l1', title: 'Mesa ranch', price: 300000, specs: '3 bd', image: '/a.webp' }]
	);
	assert.equal(pick.title, '55 Pine St');
	assert.equal(pick.listing.price, 280000);
	assert.equal(pick.listing.specs, 'Phoenix, AZ');
	assert.doesNotMatch(JSON.stringify(pick.listing), /Pine/);
	assert.equal(listing.listing.id, 'l1');
});
