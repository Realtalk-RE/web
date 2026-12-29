export const COSTS = [
	{ key: 'tax', label: 'Property tax', unit: 'year' },
	{ key: 'insurance', label: 'Insurance', unit: 'year' },
	{ key: 'management', label: 'Management', unit: 'percent' },
	{ key: 'repairs', label: 'Repairs and maintenance', unit: 'percent' },
	{ key: 'vacancy', label: 'Vacancy', unit: 'percent' },
	{ key: 'hoa', label: 'HOA', unit: 'month' },
	{ key: 'utilities', label: 'Utilities', unit: 'month' },
	{ key: 'other', label: 'Other', unit: 'month' }
];

export const PERCENT_COSTS = COSTS.filter((c) => c.unit === 'percent').map((c) => c.key);

export const isBlank = (value) => value === null || value === undefined || value === '';

export function usd(n) {
	const rounded = Math.round(n) || 0;
	return `${rounded < 0 ? '-' : ''}$${Math.abs(rounded).toLocaleString('en-US')}`;
}

export const signedUsd = (n) => `${Math.round(n) > 0 ? '+' : ''}${usd(n)}`;

export function percent(share) {
	const text = Math.abs(share * 100).toFixed(1);
	return `${share < 0 && text !== '0.0' ? '-' : ''}${text}%`;
}

export const usdOrDash = (n) => (isBlank(n) ? '–' : usd(n));

export const toneOf = (n) => (isBlank(n) ? undefined : n < 0 ? 'down' : 'up');

export function monthlyCost(value, unit, rent) {
	if (unit === 'year') return Math.round(value / 12);
	if (unit === 'percent') return Math.round((rent * value) / 100);
	return Math.round(value);
}

export function loanPart(loan, costs, payment = loan.payment) {
	if (isBlank(payment)) return null;
	if (!loan.escrow) return payment;
	return Math.max(0, payment - ((costs.tax || 0) + (costs.insurance || 0)) / 12);
}

export function costsOf(house, costs = house.costs, payments = house.loans.map((l) => l.payment)) {
	const lines = house.loans.map((loan, i) => {
		const part = loanPart(loan, costs, payments[i]);
		return {
			label: `${loan.kind} payment${loan.escrow ? ', loan part' : ''}`,
			amount: part === null ? null : Math.round(part)
		};
	});
	for (const { key, label, unit } of COSTS) {
		const value = costs[key];
		if (value === null) lines.push({ label, amount: null });
		else if (value)
			lines.push({
				label: unit === 'percent' ? `${label} (${value}%)` : label,
				amount: monthlyCost(value, unit, house.rent ?? 0)
			});
	}
	const total = lines.reduce((sum, line) => sum + (line.amount || 0), 0);
	const known = house.rent !== null && lines.every((line) => line.amount !== null);
	return { lines, total, known, cashFlow: known ? house.rent - total : null };
}

export const loanPayments = (house) =>
	house.loans.reduce((sum, loan) => sum + Math.round(loanPart(loan, house.costs) || 0), 0);

export const debtOf = (house) =>
	house.loans.some((loan) => loan.balance === null)
		? null
		: house.loans.reduce((sum, loan) => sum + loan.balance, 0);

export function equityOf(house) {
	const debt = debtOf(house);
	return debt === null || !house.value ? null : house.value - debt;
}

export const spentOn = (house) =>
	(house.put.down || 0) + (house.put.rehab || 0) + (house.put.misc || 0);

export const cashIn = (house) => Math.max(0, spentOn(house) - (house.put.credit || 0));

export function returnsOf(house) {
	const costs = costsOf(house);
	const { cashFlow } = costs;
	const equity = equityOf(house);
	const put = cashIn(house);
	const costsKnown =
		house.rent !== null && house.costs.tax !== null && house.costs.insurance !== null;
	return {
		cashFlow,
		equity,
		put,
		onEquity: equity === null || cashFlow === null || equity <= 0 ? null : (cashFlow * 12) / equity,
		onInvestment: cashFlow === null || !put ? null : (cashFlow * 12) / put,
		capRate:
			costsKnown && house.value
				? ((house.rent - (costs.total - loanPayments(house))) * 12) / house.value
				: null,
		growth: house.value && house.paid ? house.value - house.paid : null
	};
}

export const isKnown = (house) =>
	house.rent !== null &&
	costsOf(house).cashFlow !== null &&
	debtOf(house) !== null &&
	house.value > 0;

export function totalsFor(houses) {
	const totals = { value: 0, debt: 0, equity: 0, cashFlow: 0, noEquity: 0, noCashFlow: 0 };
	for (const house of houses) {
		const equity = equityOf(house);
		const { cashFlow } = costsOf(house);
		totals.value += house.value || 0;
		if (equity === null) totals.noEquity += 1;
		else {
			totals.equity += equity;
			totals.debt += debtOf(house);
		}
		if (cashFlow === null) totals.noCashFlow += 1;
		else totals.cashFlow += cashFlow;
	}
	const base = totals.equity + totals.debt;
	totals.ownedPercent =
		base > 0 ? Math.min(100, Math.max(0, Math.round((totals.equity / base) * 100))) : 0;
	return totals;
}

export const countOf = (n, one = 'property', many = 'properties') => `${n} ${n === 1 ? one : many}`;
