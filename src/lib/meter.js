import { getToken } from 'svelte-clerk';
import { BETA } from '#lib/beta.js';

export const limits = { article: 5, calculator: 4 };

function month() {
	const now = new Date();
	return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

function useLocally(kind, item) {
	const limit = limits[kind];
	const key = `rt-meter:${month()}:${kind}`;
	let items;
	try {
		items = JSON.parse(localStorage.getItem(key) ?? '[]');
	} catch {
		items = [];
	}
	if (items.includes(item)) return { allowed: true, member: false, used: items.length, limit };
	if (items.length >= limit) return { allowed: false, member: false, used: items.length, limit };
	items.push(item);
	try {
		localStorage.setItem(key, JSON.stringify(items));
	} catch {}
	return { allowed: true, member: false, used: items.length, limit };
}

export async function useMeter(kind, item, { signedIn }) {
	if (BETA) return { allowed: true, member: true, used: 0, limit: limits[kind], signedIn };
	if (!signedIn) return { ...useLocally(kind, item), signedIn: false };
	try {
		const token = await getToken();
		const res = await fetch('/api/v1/meter', {
			method: 'POST',
			headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
			body: JSON.stringify({ kind, item })
		});
		if (!res.ok) throw new Error(`meter ${res.status}`);
		return { ...(await res.json()), signedIn: true };
	} catch {
		return { allowed: true, member: false, used: 0, limit: limits[kind], signedIn: true };
	}
}
