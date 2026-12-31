import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

registerHooks({
	resolve: (specifier, context, next) =>
		specifier === '$app/env'
			? { url: 'data:text/javascript,export const dev = false;', shortCircuit: true }
			: next(specifier, context)
});

const store = new Map();
globalThis.localStorage = {
	getItem: (k) => store.get(k) ?? null,
	setItem: (k, v) => store.set(k, String(v)),
	removeItem: (k) => store.delete(k)
};
const { addByAddress, dealAt, fillIn, looksLikeAddress } =
	await import('../../src/lib/vault/addHome.js');
const { setStage } = await import('../../src/lib/vault/deals.js');

test('a typed address goes into Analyze once, and the lookup fills it in', async () => {
	const home = '500 Test Ave, Mesa, AZ 85201';
	assert.equal(looksLikeAddress('nonsense'), false);
	assert.equal(looksLikeAddress(home), true);
	assert.equal(addByAddress(home).deal.stage, 'analyze');
	assert.equal(addByAddress(home.toLowerCase()).existed, true);
	assert.equal(await fillIn(home, async () => ({ price: 310000, bedrooms: 3 })), true);
	assert.equal(dealAt(home).numbers.price, '310000');
	assert.equal(dealAt(home).stage, 'analyze');
	assert.equal(await fillIn(home, async () => ({ price: 1 })), false);
	setStage(dealAt(home).id, 'offer');
	assert.equal(addByAddress(home).deal.stage, 'offer');
	assert.equal(await fillIn('1 Gone St', () => Promise.reject(new Error('down'))), false);
});
