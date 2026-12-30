import { dev } from '$app/env';
import { API_ORIGIN } from '$app/env/private';
import { redirectFor } from '#lib/redirects.js';
import { isResearch, serveResearch } from '#lib/server/research/serve.js';

const DEV_API_ORIGIN = 'http://localhost:8080';
const API_PREFIX = '/api/';
const HOP_BY_HOP = [
	'connection',
	'keep-alive',
	'transfer-encoding',
	'upgrade',
	'host',
	'content-length'
];

function apiOrigin() {
	return API_ORIGIN || (dev ? DEV_API_ORIGIN : '');
}

function forwardedHeaders(request, url) {
	const headers = new Headers(request.headers);
	for (const name of HOP_BY_HOP) headers.delete(name);
	headers.set('x-forwarded-host', url.host);
	headers.set('x-forwarded-proto', url.protocol.replace(':', ''));
	return headers;
}

async function proxyToApi({ request, url }) {
	const origin = apiOrigin();
	if (!origin) {
		return Response.json({ error: 'API_ORIGIN is not set on the web service.' }, { status: 503 });
	}
	const hasBody = request.method !== 'GET' && request.method !== 'HEAD';
	try {
		const upstream = await fetch(new URL(url.pathname + url.search, origin), {
			method: request.method,
			headers: forwardedHeaders(request, url),
			body: hasBody ? request.body : undefined,
			duplex: hasBody ? 'half' : undefined,
			redirect: 'manual'
		});
		const headers = new Headers(upstream.headers);
		headers.delete('content-encoding');
		headers.delete('content-length');
		return new Response(upstream.body, { status: upstream.status, headers });
	} catch {
		return Response.json({ error: 'The RealTalk API is unreachable.' }, { status: 502 });
	}
}

export function handleFetch({ event, request, fetch }) {
	const visitor = event.request.headers.get('x-forwarded-for');
	if (visitor && new URL(request.url).origin === event.url.origin)
		request.headers.set('x-forwarded-for', visitor);
	return fetch(request);
}

export async function handle({ event, resolve }) {
	if (isResearch(event.url.pathname)) return serveResearch(event, apiOrigin());
	if (event.url.pathname.startsWith(API_PREFIX)) return proxyToApi(event);
	const moved = redirectFor(event.url.pathname);
	if (moved) {
		const location = moved.includes('?') ? moved : moved + event.url.search;
		return new Response(null, { status: 301, headers: { location } });
	}
	return resolve(event);
}
