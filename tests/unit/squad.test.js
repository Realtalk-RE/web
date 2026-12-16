import test from 'node:test';
import assert from 'node:assert/strict';
import {
	ROLES,
	emptySquad,
	errorMessage,
	inviteFor,
	peopleByRole,
	toPros,
	toSquad
} from '../../src/lib/squad/squad.js';
import { withInviteCount, SECTIONS } from '../../src/lib/nav.js';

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

test('errors read as plain sentences', () => {
	assert.equal(errorMessage(409, 'you already invited them'), 'You already invited them.');
	assert.match(errorMessage(0), /connection/);
	assert.match(errorMessage(401), /Sign in/);
});

test('the Deal funnel tab shows how many invites wait', () => {
	assert.equal(withInviteCount(SECTIONS, 0), SECTIONS);
	const funnel = withInviteCount(SECTIONS, 2).find((s) => s.id === 'doors');
	assert.equal(funnel.label, 'Deal funnel · 2');
});
