import assert from 'node:assert/strict';
import { test } from 'node:test';
import { givesUp, mergeReminders, toRemote } from '../../src/lib/vault/reminderSync.js';
import { groupHomes, watchlistHref } from '../../src/lib/vault/watchGroups.js';

const NOW = Date.parse('2026-12-30T12:00:00Z');
const local = (id, extra = {}) => ({
	id,
	dealId: 'd1',
	title: 'Call Ana',
	place: '12 Elm St',
	href: '/watchlist?home=d1',
	at: '2026-12-31T09:00:00.000Z',
	alerted: false,
	dirty: false,
	synced: true,
	...extra
});
const remote = (id, extra = {}) => ({ id, ...toRemote(local(id)), ...extra });
const ids = (list) => list.map((r) => r.id).toSorted();

test('homes with a due follow-up come first, oldest first, and each home shows once', () => {
	const deals = [
		{ id: 'a', stage: 'watch' },
		{ id: 'b', stage: 'offer' },
		{ id: 'c', stage: 'escrow' },
		{ id: 'd', stage: 'analyze' },
		{ id: 'e', stage: 'prep' }
	];
	const due = [
		{ dealId: 'd', at: '2026-12-30T10:00:00Z' },
		{ dealId: 'b', at: '2026-12-29T10:00:00Z' },
		{ dealId: 'd', at: '2026-12-28T10:00:00Z' }
	];
	assert.deepEqual(
		groupHomes(deals, due).map((group) => [group.label, group.deals.map((deal) => deal.id)]),
		[
			['Follow up now', ['d', 'b']],
			['Watching', ['a']],
			['Escrow', ['c']]
		]
	);
	assert.deepEqual(groupHomes([], []), []);
});

test('a home link survives an address with spaces and symbols', () => {
	const id = 'property:12 elm st #4 & co';
	const url = new URL(watchlistHref(id), 'https://web.test');
	assert.equal(url.searchParams.get('home'), id);
});

test('reminders set before signing in are kept and queued to save', () => {
	const [kept] = mergeReminders([local('new', { dirty: true, synced: false })], [], [], NOW);
	assert.ok(kept.dirty);
});

test('a reminder finished on another device goes away here', () => {
	assert.deepEqual(mergeReminders([local('gone')], [], [], NOW), []);
});

test('a reminder finished here does not come back before the server hears about it', () => {
	assert.deepEqual(mergeReminders([], [remote('r1')], ['r1'], NOW), []);
});

test('a reminder from another device is added, and an old one does not pop up again', () => {
	const merged = mergeReminders(
		[local('mine')],
		[remote('mine'), remote('late', { at: '2026-12-29T09:00:00Z' })],
		[],
		NOW
	);
	assert.deepEqual(ids(merged), ['late', 'mine']);
	assert.equal(merged.find((r) => r.id === 'late').alerted, true);
	assert.equal(merged.find((r) => r.id === 'mine').alerted, false);
});

test('only answers that can never succeed stop a retry', () => {
	assert.deepEqual([400, 401, 422, 429, 500].map(givesUp), [true, false, true, false, false]);
});
