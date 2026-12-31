import { json } from '@sveltejs/kit';
import { KIT_API_KEY } from '$app/env/private';
import { KIT_TAG, cleanEmail, kit, tryLimit } from '#lib/server/kit.js';

const TEXTLETTER_FORM_ID = 10130083;
const TAG_IDS = Object.values(KIT_TAG);
const tooMany = tryLimit();

function normalizePhone(raw) {
	const text = String(raw ?? '').trim();
	const digits = text.replace(/\D/g, '');
	if (text.startsWith('+') && digits.length >= 8 && digits.length <= 15) return `+${digits}`;
	if (digits.length === 10) return `+1${digits}`;
	if (digits.length === 11 && digits.startsWith('1')) return `+${digits}`;
	return null;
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
	const email = cleanEmail(body?.email);
	const phone = normalizePhone(body?.phone);
	if (!email) {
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
