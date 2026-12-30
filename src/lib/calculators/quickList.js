import { cleanNumber, money } from '#lib/components/Calculator/cashFlow.js';
import { loanBalance } from '#lib/calculators/dealScore.js';
import { NIGHTS_A_MONTH, STRATEGIES } from '#lib/calculators/more.js';

const TOTALED = ['Income', 'Expenses', 'Set aside'];
const PURCHASE_KEYS = ['price', 'rate', 'flipRate'];
const HOUSE_GROUP = 'The house';
const OF_RENT = ['vacancy', 'maintenance', 'capex', 'management'];
const DOWN_KEYS = ['down', 'flipDown'];
const STEP_BY_KEY = {
	price: 10000,
	arv: 10000,
	rehab: 5000,
	loanClosing: 1000,
	refiClosing: 1000,
	sellClosing: 1000,
	strFurnish: 1000,
	mtrFurnish: 1000,
	pmi: 25,
	adr: 10,
	sqft: 100,
	addSqft: 100,
	homeBaths: 0.5
};
const RATE_KEYS = ['rate', 'flipRate', 'refiRate'];

const blank = (v) => v === '' || v == null;
const num = (v) => Number(v) || 0;
const isPercent = (f) => (f.suffix ?? '').trim().startsWith('%');
const isMonthly = (f) => (f.suffix ?? '').trim() === '/mo';

export const inputId = (key) => `quick-list-${key}`;

export function stepOf(f) {
	if (f.options || OF_RENT.includes(f.key) || f.key === 'zip') return 0;
	if (RATE_KEYS.includes(f.key)) return 0.25;
	if (STEP_BY_KEY[f.key]) return STEP_BY_KEY[f.key];
	if (isPercent(f)) return 5;
	if (isMonthly(f)) return 50;
	return f.prefix === '$' ? 1000 : 1;
}

export function stepLabel(f, sign) {
	const by = stepOf(f);
	const mark = sign < 0 ? '−' : '+';
	if (f.prefix === '$') return `${mark}$${by >= 1000 ? `${by / 1000}K` : by}`;
	const amount = by === 0.25 ? '¼' : by === 0.5 ? '½' : by;
	return `${mark}${amount}${isPercent(f) ? '%' : ''}`;
}

export function suggested(f, values) {
	if (f.options || f.example) return '';
	if (f.guess) {
		const guess = num(f.guess(values));
		if (f.key === 'pmi' && num(values.price) > 0 && !(guess > 0)) return '0';
		return guess > 0 ? String(f.decimal ? Math.round(guess * 100) / 100 : Math.round(guess)) : '';
	}
	return f.optional ? cleanNumber(f.placeholder ?? '') : '';
}

export const valueOf = (f, values) =>
	num(blank(values[f.key]) ? suggested(f, values) : values[f.key]);

export function stepped(f, values, sign) {
	const next = Math.max(0, valueOf(f, values) + sign * stepOf(f));
	const capped = isPercent(f) && f.key !== 'ps' ? Math.min(100, next) : next;
	return String(Math.round(capped * 1000) / 1000);
}

export function pretty(f, value) {
	const clean = cleanNumber(value ?? '');
	if (!clean || f.key === 'zip') return clean;
	const [whole, part] = clean.split('.');
	return num(whole).toLocaleString('en-US') + (part === undefined ? '' : `.${part}`);
}

const typed = (fields, values, key) => {
	const f = fields.find((field) => field.key === key);
	return f ? valueOf(f, values) : 0;
};

export function grossIncome(fields, values) {
	const units = fields.filter((f) => /^unitRent\d+$/.test(f.key));
	if (units.length) return units.reduce((sum, f) => sum + valueOf(f, values), 0);
	const nightly = typed(fields, values, 'adr');
	if (nightly) return (nightly * NIGHTS_A_MONTH * typed(fields, values, 'occ')) / 100;
	return typed(fields, values, 'rent') || typed(fields, values, 'mtrRent');
}

function managerFee(fields, values) {
	if (values.manage === 'self') return 0;
	const key = fields.some((f) => f.key === 'adr') ? 'str' : 'mtr';
	return grossIncome(fields, values) * (STRATEGIES.find((s) => s.key === key)?.fee ?? 0);
}

export function monthlyAmount(f, fields, values) {
	if (OF_RENT.includes(f.key)) return (grossIncome(fields, values) * valueOf(f, values)) / 100;
	if (f.key === 'adr') return grossIncome(fields, values);
	if (f.key === 'manage') return managerFee(fields, values);
	if (f.key === 'ps') return (typed(fields, values, 'fmr') * valueOf(f, values)) / 100;
	return isMonthly(f) && f.prefix === '$' ? valueOf(f, values) : 0;
}

