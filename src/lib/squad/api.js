import { getToken } from 'svelte-clerk';
import { errorMessage, toPro, toPros, toSquad } from './squad.js';

export class SquadError extends Error {
	constructor(message, status) {
		super(message);
		this.status = status;
	}
}

async function request(method, path, body) {
	const headers = {};
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	const token = await getToken().catch(() => null);
	if (token) headers.Authorization = `Bearer ${token}`;
	let res;
	try {
		res = await fetch(`/api/v1/squad${path}`, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch {
		throw new SquadError(errorMessage(0), 0);
	}
	const data = await res.json().catch(() => null);
	if (!res.ok || !data) throw new SquadError(errorMessage(res.status, data?.error), res.status);
	return data;
}

const invitePath = (id, action = '') =>
	`/invites/${encodeURIComponent(id)}${action ? `/${action}` : ''}`;

export const loadSquad = async () => toSquad(await request('GET', ''));

export const loadMe = async () => toPro(await request('GET', '/me'));

export const saveMe = async (pro) => toPro(await request('PUT', '/me', pro));

export const removeMe = async () => toPro(await request('DELETE', '/me'));

export async function searchPros({ role = '', query = '' } = {}) {
	const params = new URLSearchParams();
	if (role) params.set('role', role);
	if (query.trim()) params.set('q', query.trim());
	const suffix = params.size ? `?${params}` : '';
	return toPros(await request('GET', `/pros${suffix}`));
}

export const invite = async (proId) =>
	toSquad(await request('POST', '/invites', { pro_id: proId }));

export const accept = async (id) => toSquad(await request('POST', invitePath(id, 'accept')));

export const decline = async (id) => toSquad(await request('POST', invitePath(id, 'decline')));

export const removeInvite = async (id) => toSquad(await request('DELETE', invitePath(id)));
