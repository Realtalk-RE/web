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
			} catch {}
		}
	}

	const value = await fetcher();
	const entry = { value, at: now };
	memory.set(key, entry);
	if (typeof sessionStorage !== 'undefined') {
		try {
			sessionStorage.setItem(key, JSON.stringify(entry));
		} catch {}
	}
	return value;
}

export function forget(key) {
	memory.delete(key);
	try {
		sessionStorage?.removeItem(key);
	} catch {}
}
