import test from 'node:test';
import assert from 'node:assert/strict';
import {
	afterSignInPath,
	cashFlowReceipt,
	emptyProperty,
	fromLookup,
	isLandlord,
	linksFor,
	rememberForSave,
	savePendingProperty,
	stepErrors,
	stepsFor,
	toPortfolioDraft
} from '../../src/lib/onboarding/flow.js';

const memory = () => {
	const items = new Map();
	return {
		getItem: (key) => items.get(key) ?? null,
		setItem: (key, value) => items.set(key, String(value)),
		removeItem: (key) => items.delete(key)
	};
};
const duplex = (changes = {}) => ({
	...emptyProperty(),
	city: 'Mesa',
	market: 'PHX',
	type: 'duplex',
	units: '2',
	monthly_rent: '2,900',
	monthly_mortgage: '1,800',
	monthly_expenses: '400',
	...changes
});

test('someone with no doors gets the first-time questions', () => {
	assert.equal(isLandlord('none'), false);
	assert.deepEqual(stepsFor('none'), ['doors', 'goal', 'market', 'beds']);
});

test('a landlord goes from markets to a result for their own property', () => {
	assert.deepEqual(stepsFor('few'), ['doors', 'markets', 'pains', 'property', 'numbers', 'result']);
});

test('before doors is answered the landlord path sets the length', () => {
	assert.equal(stepsFor('').length, 6);
});

test('a property with no name is named after its address', () => {
	assert.equal(toPortfolioDraft(duplex({ address: '12 Elm St' })).name, '12 Elm St');
});

test('a property with no name or address is named after its city and type', () => {
	assert.equal(toPortfolioDraft(duplex()).name, 'Mesa duplex');
});

test('a market outside the five is saved as empty', () => {
	assert.equal(toPortfolioDraft(duplex({ market: 'OTHER' })).market, '');
});

test('the property step asks only for the city', () => {
	assert.deepEqual(Object.keys(stepErrors('property', emptyProperty())), ['city']);
});

test('the numbers step needs rent', () => {
	const errors = stepErrors('numbers', duplex({ monthly_rent: '' }));
	assert.equal(errors.monthly_rent, 'Rent is required.');
});

test('the numbers step rejects text in a money field', () => {
	assert.ok(stepErrors('numbers', duplex({ monthly_mortgage: 'about 900' })).monthly_mortgage);
});

test('cash flow is rent minus the mortgage and other costs', () => {
	const { summary, receipt } = cashFlowReceipt(duplex());
	assert.equal(summary.value, 700);
	assert.equal(summary.up, true);
	assert.equal(receipt.yearly, 8400);
});

test('losing money is not marked up', () => {
	assert.equal(cashFlowReceipt(duplex({ monthly_rent: '1000' })).summary.up, false);
});

test('blank costs are called out instead of passed off as zero', () => {
	const { receipt } = cashFlowReceipt(duplex({ monthly_expenses: '' }));
	assert.equal(receipt.totalNote, 'per month, before other costs');
});

test('only problems RealTalk can help with get a link', () => {
	assert.deepEqual(
		linksFor(['books', 'rent', 'managers']).map((link) => link.href),
		['/prices', '/managers']
	);
});

test('sign-in returns to onboarding only when a property is waiting', () => {
	const storage = memory();
	assert.equal(afterSignInPath(storage), '/me/profile');
	rememberForSave(storage, duplex());
	assert.equal(afterSignInPath(storage), '/start');
});

test('a waiting property is saved once', async () => {
	const storage = memory();
	const saved = [];
	rememberForSave(storage, duplex());
	const add = async (draft) => saved.push(draft);
	await Promise.all([savePendingProperty(storage, add), savePendingProperty(storage, add)]);
	assert.equal(saved.length, 1);
	assert.equal(afterSignInPath(storage), '/me/profile');
});

test('a failed save keeps the property for another try', async () => {
	const storage = memory();
	rememberForSave(storage, duplex());
	await assert.rejects(
		savePendingProperty(storage, async () => {
			throw new Error('offline');
		})
	);
	assert.equal(afterSignInPath(storage), '/start');
});

test('unreadable storage counts as nothing waiting', () => {
	const storage = memory();
	storage.setItem('rt-onboarding', '{broken');
	assert.equal(afterSignInPath(storage), '/me/profile');
});

test('a looked-up two-unit building becomes a duplex and keeps typed numbers', () => {
	const found = { city: 'Mesa', market: 'PHX', propertyType: 'Multi-Family', units: 2 };
	const property = fromLookup(duplex({ type: 'single-family' }), found);
	assert.equal(property.type, 'duplex');
	assert.equal(property.monthly_rent, '2,900');
});
