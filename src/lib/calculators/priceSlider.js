const STEPS_EACH_WAY = 40;
const REACH = 0.4;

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
