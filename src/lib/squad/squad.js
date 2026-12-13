const STORE = 'rt_squad';

export const ROLES = [
	{ id: 'agent', label: 'Agent', job: 'Finds deals and is your eyes on the ground' },
	{ id: 'lender', label: 'Lender', job: 'Gets you pre-approved before you shop' },
	{ id: 'contractor', label: 'Contractor', job: 'Honest bids and the work' },
	{ id: 'manager', label: 'Property manager', job: 'Places and keeps tenants' }
];

export const SAMPLE_PROS = [
	{ id: 'agent:sample-1', role: 'agent', name: 'Sample agent A', market: 'PHX' },
	{ id: 'agent:sample-2', role: 'agent', name: 'Sample agent B', market: 'AUS' },
	{ id: 'agent:sample-3', role: 'agent', name: 'Sample agent C', market: 'IND' },
	{ id: 'lender:sample-1', role: 'lender', name: 'Sample lender A', market: 'PHX' },
	{ id: 'lender:sample-2', role: 'lender', name: 'Sample lender B', market: 'DFW' },
	{ id: 'contractor:sample-1', role: 'contractor', name: 'Sample contractor A', market: 'PHX' },
	{ id: 'contractor:sample-2', role: 'contractor', name: 'Sample contractor B', market: 'IND' },
	{ id: 'manager:sample-1', role: 'manager', name: 'Sample manager A', market: 'PHX' },
	{ id: 'manager:sample-2', role: 'manager', name: 'Sample manager B', market: 'AUS' }
];

export const roleLabel = (id) => ROLES.find((r) => r.id === id)?.label ?? '';

export function searchPros(pros, { role = '', query = '' } = {}) {
	const words = query.trim().toLowerCase();
	return pros.filter(
		(p) =>
			(!role || p.role === role) &&
			(!words || `${p.name} ${p.market}`.toLowerCase().includes(words))
	);
}

function emptySquad() {
	return { members: [], assignments: {} };
}

export function readSquad(storage = globalThis.localStorage) {
	try {
		const saved = JSON.parse(storage?.getItem(STORE) ?? 'null');
		if (!saved || typeof saved !== 'object') return emptySquad();
		return {
			members: Array.isArray(saved.members) ? saved.members : [],
			assignments:
				saved.assignments && typeof saved.assignments === 'object' ? saved.assignments : {}
		};
	} catch {
		return emptySquad();
	}
}

function writeSquad(squad, storage) {
	try {
		storage?.setItem(STORE, JSON.stringify(squad));
	} catch {
		return squad;
	}
	return squad;
}

export function addMember(pro, storage = globalThis.localStorage) {
	const squad = readSquad(storage);
	if (squad.members.some((m) => m.id === pro.id)) return squad;
	const member = { id: pro.id, role: pro.role, name: pro.name, market: pro.market ?? '' };
	return writeSquad({ ...squad, members: [...squad.members, member] }, storage);
}

export function removeMember(id, storage = globalThis.localStorage) {
	const squad = readSquad(storage);
	const assignments = Object.fromEntries(
		Object.entries(squad.assignments).map(([deal, ids]) => [deal, ids.filter((m) => m !== id)])
	);
	return writeSquad({ members: squad.members.filter((m) => m.id !== id), assignments }, storage);
}

export function toggleAssignment(dealId, memberId, storage = globalThis.localStorage) {
	const squad = readSquad(storage);
	const current = squad.assignments[dealId] ?? [];
	const next = current.includes(memberId)
		? current.filter((id) => id !== memberId)
		: [...current, memberId];
	return writeSquad({ ...squad, assignments: { ...squad.assignments, [dealId]: next } }, storage);
}

export function assigneesOf(squad, dealId) {
	const ids = squad.assignments[dealId] ?? [];
	return squad.members
		.filter((m) => ids.includes(m.id))
		.map((m) => ({ id: m.id, name: m.name, role: roleLabel(m.role) }));
}