export function onceAmount(f, fields, values) {
	const price = num(values.price);
	if (DOWN_KEYS.includes(f.key)) return (price * valueOf(f, values)) / 100;
	if (f.key === 'points')
		return (price * (1 - typed(fields, values, 'flipDown') / 100) * valueOf(f, values)) / 100;
	if (f.key === 'ltv') return (num(values.arv) * valueOf(f, values)) / 100;
	return f.prefix === '$' && !isMonthly(f) ? valueOf(f, values) : 0;
}

const dash = (amount) => (amount > 0 ? money(amount) : '–');
const percentOf = (amount, whole) =>
	amount > 0 && whole > 0 ? `${((amount / whole) * 100).toFixed(1)}%` : '–';

export function cells(kind, f, fields, values) {
	if (kind === 'monthly') {
		const amount = monthlyAmount(f, fields, values);
		return [dash(amount), dash(amount * 12)];
	}
	if (f.key === 'pmi') {
		const monthly = valueOf(f, values);
		return [monthly > 0 ? `${money(monthly)}/mo` : '–', '–'];
	}
	const amount = onceAmount(f, fields, values);
	return [dash(amount), percentOf(amount, num(values.price))];
}

function kindOf(rows) {
	if (rows.some((f) => PURCHASE_KEYS.includes(f.key))) return 'once';
	if (rows.some((f) => isMonthly(f) || f.key === 'adr' || OF_RENT.includes(f.key)))
		return 'monthly';
	return rows.some((f) => f.prefix === '$') ? 'once' : 'plain';
}

export function totals(section, fields, values, loan = null) {
	if (section.kind === 'monthly' && TOTALED.includes(section.title) && section.rows.length > 1) {
		const sum = section.rows.reduce((all, f) => all + monthlyAmount(f, fields, values), 0);
		return [{ label: `Total ${section.title.toLowerCase()}`, cells: [dash(sum), dash(sum * 12)] }];
	}
	if (!loan || !section.rows.some((f) => f.key === 'loanClosing')) return [];
	const price = num(values.price);
	const cash = section.rows
		.filter((f) => [...DOWN_KEYS, 'loanClosing', 'points'].includes(f.key))
		.reduce((all, f) => all + onceAmount(f, fields, values), 0);
	const payment = price > 0 ? loan.payment + (loan.pmi || 0) : 0;
	return [
		{ label: 'Loan amount', cells: [dash(loan.amount), percentOf(loan.amount, price)] },
		{ label: 'Cash to close', cells: [dash(cash), percentOf(cash, price)] },
		{
			label: loan.interestOnly ? 'Interest-only payment' : 'Loan payment',
			cells: [payment > 0 ? `${money(payment)}/mo` : '–', '–']
		}
	];
}

export function headline(section, fields, values, loan = null) {
	if (section.kind === 'monthly') {
		const sum = section.rows.reduce((all, f) => all + monthlyAmount(f, fields, values), 0);
		return sum > 0 ? `${money(sum)}/mo` : '';
	}
	const last = totals(section, fields, values, loan).at(-1);
	return last && last.cells[0] !== '–' ? last.cells[0] : '';
}

export function detail(kind, f, fields, values) {
	if (f.key === 'price' || f.key === 'pmi' || f.options) return '';
	if (kind === 'monthly') {
		const amount = monthlyAmount(f, fields, values);
		if (!(amount > 0)) return '';
		return isMonthly(f) ? `${money(amount * 12)} a year` : `${money(amount)} a month`;
	}
	const amount = onceAmount(f, fields, values);
	if (!(amount > 0)) return '';
	if (isPercent(f)) return money(amount);
	return num(values.price) > 0 ? `${percentOf(amount, num(values.price))} of price` : '';
}

function inOrder(rows) {
	const term = rows.find((f) => f.key === 'term');
	const rest = rows
		.filter((f) => f !== term)
		.toSorted((a, b) => (b.key === 'price') - (a.key === 'price'));
	if (!term) return rest;
	const after = rest.findIndex((f) => f.key === 'rate') + 1;
	return rest.toSpliced(after, 0, term);
}

export function sections(fields, groups = []) {
	const named = new Map();
	for (const f of fields) {
		const title = groups.find((g) => g.keys.includes(f.key))?.label ?? 'Your numbers';
		if (!named.has(title)) named.set(title, []);
		named.get(title).push(f);
	}
	const house = named.get(HOUSE_GROUP);
	named.delete(HOUSE_GROUP);
	if (house) named.set(HOUSE_GROUP, house);
	return [...named].map(([title, rows]) => ({ title, kind: kindOf(rows), rows: inOrder(rows) }));
}

export const needsNow = (missing, groups = []) => {
	const house = groups.find((g) => g.label === HOUSE_GROUP)?.keys ?? [];
	return missing.filter((f) => !house.includes(f.key));
};

export function totalReturn({ cashFlow, cashIn, loan, rate, payment }) {
	if (!(cashIn > 0)) return 0;
	const paidDown = loan > 0 ? loan - loanBalance(loan, rate, payment, 12) : 0;
	return ((cashFlow * 12 + paidDown) / cashIn) * 100;
}
