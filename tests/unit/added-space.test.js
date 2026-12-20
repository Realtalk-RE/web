import test from 'node:test';
import assert from 'node:assert/strict';
import { addedSpaceValue } from '../../src/lib/calculators/addedSpace.js';

test('added space is valued at part of the house’s price a square foot', () => {
	assert.deepEqual(addedSpaceValue({ price: '300000', sqft: '1500', addSqft: '500' }), {
		added: 500,
		perSqft: 200,
		basis: 'purchase price',
		value: 60000,
		low: 50000,
		high: 75000
	});
});

test('the value after rehab wins over the purchase price', () => {
	const found = addedSpaceValue({ price: '200000', arv: '320000', sqft: '1600', addSqft: '400' });
	assert.equal(found.basis, 'value after rehab');
	assert.equal(found.perSqft, 200);
	assert.equal(found.value, 48000);
});

test('no estimate without the space, the house size or a price', () => {
	assert.equal(addedSpaceValue({ price: '300000', sqft: '1500', addSqft: '0' }), null);
	assert.equal(addedSpaceValue({ price: '300000', sqft: '', addSqft: '500' }), null);
	assert.equal(addedSpaceValue({ sqft: '1500', addSqft: '500' }), null);
});
