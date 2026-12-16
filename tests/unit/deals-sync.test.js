import test from 'node:test';
import assert from 'node:assert/strict';

const { planMerge } = await import('../../src/lib/vault/sync.js');

const doc = (key, updated_at) => ({ key, updated_at });
const T1 = '2026-12-15T10:00:00.000Z';
const T2 = '2026-12-15T11:00:00.000Z';

test('the newer copy of a deal wins in either direction', () => {
	const plan = planMerge(
		[doc('a', T1), doc('b', T2)],
		[doc('a', T2), doc('b', T1)],
		new Set(['a', 'b'])
	);
	assert.deepEqual(
		plan.pull.map((d) => d.key),
		['a']
	);
	assert.deepEqual(plan.push, ['b']);
	assert.deepEqual(plan.drop, []);
});

test('equal copies are left alone', () => {
	const plan = planMerge([doc('a', T1)], [doc('a', T1)], new Set(['a']));
	assert.deepEqual(plan, { pull: [], push: [], drop: [] });
});

test('a deal only this device has is uploaded, and one only the server has is downloaded', () => {
	const plan = planMerge([doc('mine', T1)], [doc('theirs', T1)], new Set());
	assert.deepEqual(plan.push, ['mine']);
	assert.deepEqual(
		plan.pull.map((d) => d.key),
		['theirs']
	);
	assert.deepEqual(plan.drop, []);
});

test('a deal removed on another device is removed here, not uploaded again', () => {
	const plan = planMerge([doc('gone', T1), doc('new', T1)], [], new Set(['gone']));
	assert.deepEqual(plan.drop, ['gone']);
	assert.deepEqual(plan.push, ['new']);
});
