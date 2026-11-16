// Lightweight client-side cache for data that's safe to show stale briefly while a fresh
// fetch resolves — sessionStorage survives reloads within a tab, the in-memory map avoids
// reparsing JSON on every call within the same session. No new dependency on purpose: this
// is native caching for UX speed, not a data-fetching abstraction layer.
const memory = new Map();

export async function cached(key, fetcher, { ttlMs = 60_000 } = {}) {
	const now = Date.now();
	const hit = memory.get(key);
	if (hit && now - hit.at < ttlMs) return hit.value;

	if (typeof sessionStorage !== 'undefined') {
		const raw = sessionStorage.getItem(key);
		if (raw) {
			try {
				const stored = JSON.parse(raw);
				if (now - stored.at < ttlMs) {
					memory.set(key, stored);
					return stored.value;
				}
			} catch {
				// corrupt cache entry — fall through to a fresh fetch
			}
		}
	}

	const value = await fetcher();
	const entry = { value, at: now };
	memory.set(key, entry);
	if (typeof sessionStorage !== 'undefined') {
		try {
			sessionStorage.setItem(key, JSON.stringify(entry));
		} catch {
			// storage full/unavailable — in-memory cache still works
		}
	}
	return value;
}

/** Drop one cached entry, e.g. after an edit makes it stale. */
export function forget(key) {
	memory.delete(key);
	try {
		sessionStorage?.removeItem(key);
	} catch {
		// storage unavailable — the in-memory entry is gone, which is what matters
	}
}
