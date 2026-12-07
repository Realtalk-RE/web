const EXTRA_BEDROOM = 0.15;

export const zipStep = {
	key: 'zip',
	label: 'ZIP code',
	hint: 'We use it to look up HUD’s fair market rent for you.',
	question: 'What’s the ZIP code?',
	prefix: '',
	suffix: '',
	placeholder: '44102'
};

export const bedsStep = {
	key: 'beds',
	label: 'Bedrooms',
	hint: 'Legal bedrooms only. HUD sets the rent by bedroom count.',
	question: 'How many bedrooms does it have?',
	prefix: '',
	suffix: 'bedrooms',
	placeholder: '3'
};

export function zipFrom(address) {
	const found = String(address ?? '').match(
		/\b\d{5}(?=(-\d{4})?\s*(,?\s*(USA|US|United States))?\s*$)/i
	);
	return found ? found[0] : '';
}

export function rentFor(rents, beds) {
	if (!rents?.length) return 0;
	const n = Math.max(0, Math.round(Number(beds) || 0));
	if (n <= 4) return rents[n];
	return Math.round(rents[4] * (1 + EXTRA_BEDROOM * (n - 4)));
}

const cache = new Map();

export function fetchHudRent(zip) {
	if (!/^\d{5}$/.test(zip)) return Promise.resolve(null);
	if (!cache.has(zip))
		cache.set(
			zip,
			fetch(`/analyze/hud-rent?zip=${zip}`)
				.then((r) => (r.ok ? r.json() : null))
				.catch(() => null)
		);
	return cache.get(zip);
}

export const HUD_KEYS = ['fmr'];

export const HUD_FILLS = {
	'section-8-cash-flow': (rents, beds) => ({ fmr: rentFor(rents, beds) })
};
