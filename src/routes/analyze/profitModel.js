import { loanBalance } from '#lib/calculators/dealScore.js';

const PROFIT_YEARS = 10;
const MONTHS = 12;
const TIED_UP = /^cash (you put in|in|to get started)$/i;
const RETURN = /^(cash.on.cash|return on cost)/i;

const LOAN = new Set(['Mortgage', 'Loan payments']);
const SET_ASIDE = new Set([
	'Vacancy',
	'Maintenance',
	'Capital expenditures',
	'Repairs and vacancy',
	'Set aside'
]);
const PROJECTS = new Set(['flip', 'brrrr']);
const PROJECT_PARTS = { Purchase: 'buy', Rehab: 'rehab' };
const PART_NAMES = {
	loan: 'Loan',
	bills: 'Bills',
	reserve: 'Set aside',
	buy: 'Purchase',
	rehab: 'Rehab',
	fees: 'Fees'
};

const partOf = (id, label) => {
	if (PROJECTS.has(id)) return PROJECT_PARTS[label] ?? 'fees';
	if (LOAN.has(label)) return 'loan';
	return SET_ASIDE.has(label) ? 'reserve' : 'bills';
};

function grouped(id, rows) {
	const order = PROJECTS.has(id) ? ['buy', 'rehab', 'fees'] : ['loan', 'bills', 'reserve'];
	return order
		.map((key) => ({
			key,
			label: PART_NAMES[key],
			amount: rows
				.filter((row) => partOf(id, row.label) === key)
				.reduce((sum, row) => sum + row.amount, 0)
		}))
		.filter((part) => part.amount > 0);
}

function withProfit(parts, lead, profit) {
	const end =
		profit >= 0
			? { key: 'profit', label: 'Profit', amount: profit }
			: { key: 'loss', label: 'Loss', amount: -profit };
	return [...parts, end]
		.filter((part) => part.amount > 0)
		.map((part) => ({ ...part, share: lead > 0 ? (part.amount / lead) * 100 : 0 }));
}

export function flowSteps({ income, parts }) {
	let left = income.amount;
	const spans = [{ key: 'income', ...income, share: 100, top: income.amount, bottom: 0 }];
	for (const part of parts) {
		if (part.key === 'loss') spans.push({ ...part, top: 0, bottom: -part.amount });
		else spans.push({ ...part, top: left, bottom: left - part.amount });
		left -= part.amount;
	}
	const high = Math.max(...spans.map((span) => span.top));
	const low = Math.min(...spans.map((span) => span.bottom));
	const share = (amount) => (amount / (high - low || 1)) * 100;
	return {
		zero: share(high),
		steps: spans.map(({ top, bottom, ...span }) => ({
			...span,
			start: share(high - top),
			height: share(top - bottom)
		}))
	};
}

function paidDownInAYear(id, loan, figures) {
	const debt =
		id === 'brrrr'
			? { amount: figures.loan, rate: figures.refiRate, payment: figures.payment }
			: loan;
	if (!(debt?.amount > 0)) return 0;
	return debt.amount - loanBalance(debt.amount, debt.rate, debt.payment, MONTHS);
}

const monthlyWords = (id, value) => {
	if (id === 'house-hack' && value < 0) return 'What living there costs you';
	return value < 0 ? 'Loss a month' : 'Profit a month';
};

function headline(id, summary, figures) {
	if (id === 'flip')
		return {
			label: summary.value < 0 ? 'Loss on the flip' : 'Profit on the flip',
			value: summary.value,
			per: '',
			sub: 'After the rehab, both closings and holding costs'
		};
	if (id === 'brrrr') {
		const value = figures.back + figures.arv - figures.loan;
		return {
			label: value < 0 ? 'Loss on paper' : 'Profit on paper',
			value,
			per: '',
			sub: 'Value after rehab minus everything it cost, before any sale'
		};
	}
	if (summary.per === '/mo')
		return { label: monthlyWords(id, summary.value), value: summary.value, per: '/mo', sub: '' };
	return {
		label: `Profit over ${figures?.t ?? PROFIT_YEARS} years`,
		value: summary.value,
		per: '',
		sub: 'Everything the house builds for you, not only cash'
	};
}

function pillars(summary) {
	const parts = summary.rows
		.filter((row) => !row.lead && row.amount !== 0)
		.map((row, i) => ({
			key: `pillar-${i + 1}`,
			label: row.label.replace('Appreciation', 'Appre\u00adciation'),
			amount: row.amount
		}));
	if (!(summary.value > 0) || parts.some((part) => part.amount < 0)) return [];
	return parts.map((part) => ({ ...part, share: (part.amount / summary.value) * 100 }));
}

export function profitView({ id, summary, figures = null, ratios = [], loan = null }) {
	if (!summary || !Number.isFinite(summary.value)) return null;
	const top = headline(id, summary, figures);
	if (!Number.isFinite(top.value)) return null;
	const monthly =
		summary.per === '/mo'
			? summary.value
			: id === 'brrrr' && figures.rent > 0
				? figures.cashFlow
				: null;
	const rows = summary.rows ?? [];
	const wealth = !PROJECTS.has(id) && summary.per !== '/mo';
	const income =
		id === 'brrrr'
			? { label: 'Value after rehab', amount: figures.arv }
			: { label: rows[0]?.label ?? '', amount: rows[0]?.amount ?? 0 };
	const costs = rows.filter((row) => !row.lead && !row.display);
	const parts = wealth
		? pillars(summary)
		: withProfit(grouped(id, costs), income.amount, top.value);
	const paidDown = monthly == null ? 0 : paidDownInAYear(id, loan, figures);
	const numbers = [
		id === 'brrrr' && { label: summary.label, value: summary.value, format: summary.format },
		monthly != null && {
			label: monthly < 0 ? 'Loss a year' : 'Profit a year',
			value: monthly * MONTHS,
			format: 'money'
		},
		...ratios
			.filter((row) => !RETURN.test(row.label) && !TIED_UP.test(row.label))
			.map(({ label, value, format }) => ({ label, value, format })),
		paidDown > 0 && {
			label: 'Loan paid down in the first year',
			value: paidDown,
			format: 'money'
		},
		...ratios
			.filter((row) => TIED_UP.test(row.label))
			.map(({ value, format }) => ({ label: 'Cash you put in', value, format }))
	].filter(Boolean);
	return {
		...top,
		income,
		parts,
		per: top.per,
		adds: wealth,
		out: costs.reduce((sum, row) => sum + row.amount, 0),
		numbers
	};
}
