import { findCalculator } from '#lib/calculators/index.js';
import { withCostsFilled } from '#lib/calculators/costs.js';
import { formatValue } from '#lib/components/Calculator/calculators.js';
import { hoaDues, setAsideShare } from '#lib/components/Calculator/cashFlow.js';
import { MIN_CASH_FLOW } from './fixNumbers.js';

const blank = (value) => value === '' || value == null;
const num = (value) => (blank(value) ? 0 : Number(value) || 0);

function longTermExpenses(values) {
	if (!blank(values.ltrOpex)) return num(values.ltrOpex);
	const { tax, ins } = withCostsFilled(values);
	const rent = num(values.ltrRent) || num(values.rent);
	return num(tax) + num(ins) + hoaDues(values) + rent * setAsideShare(values);
}

export function rentalPick(values = {}) {
	const strategy = findCalculator('rental-strategy');
	if (!strategy || !(num(values.price) > 0)) return null;
	const f = strategy.figures({
		...values,
		ltrRent: blank(values.ltrRent) ? values.rent : values.ltrRent,
		ltrOpex: longTermExpenses(values)
	});
	const own = { mtr: 'mid-term', str: 'short-term' };
	const rows = f.rows
		.map((row) => (own[row.key] ? findCalculator(own[row.key]).figures(values).r : row))
		.filter((row) => row.gross > 0)
		.map((row) => ({ key: row.key, name: row.name, cashFlow: row.cf, cashOnCash: row.coc }))
		.sort((a, b) => b.cashFlow - a.cashFlow);
	if (rows.length < 2) return null;
	return { best: rows[0], rows };
}

const MONEY_LINES = {
	'cash-flow': (v, good, value) =>
		good
			? ['This will cash flow', `You keep ${v} a month after every bill.`]
			: value >= 0
				? [
						'This barely cash flows',
						`Only ${v} a month after every bill. Aim for ${formatValue(MIN_CASH_FLOW, 'money')} or more.`
					]
				: ['This won’t cash flow', `You’d pay ${v} a month out of your own pocket.`],
	brrrr: (v, good, value, summary) => {
		const after = summary?.rows?.find((r) => r.label === 'Cash flow after the refi');
		const flow = after
			? ` After the refi it ${after.amount >= 0 ? 'cash flows' : 'costs you'} ${formatValue(Math.abs(after.amount), 'money')} a month.`
			: '';
		return good
			? [
					`You get ${v} back after the refi`,
					`All the cash you put in comes back out, and then some.${flow}`
				]
			: [`${v} stays stuck in the deal`, `The refi doesn’t pay back everything you put in.${flow}`];
	},
	dscr: (v, good) =>
		good
			? [
					'A lender will likely say yes',
					`Rent covers the payment ${v}. Lenders want 1.25× or more.`
				]
			: [
					'A lender will likely say no',
					`Rent covers the payment ${v}. Lenders want 1.25× or more.`
				],
	'house-hack': (v, good) =>
		good
			? [
					`You live there free, plus ${v} a month`,
					'The other units pay the whole mortgage and bills.'
				]
			: [`Living there costs you ${v} a month`, 'That’s what you pay after the other units’ rent.'],
	flip: (v, good) =>
		good
			? [`This flip makes ${v}`, 'Profit after the rehab, closing on both ends and holding costs.']
			: [`This flip loses ${v}`, 'Costs eat more than the sale brings in.']
};

const RENTAL_TERMS = { 'short-term': 'short-term', 'mid-term': 'mid-term' };

export function verdictBanner(id, summary, good) {
	if (!summary) return null;
	const v = formatValue(Math.abs(summary.value), summary.format);
	let lines = MONEY_LINES[id]?.(v, good, summary.value, summary);
	if (!lines && RENTAL_TERMS[id]) {
		lines = good
			? [
					`This will cash flow as a ${RENTAL_TERMS[id]} rental`,
					`You keep ${v} a month after expenses, management and the mortgage.`
				]
			: [
					`This won’t cash flow as a ${RENTAL_TERMS[id]} rental`,
					`You’d pay ${v} a month out of your own pocket.`
				];
	}
	if (!lines) lines = [summary.label, summary.note ?? ''];
	return { good, headline: lines[0], detail: lines[1] };
}

const LOAN_ROWS = new Set(['Mortgage', 'Loan payments']);

export function monthlyCosts(summary) {
	const rows = summary?.rows ?? [];
	if (!rows.some((row) => row.lead) || rows.some((row) => row.display)) return null;
	const costs = rows.filter(
		(row) => !row.lead && !row.total && row.label !== 'Net operating income'
	);
	if (!costs.some((row) => LOAN_ROWS.has(row.label))) return null;
	return costs.reduce((sum, row) => sum + row.amount, 0);
}
