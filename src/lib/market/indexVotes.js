import { getToken } from 'svelte-clerk';

async function request(method, path, body) {
	const headers = {};
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	const token = await getToken().catch(() => null);
	if (token) headers.Authorization = `Bearer ${token}`;
	const res = await fetch(`/api/v1/index-votes${path}`, {
		method,
		headers,
		body: body === undefined ? undefined : JSON.stringify(body)
	});
	if (!res.ok) throw new Error('Could not reach the index vote.');
	return (await res.json()).scopes;
}

export const listIndexVotes = () => request('GET', '');

export const castIndexVote = (scope, answer) =>
	answer
		? request('PUT', `/${encodeURIComponent(scope)}`, { answer })
		: request('DELETE', `/${encodeURIComponent(scope)}`);
