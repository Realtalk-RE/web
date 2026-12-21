import { cashFlowSteps, expenseDefaults, isBlank } from '#lib/components/Calculator/cashFlow.js';

const stepOf = (key) => cashFlowSteps.find((s) => s.key === key);
const share = (values, key) =>
	(isBlank(values?.[key]) ? expenseDefaults[key] : Number(values[key]) || 0) / 100;
const dues = (values) => (isBlank(values?.hoa) ? expenseDefaults.hoa : Number(values.hoa) || 0);

const PLANS = {
	'house-hack': { keys: ['hoa', 'maintenance', 'capex', 'management'], counted: true },
	dscr: { keys: ['hoa', 'maintenance', 'capex', 'management'] },
	'short-term': { keys: ['hoa', 'maintenance', 'capex'] },
	'mid-term': { keys: ['hoa', 'maintenance', 'capex'] }
};

function extraRows(keys, values, income) {
	const rows = [];
	if (keys.includes('hoa') && dues(values) > 0) rows.push({ label: 'HOA', amount: dues(values) });
	for (const [key, label] of [
		['maintenance', 'Maintenance'],
		['capex', 'Capital expenditures'],
		['management', 'Property management']
	]) {
		if (!keys.includes(key)) continue;
		const amount = income * share(values, key);
		if (amount > 0) rows.push({ label, amount });
	}
	return rows;
}

export function withExtraCosts(calc) {
	const plan = PLANS[calc.id];
	if (!plan) return calc;
	const have = new Set(calc.steps.map((s) => s.key));
	const added = plan.keys
		.filter((k) => !have.has(k))
		.map(stepOf)
		.filter(Boolean);
	const outGroup = (calc.fields ?? []).find((g) => g.label === 'Money out');
	const fields = (calc.fields ?? []).map((g) =>
		g === outGroup
			? { ...g, keys: [...g.keys, ...plan.keys.filter((k) => !g.keys.includes(k))] }
			: g
	);
	const wrapped = { ...calc, steps: [...calc.steps, ...added], fields };
	if (plan.counted) return wrapped;

	if (calc.id === 'dscr') {
		wrapped.figures = function (values) {
			const f = calc.figures.call(this, values);
			const hoa = dues(values);
			const payment = f.payment + hoa;
			return { ...f, hoa, payment, ratio: payment > 0 ? f.rent / payment : f.ratio };
		};
	}
	wrapped.run = function (values) {
		const out = calc.run.call(this, values);
		const lead = out.rows?.find((row) => row.lead);
		const extra = extraRows(plan.keys, values, lead?.amount ?? 0);
		if (!extra.length) return out;
		const cost = extra.reduce((sum, row) => sum + row.amount, 0);
		const value = out.value - cost;
		if (calc.id === 'dscr') return { ...out, rows: [...out.rows, ...extra] };
		const label =
			value < 0
				? out.label.replace(/^Cash flow as/, 'Cost each month as')
				: out.label.replace(/^Cost each month as/, 'Cash flow as');
		return { ...out, label, value, up: value >= 0, rows: [...out.rows, ...extra] };
	};
	return wrapped;
}
