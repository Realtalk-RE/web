import { cashFlowSteps, expenseDefaults, isBlank } from '#lib/components/Calculator/cashFlow.js';

const stepOf = (key) => cashFlowSteps.find((s) => s.key === key);
const share = (values, key) =>
	(isBlank(values?.[key]) ? expenseDefaults[key] : Number(values[key]) || 0) / 100;
const dues = (values) => (isBlank(values?.hoa) ? expenseDefaults.hoa : Number(values.hoa) || 0);

const PLANS = {
	'house-hack': { keys: ['hoa', 'vacancy', 'maintenance', 'capex', 'management'], counted: true },
	dscr: { keys: ['hoa', 'maintenance', 'capex', 'management'] },
	'short-term': { keys: ['hoa', 'maintenance', 'capex'] },
	'mid-term': { keys: ['hoa', 'maintenance', 'capex'] }
};

const FURNISHED = new Set(['short-term', 'mid-term']);
const EXTRA_LABELS = {
	hoa: 'HOA',
	maintenance: 'Maintenance',
	capex: 'Capital expenditures',
	management: 'Property management'
};

function extraRows(keys, values, income) {
	const rows = [];
	if (keys.includes('hoa') && dues(values) > 0)
		rows.push({ label: EXTRA_LABELS.hoa, amount: dues(values) });
	for (const [key, label] of Object.entries(EXTRA_LABELS)) {
		if (key === 'hoa' || !keys.includes(key)) continue;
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
		wrapped.receipt = function (values) {
			const out = calc.receipt.call(this, values);
			const { hoa } = this.figures(values);
			if (!(hoa > 0)) return out;
			const line = { label: EXTRA_LABELS.hoa, amount: hoa, kind: 'out', needs: ['hoa'] };
			return {
				...out,
				groups: out.groups.map((g) =>
					g.label === 'Money out' ? { ...g, lines: [...g.lines, line] } : g
				)
			};
		};
	}
	if (FURNISHED.has(calc.id)) {
		wrapped.figures = function (values) {
			const f = calc.figures.call(this, values);
			const extra = extraRows(plan.keys, values, f.r.gross);
			const cf = f.r.cf - extra.reduce((sum, row) => sum + row.amount, 0);
			const coc = f.r.cash > 0 ? ((cf * 12) / f.r.cash) * 100 : 0;
			return { ...f, extra, r: { ...f.r, cf, coc } };
		};
		wrapped.receipt = function (values) {
			const out = calc.receipt.call(this, values);
			const { extra } = this.figures(values);
			const lines = extra.map((row) => ({
				...row,
				kind: 'out',
				needs: plan.keys.filter((key) => EXTRA_LABELS[key] === row.label)
			}));
			return {
				...out,
				groups: out.groups.map((g) =>
					g.label === 'Money out' ? { ...g, lines: [...g.lines, ...lines] } : g
				)
			};
		};
	}
	wrapped.run = function (values) {
		const out = calc.run.call(this, values);
		const lead = out.rows?.find((row) => row.lead);
		const extra = extraRows(plan.keys, values, lead?.amount ?? 0);
		return extra.length ? { ...out, rows: [...out.rows, ...extra] } : out;
	};
	return wrapped;
}

const EXPENSE_LABELS = new Set(['Bills', 'Money out', 'Each month']);
const SET_ASIDE_KEYS = ['vacancy', 'maintenance', 'capex'];

export function withExpenseGroups(calc) {
	const fields = calc.fields ?? [];
	if (!fields.some((g) => EXPENSE_LABELS.has(g.label) || g.label === 'Set aside'))
		return {
			...calc,
			fields: fields.map((g) => (g.label === 'Money in' ? { ...g, label: 'Income' } : g))
		};
	const stepKeys = new Set(calc.steps.map((s) => s.key));
	const next = [];
	let expenses = null;
	let setAside = null;
	for (const g of fields) {
		if (EXPENSE_LABELS.has(g.label) || g.label === 'Expenses') {
			if (!expenses) {
				expenses = { ...g, label: 'Expenses', note: 'Per month', keys: [] };
				next.push(expenses);
			}
			expenses.keys.push(...g.keys.filter((k) => !SET_ASIDE_KEYS.includes(k)));
			const moved = g.keys.filter((k) => SET_ASIDE_KEYS.includes(k));
			if (moved.length) {
				if (!setAside) {
					setAside = { label: 'Set aside', note: 'Share of rent', keys: [] };
					next.push(setAside);
				}
				setAside.keys.push(...moved);
			}
		} else if (g.label === 'Set aside') {
			if (!setAside) {
				setAside = { ...g, keys: [] };
				next.push(setAside);
			}
			for (const k of g.keys) {
				if (k === 'management' && expenses) expenses.keys.push(k);
				else setAside.keys.push(k);
			}
		} else next.push(g);
	}
	if (expenses && setAside && setAside.keys.includes('management')) {
		setAside.keys = setAside.keys.filter((k) => k !== 'management');
		expenses.keys.push('management');
	}
	for (const g of next) g.keys = [...new Set(g.keys)].filter((k) => stepKeys.has(k));
	for (const g of next) if (g.label === 'Money in') g.label = 'Income';
	const groups = next.filter((g) => g.keys.length);
	const groupOf = new Map();
	for (const g of groups) for (const k of g.keys) groupOf.set(k, g);
	const byKey = new Map(calc.steps.map((s) => [s.key, s]));
	const grouped = groups.flatMap((g) => g.keys.map((k) => byKey.get(k)).filter(Boolean));
	const loose = calc.steps.filter((s) => !groupOf.has(s.key));
	const steps = [...grouped, ...loose];
	return { ...calc, steps, fields: groups };
}
