import './support/stubClerk.js';
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

const store = new Map();
Object.defineProperty(globalThis, 'localStorage', {
	configurable: true,
	value: {
		getItem: (key) => store.get(key) ?? null,
		setItem: (key, value) => store.set(key, String(value)),
		removeItem: (key) => store.delete(key)
	}
});

const { addProperty, emptyDraft } = await import('../../src/lib/portfolio/api.js');
const { SAMPLE_DRAFTS, addGuest, listGuest, moveGuestToAccount } =
	await import('../../src/lib/portfolio/guest.js');

beforeEach(() => store.clear());

test('a guest property is sent with only the fields the server accepts', async (t) => {
	const bodies = [];
	t.mock.method(globalThis, 'fetch', async (url, { body }) => {
		bodies.push(JSON.parse(body));
		return new Response('{"property":{}}', { status: 201 });
	});
	addGuest(SAMPLE_DRAFTS[0]);
	await moveGuestToAccount(addProperty);
	assert.deepEqual(Object.keys(bodies[0]).sort(), Object.keys(emptyDraft()).sort());
	assert.equal(bodies[0].name, 'Mesa ranch');
	assert.equal(bodies[0].purchase_price, 310000);
	assert.equal(listGuest().properties.length, 0);
});

test('one rejected property stays behind without blocking the others', async () => {
	for (const draft of SAMPLE_DRAFTS) addGuest(draft);
	const added = [];
	await assert.rejects(
		moveGuestToAccount(async (draft) => {
			if (draft.name === 'Mesa ranch') throw new Error('rejected');
			added.push(draft.name);
		}),
		/rejected/
	);
	assert.deepEqual(added, ['Indy duplex', 'Austin fourplex']);
	assert.deepEqual(
		listGuest().properties.map((property) => property.name),
		['Mesa ranch']
	);
});

test('a property added during the move is kept', async () => {
	addGuest(SAMPLE_DRAFTS[0]);
	await moveGuestToAccount(async () => addGuest(SAMPLE_DRAFTS[1]));
	assert.deepEqual(
		listGuest().properties.map((property) => property.name),
		['Indy duplex']
	);
});
