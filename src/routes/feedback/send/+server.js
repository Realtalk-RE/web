import { json } from '@sveltejs/kit';
import { FEEDBACK_WEBHOOK_URL } from '$app/env/private';
import { TESTING } from '#lib/testing/mode.js';
import { cleanDetails, noteText } from '#lib/testing/note.js';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_MESSAGE = TESTING ? 6000 : 2000;
const MAX_TRIES = TESTING ? 300 : 5;
const tries = new Map();

function tooMany(ip) {
	const now = Date.now();
	const recent = (tries.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
	recent.push(now);
	if (tries.size > 5000) tries.clear();
	tries.set(ip, recent);
	return recent.length > MAX_TRIES;
}

export async function POST({ request, getClientAddress }) {
	if (!FEEDBACK_WEBHOOK_URL) {
		return json({ error: 'Feedback isn’t connected yet.', fallback: true }, { status: 503 });
	}
	if (tooMany(getClientAddress())) {
		return json({ error: 'Too many tries. Wait a few minutes.' }, { status: 429 });
	}

	let body;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Something went wrong. Try again.' }, { status: 400 });
	}
	const message = String(body?.message ?? '').trim();
	const email = String(body?.email ?? '')
		.trim()
		.toLowerCase();
	const details = cleanDetails(body);
	if (message.length < 3) {
		return json({ error: 'Tell us what happened.', field: 'message' }, { status: 400 });
	}
	if (message.length > MAX_MESSAGE) {
		return json(
			{
				error: `That is too long. Keep it under ${MAX_MESSAGE.toLocaleString('en-US')} characters.`,
				field: 'message'
			},
			{ status: 400 }
		);
	}
	if (email && (!EMAIL.test(email) || email.length > 254)) {
		return json(
			{ error: 'Enter a valid email or leave it blank.', field: 'email' },
			{ status: 400 }
		);
	}

	try {
		const res = await fetch(FEEDBACK_WEBHOOK_URL, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				text: noteText({ message, email, ...details }),
				message,
				email,
				...details
			})
		});
		if (!res.ok) throw new Error(`webhook ${res.status}`);
	} catch (err) {
		console.error('[feedback]', err.message);
		return json({ error: 'We couldn’t send that. Try again.' }, { status: 502 });
	}
	return json({ ok: true });
}
