import { cleanNumber, money } from '#lib/components/Calculator/cashFlow.js';
import { loanBalance } from '#lib/calculators/dealScore.js';

const MONTHLY_GROUPS = ['Income', 'Expenses', 'Set aside'];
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
	if (f.options) return '';
	if (f.guess) {
		const guess = num(f.guess(values));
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

export function monthlyRent(fields, values) {
	const units = fields.filter((f) => /^unitRent\d+$/.test(f.key));
	if (units.length) return units.reduce((sum, f) => sum + valueOf(f, values), 0);
	const rent = fields.find((f) => f.key === 'rent' || f.key === 'mtrRent');
	return rent ? valueOf(rent, values) : 0;
}

export function sideAmount(f, fields, values) {
	const rent = OF_RENT.includes(f.key) ? monthlyRent(fields, values) : 0;
	return rent > 0 ? money((rent * valueOf(f, values)) / 100) : '';
}

export function subline(f, values) {
	const amount = valueOf(f, values);
	if (DOWN_KEYS.includes(f.key) && num(values.price) > 0)
		return money((num(values.price) * amount) / 100);
	if (isMonthly(f) && f.prefix === '$' && amount > 0) return `${money(amount * 12)}/yr`;
	return '';
}

export function sections(fields, groups = [], loan = false) {
	const named = new Map();
	for (const f of fields) {
		if (f.key === 'term' && loan) continue;
		const group = groups.find((g) => g.keys.includes(f.key))?.label ?? '';
		const title = MONTHLY_GROUPS.includes(group) ? 'Monthly' : group;
		if (!named.has(title)) named.set(title, []);
		named.get(title).push(f);
	}
	const house = named.get(HOUSE_GROUP);
	named.delete(HOUSE_GROUP);
	const list = [...named].map(([title, rows]) => ({
		title,
		rows: rows.toSorted((a, b) => (b.key === 'price') - (a.key === 'price'))
	}));
	if (house) list.push({ title: HOUSE_GROUP, rows: house });
	if (!loan || !list.length) return list;
	const monthly = list.find((s) => s.title === 'Monthly');
	const home = monthly ?? list.find((s) => s.rows.some((f) => f.key === 'loanClosing')) ?? list[0];
	const income = groups.find((g) => g.label === 'Income')?.keys ?? [];
	home.mortgageAfter = monthly
		? (home.rows.findLast((f) => income.includes(f.key))?.key ?? '')
		: home.rows.at(-1).key;
	return list;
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
