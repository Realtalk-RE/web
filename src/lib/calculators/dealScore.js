export const GROWTH_RATE = 0.03;
export const CASH_FLOW_PER_DOOR = 250;
export const LENDER_MINIMUM = 1.25;
export const FAIL_CAP = 40;

const clamp = (v) => Math.round(Math.max(0, Math.min(100, v)));

export function loanBalance(loan, annualRatePercent, payment, months) {
	const r = annualRatePercent / 1200;
	if (!r) return Math.max(loan - payment * months, 0);
	const growth = Math.pow(1 + r, months);
	return Math.max(loan * growth - (payment * (growth - 1)) / r, 0);
}

export function equityByYear({ price, loan, rate, payment, years = 10 }) {
	return Array.from(
		{ length: years + 1 },
		(_, y) => price * Math.pow(1 + GROWTH_RATE, y) - loanBalance(loan, rate, payment, y * 12)
	);
}

export function dealScore({ cashFlow, cashOnCash, dscr, capRate, equityShare, units = 1 }) {
	const parts = [
		{
			key: 'cashFlow',
			name: 'Cash flow',
			value: clamp((cashFlow / (CASH_FLOW_PER_DOOR * units)) * 100),
			weight: 2
		},
		{ key: 'return', name: 'Return', value: clamp((cashOnCash / 10) * 100), weight: 1 },
		{ key: 'lender', name: 'Lender', value: clamp(((dscr - 1) / 0.5) * 100), weight: 2 },
		{ key: 'cap', name: 'Cap rate', value: clamp((capRate / 8) * 100), weight: 1 },
		{ key: 'equity', name: 'Equity', value: clamp(equityShare * 100), weight: 1 }
	];
	const weights = parts.reduce((sum, p) => sum + p.weight, 0);
	const weighted = Math.round(parts.reduce((sum, p) => sum + p.value * p.weight, 0) / weights);
	const failed = cashFlow < 0 || dscr < 1;
	const total = failed ? Math.min(weighted, FAIL_CAP) : weighted;
	const word = failed
		? 'Capped at 40: it loses money or fails the lender test'
		: total >= 70
			? 'A strong deal'
			: total >= 50
				? 'A fair deal'
				: 'A weak deal';
	return { parts, total, failed, word };
}
