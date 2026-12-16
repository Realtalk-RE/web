import { getToken } from 'svelte-clerk';
import {
	readMemberAnswers,
	readMemberCities,
	saveMemberAnswers,
	saveMemberCities
} from './member.js';
import { fromServer, planSync, toServer } from './memberSync.js';

async function request(method, body) {
	const headers = {};
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	const token = await getToken().catch(() => null);
	if (!token) return null;
	headers.Authorization = `Bearer ${token}`;
	const res = await fetch('/api/v1/me/member', {
		method,
		headers,
		body: body === undefined ? undefined : JSON.stringify(body)
	});
	if (!res.ok) return null;
	return res.json().catch(() => null);
}

function localAnswers() {
	const { role, strategies } = readMemberAnswers();
	return { role, strategies, cities: readMemberCities() };
}

export async function pushMember() {
	try {
		await request('PUT', toServer(localAnswers()));
	} catch {
		return;
	}
}

export async function pullMember() {
	try {
		const body = await request('GET');
		if (!body) return false;
		const plan = planSync(fromServer(body), localAnswers());
		if (plan.adopt) {
			saveMemberAnswers(plan.adopt);
			saveMemberCities(plan.adopt.cities);
			return true;
		}
		if (plan.push) await pushMember();
		return false;
	} catch {
		return false;
	}
}
