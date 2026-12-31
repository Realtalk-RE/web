const cache = new Map();

export function fetchZipHome(zip) {
	if (!/^\d{5}$/.test(zip)) return Promise.resolve(null);
	if (!cache.has(zip))
		cache.set(
			zip,
			fetch(`/estimators/area-home?zip=${zip}`)
				.then((r) => {
					if (r.ok) return r.json();
					if (r.status === 404) return null;
					throw new Error('zip home');
				})
				.catch(() => {
					cache.delete(zip);
					return null;
				})
		);
	return cache.get(zip);
}
