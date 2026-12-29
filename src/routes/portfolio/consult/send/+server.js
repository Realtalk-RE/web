import { error, json } from '@sveltejs/kit';
import { CONSULT_WEBHOOK_URL } from '$app/env/private';
import { featureOn } from '#lib/features.js';
import { readRequest } from '#lib/doors/consult.js';

const WINDOW_MS = 10 * 60 * 1000;
const MOST_TRIES = 5;
const MOST_REMEMBERED = 5000;
const tries = new Map();

function tooMany(ip) {
	const now = Date.now();
	const recent = (tries.get(ip) ?? []).filter((at) => now - at < WINDOW_MS);
	recent.push(now);
	if (tries.size > MOST_REMEMBERED) tries.clear();
	tries.set(ip, recent);
	return recent.length > MOST_TRIES;
}

export async function POST({ request, getClientAddress }) {
	if (!featureOn('consult')) error(404, 'Not found');
	if (!CONSULT_WEBHOOK_URL)
		return json(
			{ error: 'Requests aren’t connected yet, so we didn’t send this.' },
			{ status: 503 }
		);
	if (tooMany(getClientAddress()))
		return json({ error: 'Too many tries. Wait a few minutes.' }, { status: 429 });

	const read = readRequest(await request.json().catch(() => null));
	if (read.error) return json(read, { status: 400 });
	const { name, email, phone, about, message } = read.request;
	try {
		const res = await fetch(CONSULT_WEBHOOK_URL, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				text: `Consultation request\nName: ${name}\nEmail: ${email}\nPhone: ${phone || 'not given'}\nAbout: ${about || 'whole portfolio'}\n\n${message}`,
				...read.request
			})
		});
		if (!res.ok) throw new Error(`webhook ${res.status}`);
	} catch (err) {
		console.error('[consult]', err.message);
		return json({ error: 'We couldn’t send that. Try again.' }, { status: 502 });
	}
	return json({ ok: true });
}
