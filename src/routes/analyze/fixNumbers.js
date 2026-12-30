import { cashFlow, termYears } from '#lib/components/Calculator/cashFlow.js';
import { dealScore, equityByYear } from '#lib/calculators/dealScore.js';
import { closingOn } from '#lib/calculators/loan.js';
import { pmiOn, withCostsFilled } from '#lib/calculators/costs.js';

export const MIN_CASH_FLOW = 200;

export function evaluateDeal(values) {
	const price = Number(values.price) || 0;
	const downPercent = values.down === '' || values.down == null ? 25 : Number(values.down) || 0;
	const rate = values.rate === '' || values.rate == null ? 6.75 : Number(values.rate) || 0;
	const loan = price * (1 - downPercent / 100);
	const base = cashFlow(withCostsFilled(values));
	const pmi = pmiOn(loan, downPercent, values);
	const r = {
		...base,
		taxEstimated: values.tax === '' || values.tax == null,
		insEstimated: values.ins === '' || values.ins == null,
		pmi,
		cashFlow: base.cashFlow - pmi
	};
	const cashIn = price * (downPercent / 100) + closingOn(loan, values);
	const noi = r.rent - r.tax - r.ins - r.hoa - r.reserves;
	const payment = r.mortgage + pmi + r.tax + r.ins + r.hoa;
	const dscr = payment > 0 ? r.rent / payment : 0;
	const cashOnCash = cashIn > 0 ? ((r.cashFlow * 12) / cashIn) * 100 : 0;
	const capRate = price > 0 ? ((noi * 12) / price) * 100 : 0;
	const equity10 = equityByYear({
		price,
		loan,
		rate,
		payment: r.mortgage,
		years: Math.min(10, termYears(values))
	}).at(-1);
	const score = dealScore({
		cashFlow: r.cashFlow,
		cashOnCash,
		dscr,
		capRate,
		equityShare: price > 0 ? equity10 / price : 0,
		units: Number(values.units) || 1
	});
	return {
		price,
		downPercent,
		rate,
		r,
		loan,
		cashIn,
		noi,
		dscr,
		cashOnCash,
		capRate,
		equity10,
		score,
		good: r.cashFlow >= MIN_CASH_FLOW
	};
}

const MAX_PRICE_CUT = 0.15;
const MAX_RENT_RAISE = 0.15;
const MAX_RATE_DROP = 1;
const MAX_DOWN_RAISE = 10;
const MAX_DOWN = 40;
const RATE_STEP = 0.125;
const RENT_STEP = 10;
const DOWN_STEP = 1;
const PRICE_ROUND = 500;
const MAX_ROUNDS = 400;

export function fixNumbers(values) {
	const before = evaluateDeal(values);
	const start = {
		price: before.price,
		rent: before.r.rent,
		rate: before.rate,
		down: before.downPercent
	};
	const priceStep = Math.max(
		PRICE_ROUND,
		Math.round((start.price * 0.01) / PRICE_ROUND) * PRICE_ROUND
	);
	const levers = [
		{
			key: 'price',
			apply: (n) => ({ ...n, price: Math.max(n.price - priceStep, 0) }),
			allowed: (n) => n.price - priceStep >= start.price * (1 - MAX_PRICE_CUT)
		},
		{
			key: 'rent',
			apply: (n) => ({ ...n, rent: n.rent + RENT_STEP }),
			allowed: (n) => n.rent + RENT_STEP <= start.rent * (1 + MAX_RENT_RAISE)
		},
		{
			key: 'rate',
			apply: (n) => ({ ...n, rate: Math.round((n.rate - RATE_STEP) * 1000) / 1000 }),
			allowed: (n) => n.rate - RATE_STEP >= Math.max(start.rate - MAX_RATE_DROP, 0)
		},
		{
			key: 'down',
			apply: (n) => ({ ...n, down: n.down + DOWN_STEP }),
			allowed: (n) => n.down + DOWN_STEP <= Math.min(start.down + MAX_DOWN_RAISE, MAX_DOWN)
		}
	];
	const asValues = (n) => ({
		...values,
		price: String(n.price),
		rent: String(n.rent),
		rate: String(n.rate),
		down: String(n.down)
	});

	let now = { ...start };
	let turn = 0;
	let after = before;
	for (let round = 0; round < MAX_ROUNDS && !after.good; round++) {
		let moved = false;
		for (let tried = 0; tried < levers.length && !moved; tried++) {
			const lever = levers[(turn + tried) % levers.length];
			if (!lever.allowed(now)) continue;
			now = lever.apply(now);
			turn = (turn + tried + 1) % levers.length;
			moved = true;
		}
		if (!moved) break;
		after = evaluateDeal(asValues(now));
	}

	const patch = {
		price: String(now.price),
		rent: String(now.rent),
		rate: String(now.rate),
		down: String(now.down)
	};
	const changes = ['price', 'down', 'rate', 'rent']
		.filter((key) => now[key] !== start[key])
		.map((key) => ({ key, from: start[key], to: now[key] }));
	return { patch, changes, before, after, fixed: after.good };
}
