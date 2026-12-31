import { json } from '@sveltejs/kit';
import { KIT_API_KEY } from '$app/env/private';
import { KIT_TAG, cleanEmail, kit, tryLimit } from '#lib/server/kit.js';

const tooMany = tryLimit();
const TAGS = [KIT_TAG.seeingGreeneNewsletter, KIT_TAG.sourceWebsiteOrPodcast];

export async function POST({ request, getClientAddress }) {
	const key = KIT_API_KEY;
	if (!key) return json({ error: 'Signups aren’t connected yet.' }, { status: 503 });
	if (tooMany(getClientAddress())) {
		return json({ error: 'Too many tries. Wait a few minutes.' }, { status: 429 });
	}
	const body = await request.json().catch(() => null);
	const email = cleanEmail(body?.email);
	if (!email) return json({ error: 'Enter a valid email.' }, { status: 400 });
	try {
		await kit('/subscribers', { email_address: email }, key);
		for (const id of TAGS) await kit(`/tags/${id}/subscribers`, { email_address: email }, key);
	} catch (err) {
		console.error('[newsletter]', err.message);
		return json({ error: 'We couldn’t sign you up. Try again.' }, { status: 502 });
	}
	return json({ ok: true });
}
