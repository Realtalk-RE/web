import { returns } from './makeItWork.js';

const STEPS_EACH_WAY = 40;
const REACH = 0.4;
const LOWEST_SHARE = 0.3;

const RULES = {
	'cash-flow': 'clear $200 a month',
	brrrr: 'give all your cash back at the refi',
	'house-hack': 'have the rent cover your whole monthly cost',
	dscr: 'have the rent cover the loan 1.25 times'
};

export const ruleFor = (calculator) => RULES[calculator.id] ?? 'stop losing money';

const asksPrice = (calculator) => calculator.steps.some((step) => step.key === 'price');

function niceStep(price) {
	const raw = (price * REACH) / STEPS_EACH_WAY;
	const size = 10 ** Math.floor(Math.log10(raw));
	return Math.max(1, ([5, 2.5, 1].find((n) => n * size <= raw) ?? 1) * size);
}

export function priceRange(price) {
	const step = niceStep(price);
	const reach = Math.floor((price * REACH) / step);
	return { step, reach };
}

export function priceAt(price, step, offset) {
	if (!offset) return price;
	return Math.round((price + offset * step) / step) * step;
}

export function highestWorking(price, { step, reach }, works) {
	const at = (offset) => works(priceAt(price, step, offset));
	let low = -Math.floor((price * (1 - LOWEST_SHARE)) / step);
	let high = reach;
	if (at(high)) return high;
	if (!at(low)) return null;
	while (high - low > 1) {
		const middle = Math.floor((low + high) / 2);
		if (at(middle)) low = middle;
		else high = middle;
	}
	return low;
}

export function dealWorks(calculator, values) {
	try {
		return !!calculator.run(values).up;
	} catch {
		return false;
	}
}

export function cashReturn(calculator, values) {
	if (!asksPrice(calculator) || !(Number(values.price) > 0)) return null;
	try {
		if (calculator.id === 'brrrr') {
			const { cashFlow, cashIn } = calculator.figures(values);
			const value = ((cashFlow * 12) / cashIn) * 100;
			return cashFlow > 0 && cashIn > 0 && Number.isFinite(value)
				? { value, label: 'Cash-on-cash, on the cash you first put in' }
				: null;
		}
		const row = calculator
			.receipt?.(values)
			?.ratios?.find((ratio) => /^cash.on.cash/i.test(ratio.label));
		return row && Number.isFinite(row.value)
			? { value: row.value, label: 'Cash-on-cash return' }
			: null;
	} catch {
		return null;
	}
}

const ROUNDING = 0.05;

export function dealReturn(calculator, values) {
	if (calculator.id === 'brrrr') return cashReturn(calculator, values);
	if (!(Number(values.price) > 0)) return null;
	const { cash } = returns(calculator, values);
	return Number.isFinite(cash)
		? { value: cash, label: 'Cash-on-cash, closing costs counted' }
		: null;
}

export function returnNow(calculator, values) {
	try {
		if (calculator.id !== 'flip') return dealReturn(calculator, values)?.value ?? null;
		const { profit, cashIn } = calculator.figures(values);
		return cashIn > 0 ? (profit / cashIn) * 100 : null;
	} catch {
		return null;
	}
}

export const meetsGoal = (calculator, values, goal) =>
	goal === null || (dealReturn(calculator, values)?.value ?? -Infinity) >= goal - ROUNDING;
