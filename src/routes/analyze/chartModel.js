import { findCalculator } from '#lib/calculators/index.js';
import { defaults } from '#lib/components/Calculator/calculators.js';

const blank = (value) => value === '' || value == null;
const num = (value) => (blank(value) ? 0 : Number(value) || 0);

const SHORT_LABELS = { 'Repairs and vacancy': 'Repairs' };

export function breakdownBars(summary) {
	const rows = summary?.rows ?? [];
	const lead = rows.find((row) => row.lead);
	if (!lead || rows.some((row) => row.display)) return [];
	const costs = rows.filter(
		(row) => !row.lead && !row.total && row.label !== 'Net operating income'
	);
	if (!costs.length) return [];
	const left = lead.amount - costs.reduce((sum, row) => sum + row.amount, 0);
	return [
		{ label: lead.label, amount: lead.amount, kind: 'income' },
		...costs.map((row) => ({
			label: SHORT_LABELS[row.label] ?? row.label,
			amount: row.amount,
			kind: 'cost'
		})),
		{
			label: left >= 0 ? 'Left over' : 'Short',
			amount: Math.abs(left),
			kind: left >= 0 ? 'profit' : 'loss'
		}
	];
}

function longTermExpenses(values) {
	if (!blank(values.ltrOpex)) return num(values.ltrOpex);
	const tax = blank(values.tax) ? defaults.tax : num(values.tax);
	const ins = blank(values.ins) ? defaults.ins : num(values.ins);
	const rent = num(values.ltrRent) || num(values.rent);
	return tax + ins + rent * 0.15;
}

export function rentalPick(values = {}) {
	const strategy = findCalculator('rental-strategy');
	if (!strategy || !(num(values.price) > 0)) return null;
	const f = strategy.figures({
		...values,
		ltrRent: blank(values.ltrRent) ? values.rent : values.ltrRent,
		ltrOpex: longTermExpenses(values)
	});
	const rows = f.rows
		.filter((row) => row.gross > 0)
		.map((row) => ({ key: row.key, name: row.name, cashFlow: row.cf, cashOnCash: row.coc }))
		.sort((a, b) => b.cashFlow - a.cashFlow);
	if (rows.length < 2) return null;
	return { best: rows[0], rows };
}
