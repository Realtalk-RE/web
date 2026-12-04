// The free-use meter (ENG-699): 5 articles and 4 calculator runs a calendar month for
// non-members; members are never counted. Signed in, apps/server counts (POST /api/v1/meter)
// so clearing the browser doesn't reset it. Signed out, this browser counts, and the paywall
// asks them to sign in at the limit.
import { getToken } from 'svelte-clerk';
import { BETA } from '#lib/beta.js';

/** Mirrors metering.Limits in apps/server/internal/metering. */
export const limits = { article: 5, calculator: 4 };

function month() {
	const now = new Date();
	return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
}

/** Signed-out counting: the items used this month, per kind, in localStorage. */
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
	} catch {
		// Storage blocked (private window): let them through rather than gate on nothing.
	}
	return { allowed: true, member: false, used: items.length, limit };
}

/**
 * Count one article view or calculator run. `item` is the article id, or a fresh id per run.
 * Resolves { allowed, member, used, limit, signedIn }. If the meter can't be reached it lets
 * the person through — a broken meter shouldn't lock out reading.
 */
export async function useMeter(kind, item, { signedIn }) {
	// Beta: nothing is counted or limited.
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
