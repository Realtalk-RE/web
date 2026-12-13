import test from 'node:test';
import assert from 'node:assert/strict';
import {
	ROLES,
	assigneesOf,
	emptySquad,
	errorMessage,
	inviteFor,
	peopleByRole,
	readAssignments,
	toPros,
	toSquad,
	toggleAssignment
} from '../../src/lib/squad/squad.js';
import { withInviteCount, SECTIONS } from '../../src/lib/nav.js';

const memoryStorage = () => {
	const items = new Map();
	return {
		getItem: (key) => items.get(key) ?? null,
		setItem: (key, value) => items.set(key, String(value))
	};
};

const person = (id, role, name) => ({ id, role, name, market: 'PHX', avatar_url: '' });

const server = {
	members: [{ id: 'i1', status: 'accepted', person: person('dana', 'lender', 'Dana Ruiz') }],
	sent: [
		{ id: 'i2', status: 'pending', person: person('lee', 'agent', 'Lee Park') },
		{ id: 'i3', status: 'declined', person: person('kim', 'contractor', 'Kim Hale') }
	],
	received: [{ id: 'i4', status: 'pending', person: person('sam', '', '@sam') }],
	joined: []
};

test('the squad has the core four roles', () => {
	assert.deepEqual(
		ROLES.map((r) => r.label),
		['Agent', 'Lender', 'Contractor', 'Property manager']
	);
});

test('the server squad reads into members, sent, received and joined', () => {
	const squad = toSquad(server);
	assert.equal(squad.members[0].person.name, 'Dana Ruiz');
	assert.deepEqual(
		squad.sent.map((i) => i.status),
		['pending', 'declined']
	);
	assert.equal(squad.received[0].id, 'i4');
	assert.deepEqual(toSquad(null), emptySquad());
});

test('each role lists accepted, invited and declined people', () => {
	const squad = toSquad(server);
	assert.deepEqual(
		peopleByRole(squad, 'agent').map((i) => i.status),
		['pending']
	);
	assert.equal(inviteFor(squad, 'kim').status, 'declined');
	assert.equal(inviteFor(squad, 'nobody'), null);
});

test('search results carry the invite state', () => {
	const pros = toPros({
		pros: [
			{ ...person('lee', 'agent', 'Lee Park'), invite: { id: 'i2', status: 'pending' } },
			{ ...person('ana', 'agent', 'Ana Cruz'), invite: null }
		]
	});
	assert.deepEqual(
		pros.map((p) => p.invite?.status ?? ''),
		['pending', '']
	);
});

test('only accepted members can be assigned to a deal', () => {
	const storage = memoryStorage();
	const squad = toSquad(server);
	toggleAssignment('deal-1', 'lee', squad, storage);
	const assignments = toggleAssignment('deal-1', 'dana', squad, storage);
	assert.deepEqual(
		assigneesOf(squad, assignments, 'deal-1').map((a) => [a.name, a.role]),
		[['Dana Ruiz', 'Lender']]
	);
	const off = toggleAssignment('deal-1', 'dana', squad, storage);
	assert.deepEqual(assigneesOf(squad, off, 'deal-1'), []);
});

test('someone who leaves the squad drops off every deal', () => {
	const storage = memoryStorage();
	const before = toSquad(server);
	toggleAssignment('deal-1', 'dana', before, storage);
	const after = toSquad({ ...server, members: [] });
	assert.deepEqual(assigneesOf(after, readAssignments(storage), 'deal-1'), []);
});

test('a broken assignment store reads as empty', () => {
	const storage = memoryStorage();
	storage.setItem('rt_squad_assignments', '{oops');
	assert.deepEqual(readAssignments(storage), {});
});

test('errors read as plain sentences', () => {
	assert.equal(errorMessage(409, 'you already invited them'), 'You already invited them.');
	assert.match(errorMessage(0), /connection/);
	assert.match(errorMessage(401), /Sign in/);
});

test('the Deals link shows how many invites wait', () => {
	assert.equal(withInviteCount(SECTIONS, 0), SECTIONS);
	const deals = withInviteCount(SECTIONS, 2).find((s) => s.id === 'deals');
	assert.equal(deals.label, 'Deals · 2');
});
