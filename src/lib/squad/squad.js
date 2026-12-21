import { coveredPlaces } from '#lib/places/places.js';

export const ROLES = [
	{ id: 'agent', icon: 'home', label: 'Agent', job: 'Finds deals and is your eyes on the ground' },
	{ id: 'lender', icon: 'bank', label: 'Lender', job: 'Gets you pre-approved before you shop' },
	{ id: 'contractor', icon: 'wrench', label: 'Contractor', job: 'Honest bids and the work' },
	{ id: 'manager', icon: 'key', label: 'Property manager', job: 'Places and keeps tenants' }
];

export const MARKETS = coveredPlaces.map((place) => ({ id: place.code, label: place.short }));

export const SIGN_UP_HREF = '/auth?next=%2Fdeals%23squad';

export const roleLabel = (id) => ROLES.find((r) => r.id === id)?.label ?? '';
export const marketLabel = (id) => MARKETS.find((m) => m.id === id)?.label ?? id ?? '';

export const emptySquad = () => ({ members: [], sent: [], received: [], joined: [] });

function toPerson(person) {
	return {
		id: String(person?.id ?? ''),
		name: String(person?.name ?? ''),
		role: String(person?.role ?? ''),
		market: String(person?.market ?? ''),
		avatar: String(person?.avatar_url ?? '')
	};
}

function toInvite(invite) {
	return {
		id: String(invite?.id ?? ''),
		status: String(invite?.status ?? 'pending'),
		person: toPerson(invite?.person)
	};
}

const invites = (list) => (Array.isArray(list) ? list.map(toInvite) : []);

export function toSquad(data) {
	return {
		members: invites(data?.members),
		sent: invites(data?.sent),
		received: invites(data?.received),
		joined: invites(data?.joined)
	};
}

export function toPros(data) {
	return (Array.isArray(data?.pros) ? data.pros : []).map((pro) => ({
		...toPerson(pro),
		invite: pro.invite ? { id: String(pro.invite.id), status: String(pro.invite.status) } : null
	}));
}

export function toPro(data) {
	const pro = data?.pro;
	return pro ? { role: pro.role, name: pro.name, market: pro.market } : null;
}

export function inviteFor(squad, personId) {
	return [...squad.members, ...squad.sent].find((i) => i.person.id === personId) ?? null;
}

export function peopleByRole(squad, role) {
	return [...squad.members, ...squad.sent].filter((i) => i.person.role === role);
}

export const STATE_LABEL = {
	pending: 'Invited',
	accepted: 'In your squad',
	declined: 'Declined'
};

export function errorMessage(status, detail = '') {
	if (status === 0) return 'Couldn’t reach RealTalk. Check your connection and try again.';
	if (status === 401) return 'Your session ended. Sign in again.';
	if (status === 404) return 'That invite is gone. It may have been answered or removed.';
	if ((status === 400 || status === 409) && detail) {
		return `${detail.charAt(0).toUpperCase()}${detail.slice(1)}.`;
	}
	return `Something went wrong (error ${status}). Try again.`;
}
