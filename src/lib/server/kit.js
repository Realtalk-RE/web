const KIT = 'https://api.kit.com/v4';
const WINDOW_MS = 10 * 60 * 1000;
const MAX_TRIES = 5;
const MAX_TRACKED = 5000;
const MAX_EMAIL_CHARS = 254;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const KIT_TAG = {
	behindTheShineNewsletter: 3452372,
	behindTheShineSmsOptIn: 25302029,
	seeingGreeneNewsletter: 25302028,
	sourceWebsiteOrPodcast: 25302034
};

export function cleanEmail(raw) {
	const email = String(raw ?? '')
		.trim()
		.toLowerCase();
	return EMAIL.test(email) && email.length <= MAX_EMAIL_CHARS ? email : '';
}

export function tryLimit() {
	const tries = new Map();
	return (ip) => {
		const now = Date.now();
		const recent = (tries.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
		recent.push(now);
		if (tries.size > MAX_TRACKED) tries.clear();
		tries.set(ip, recent);
		return recent.length > MAX_TRIES;
	};
}

export async function kit(path, body, key) {
	const res = await fetch(KIT + path, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', 'X-Kit-Api-Key': key },
		body: JSON.stringify(body)
	});
	if (!res.ok) throw new Error(`Kit ${path} ${res.status}: ${(await res.text()).slice(0, 200)}`);
}
