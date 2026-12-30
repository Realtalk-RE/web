import { has, numberFor } from './makeItWork.js';

const MOST_PRICE_CUT = 0.15;
const DEEPEST_PRICE_CUT = 0.7;
const MOST_RENT_RAISE = 0.15;
const MOST_RATE_DROP = 1;
const MOST_DOWN_RAISE = 10;
const MOST_DOWN = 40;
const RATE_STEP = 0.125;
const PRICE_ROUND = 500;

const RENTS = {
	'cash-flow': 'rent',
	dscr: 'rent',
	'house-hack': 'rent',
	'better-than-cash-flow': 'rent',
	'short-term': 'adr',
	'mid-term': 'mtrRent'
};
const PRICE_ONLY = new Set(['flip', 'brrrr']);

function leversFor(calculator, start) {
	const priceStep = Math.max(
		PRICE_ROUND,
		Math.round((start.price * 0.01) / PRICE_ROUND) * PRICE_ROUND
	);
	const rentKey = RENTS[calculator.id];
	const rentStep = rentKey === 'adr' ? 1 : 10;
	const cheaper = (n) => Math.floor((n - priceStep) / PRICE_ROUND) * PRICE_ROUND;
	const price = {
		key: 'price',
		next: cheaper,
		limit: (n) => n >= start.price * (1 - MOST_PRICE_CUT)
	};
	const levers = PRICE_ONLY.has(calculator.id)
		? [price]
		: [
				price,
				{
					key: rentKey,
					next: (n) => n + rentStep,
					limit: (n) => n <= start[rentKey] * (1 + MOST_RENT_RAISE)
				},
				{
					key: 'rate',
					next: (n) => Math.round((n - RATE_STEP) * 1000) / 1000,
					limit: (n) => n >= Math.max(start.rate - MOST_RATE_DROP, 0)
				},
				{
					key: 'down',
					next: (n) => n + 1,
					limit: (n) => n <= Math.min(start.down + MOST_DOWN_RAISE, MOST_DOWN)
				}
			];
	const deeper = { ...price, limit: (n) => n > 0 && n >= start.price * (1 - DEEPEST_PRICE_CUT) };
	return { levers: levers.filter((l) => has(calculator, l.key)), deeper };
}

export function workingDeal(calculator, values, works) {
	const keys = ['price', 'down', 'rate', RENTS[calculator.id]].filter((k) => has(calculator, k));
	const start = Object.fromEntries(keys.map((k) => [k, numberFor(calculator, values, k)]));
	const { levers, deeper } = leversFor(calculator, start);
	const now = { ...start };
	const changed = () => keys.filter((key) => now[key] !== start[key]);
	const patchNow = () => Object.fromEntries(changed().map((key) => [key, String(now[key])]));
	const working = () => works({ ...values, ...patchNow() });
	const move = (lever) => {
		const next = lever.next(now[lever.key]);
		if (!lever.limit(next)) return false;
		now[lever.key] = next;
		return true;
	};

	let fixed = working();
	let open = [...levers];
	while (!fixed && open.length) {
		const stuck = new Set();
		for (const lever of open) {
			if (!move(lever)) stuck.add(lever);
			else if ((fixed = working())) break;
		}
		open = open.filter((lever) => !stuck.has(lever));
	}
	while (!fixed && start.price > 0 && move(deeper)) fixed = working();

	return {
		fixed,
		patch: patchNow(),
		undo: Object.fromEntries(changed().map((key) => [key, values[key] ?? ''])),
		changes: changed().map((key) => ({ key, from: start[key], to: now[key] })),
		priceCut: start.price > 0 ? 1 - now.price / start.price : 0,
		steep: start.price > 0 && now.price < start.price * (1 - MOST_PRICE_CUT)
	};
}
