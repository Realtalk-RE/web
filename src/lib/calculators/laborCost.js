export const REHAB_TRADE_MIX = {
	carpenter: 0.25,
	painter: 0.15,
	drywall: 0.1,
	floor: 0.1,
	tile: 0.05,
	plumber: 0.1,
	electrician: 0.1,
	roofer: 0.05,
	hvac: 0.05,
	laborer: 0.05
};

export function laborIndex(trades, local, national) {
	const at = (list, t) => list[trades.indexOf(t)];
	const overall = at(local, 'construction') / at(national, 'construction') || 1;
	let sum = 0;
	for (const [trade, weight] of Object.entries(REHAB_TRADE_MIX)) {
		const here = at(local, trade);
		sum += weight * (here ? here / at(national, trade) : overall);
	}
	return Math.round(sum * 100);
}

export const zipLaborStep = {
	key: 'zip',
	label: 'ZIP code',
	hint: 'We use it to look up what contractors earn near the house.',
	question: 'What’s the ZIP code?',
	prefix: '',
	suffix: '',
	placeholder: '44102',
	canSkip: true,
	skipLabel: 'Skip, use national pay'
};

export const laborStep = {
	key: 'labor',
	label: 'Local labor cost',
	hint: 'How local contractor pay compares to the national average. We fill it in from the ZIP code. Leave blank for 100%.',
	question: 'How do local labor costs compare to the national average?',
	prefix: '',
	suffix: '% of national',
	placeholder: '100',
	canSkip: true
};

export const LABOR_CALCULATORS = new Set(['rehab']);

const cache = new Map();

export function fetchLaborCost(zip) {
	if (!/^\d{5}$/.test(zip)) return Promise.resolve(null);
	if (!cache.has(zip))
		cache.set(
			zip,
			fetch(`/analyze/labor-cost?zip=${zip}`)
				.then((r) => (r.ok ? r.json() : null))
				.catch(() => null)
		);
	return cache.get(zip);
}
