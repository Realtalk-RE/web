const VISITOR_KEY = 'rt-visitor';

function visitorKey() {
	try {
		let key = localStorage.getItem(VISITOR_KEY);
		if (!key) {
			key = crypto.randomUUID();
			localStorage.setItem(VISITOR_KEY, key);
		}
		return key;
	} catch {
		return crypto.randomUUID();
	}
}

async function sessionToken() {
	try {
		return (await globalThis.Clerk?.session?.getToken()) ?? '';
	} catch {
		return '';
	}
}

export async function trackVisit(pathname) {
	if (pathname.startsWith('/admin')) return;
	try {
		const token = await sessionToken();
		const headers = { 'Content-Type': 'application/json' };
		if (token) headers.Authorization = `Bearer ${token}`;
		await fetch('/api/v1/traffic/visit', {
			method: 'POST',
			headers,
			keepalive: true,
			body: JSON.stringify({ path: pathname, visitor: visitorKey() })
		});
	} catch {
		return;
	}
}

export async function trafficSummary(token) {
	const res = await fetch('/api/v1/traffic/summary', {
		headers: { Authorization: `Bearer ${token}` }
	});
	if (res.status === 403) return { access: 'denied' };
	if (!res.ok) throw new Error('Could not load traffic.');
	return { access: 'allowed', ...(await res.json()) };
}
