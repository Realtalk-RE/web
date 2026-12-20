import { json } from '@sveltejs/kit';
import { KIT_API_KEY } from '$app/env/private';

const KIT = 'https://api.kit.com/v4';
const TEXTLETTER_FORM_ID = 10130083;
const KIT_TAG = {
	behindTheShineNewsletter: 3452372,
	behindTheShineSmsOptIn: 25302029,
	seeingGreeneNewsletter: 25302028,
	sourceWebsiteOrPodcast: 25302034
};
const TAG_IDS = Object.values(KIT_TAG);

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const tries = new Map();

function tooMany(ip) {
	const now = Date.now();
	const recent = (tries.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
	recent.push(now);
	if (tries.size > 5000) tries.clear();
	tries.set(ip, recent);
	return recent.length > 5;
}

function normalizePhone(raw) {
	const text = String(raw ?? '').trim();
	const digits = text.replace(/\D/g, '');
	if (text.startsWith('+') && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
	if (digits.length === 10) return `+1${digits}`;
	if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
	return null;
}

async function kit(path, body, key) {
	const res = await fetch(KIT + path, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', 'X-Kit-Api-Key': key },
		body: JSON.stringify(body)
	});
	if (!res.ok) throw new Error(`Kit ${path} ${res.status}: ${(await res.text()).slice(0, 200)}`);
}

export async function POST({ request, getClientAddress }) {
	const key = KIT_API_KEY;
	if (!key) return json({ error: 'Signups aren’t connected yet.' }, { status: 503 });
	if (tooMany(getClientAddress())) {
		return json({ error: 'Too many tries. Wait a few minutes.' }, { status: 429 });
	}

	let body;
	try {
		body = await request.json();
	} catch {
		return json({ error: 'Something went wrong. Try again.' }, { status: 400 });
	}
	const email = String(body?.email ?? '')
		.trim()
		.toLowerCase();
	const phone = normalizePhone(body?.phone);
	if (!EMAIL.test(email) || email.length > 254) {
		return json({ error: 'Enter a valid email.', field: 'email' }, { status: 400 });
	}
	if (!phone)
		return json({ error: 'Enter a valid mobile number.', field: 'phone' }, { status: 400 });
	if (body?.consent !== true) {
		return json({ error: 'Check the box to sign up.', field: 'consent' }, { status: 400 });
	}

	try {
		await kit(
			'/subscribers',
			{
				email_address: email,
				fields: { phone_number: phone, want_to_sign_up_for_our_free_textletter: 'Yes' }
			},
			key
		);
		await kit(
			`/forms/${TEXTLETTER_FORM_ID}/subscribers`,
			{ email_address: email, referrer: 'https://realtalkrealestate.com/behind-the-shine' },
			key
		);
		for (const id of TAG_IDS) await kit(`/tags/${id}/subscribers`, { email_address: email }, key);
	} catch (err) {
		console.error('[behind-the-shine]', err.message);
		return json({ error: 'We couldn’t sign you up. Try again.' }, { status: 502 });
	}
	return json({ ok: true });
}
