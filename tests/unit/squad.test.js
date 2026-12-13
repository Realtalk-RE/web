import test from 'node:test';
import assert from 'node:assert/strict';
import {
	ROLES,
	SAMPLE_PROS,
	addMember,
	assigneesOf,
	readSquad,
	removeMember,
	searchPros,
	toggleAssignment
} from '../../src/lib/squad/squad.js';

const memoryStorage = () => {
	const items = new Map();
	return {
		getItem: (key) => items.get(key) ?? null,
		setItem: (key, value) => items.set(key, String(value))
	};
};

const agent = SAMPLE_PROS.find((p) => p.role === 'agent');
const lender = SAMPLE_PROS.find((p) => p.role === 'lender');

test('the squad has the core four roles', () => {
	assert.deepEqual(
		ROLES.map((r) => r.label),
		['Agent', 'Lender', 'Contractor', 'Property manager']
	);
});

test('search filters by role and by name or market', () => {
	assert.ok(searchPros(SAMPLE_PROS, { role: 'lender' }).every((p) => p.role === 'lender'));
	assert.deepEqual(
		searchPros(SAMPLE_PROS, { role: 'agent', query: 'aus' }).map((p) => p.market),
		['AUS']
	);
	assert.deepEqual(searchPros(SAMPLE_PROS, { query: 'nobody' }), []);
});

test('a broken store reads as an empty squad', () => {
	const storage = memoryStorage();
	storage.setItem('rt_squad', '{oops');
	assert.deepEqual(readSquad(storage), { members: [], assignments: {} });
});

test('adding the same pro twice keeps one', () => {
	const storage = memoryStorage();
	addMember(agent, storage);
	const squad = addMember(agent, storage);
	assert.equal(squad.members.length, 1);
});

test('assigning toggles and shows the member with their role', () => {
	const storage = memoryStorage();
	addMember(agent, storage);
	addMember(lender, storage);
	toggleAssignment('deal-1', agent.id, storage);
	const squad = toggleAssignment('deal-1', lender.id, storage);
	assert.deepEqual(
		assigneesOf(squad, 'deal-1').map((a) => a.role),
		['Agent', 'Lender']
	);
	const off = toggleAssignment('deal-1', agent.id, storage);
	assert.deepEqual(
		assigneesOf(off, 'deal-1').map((a) => a.id),
		[lender.id]
	);
});

test('removing a member takes them off every deal', () => {
	const storage = memoryStorage();
	addMember(agent, storage);
	toggleAssignment('deal-1', agent.id, storage);
	toggleAssignment('deal-2', agent.id, storage);
	const squad = removeMember(agent.id, storage);
	assert.deepEqual(squad.members, []);
	assert.deepEqual(assigneesOf(squad, 'deal-1'), []);
	assert.deepEqual(squad.assignments['deal-2'], []);
});
