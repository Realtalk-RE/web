import { error } from '@sveltejs/kit';

const WAIT_MS = 4000;
const NOT_FOUND = 404;

export const onPhone = (headers) =>
	headers.get('sec-ch-ua-mobile') === '?1' || /Mobi/.test(headers.get('user-agent') ?? '');

export async function readApi(fetch, path) {
	try {
		const res = await fetch(`/api/v1${path}`, { signal: AbortSignal.timeout(WAIT_MS) });
		return { status: res.status, body: res.ok ? await res.json() : null };
	} catch {
		return { status: 0, body: null };
	}
}

export async function readOrMissing(fetch, path, message) {
	const { status, body } = await readApi(fetch, path);
	if (status === NOT_FOUND) error(NOT_FOUND, message);
	return body;
}
