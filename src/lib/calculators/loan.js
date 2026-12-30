import { mortgagePayment } from '#lib/components/Calculator/calculators.js';
import { termYears } from '#lib/components/Calculator/cashFlow.js';
import { pmiOn, pmiRateFor } from './costs.js';

export const LOAN_CLOSING = 3;
export const SUB_TO_CLOSING = 1;

const blank = (v) => v === '' || v == null;
const num = (v) => Number(v) || 0;
const placeholderOf = (calculator, key) =>
	Number(
		String(calculator.steps.find((s) => s.key === key)?.placeholder ?? '').replace(/[^0-9.]/g, '')
	) || 0;
const answer = (calculator, values, key) =>
	blank(values[key]) ? placeholderOf(calculator, key) : num(values[key]);

const keysOf = (calculator) => calculator.loanKeys ?? { down: 'down', rate: 'rate' };
const asks = (calculator, key) => calculator.steps.some((s) => s.key === key);

const NO_LOAN_SECTION = ['afford', 'refinance', 'brrrr-scale'];
const NO_PMI = ['dscr', 'commercial'];

export const hasLoan = (calculator) =>
	!!calculator &&
	!NO_LOAN_SECTION.includes(calculator.id) &&
	asks(calculator, keysOf(calculator).rate);

export function loanFor(calculator, values = {}) {
	if (!hasLoan(calculator)) return null;
	const keys = keysOf(calculator);
	const rate = answer(calculator, values, keys.rate);
	if (!asks(calculator, 'price')) {
		const f = (() => {
			try {
				return calculator.figures?.(values) ?? null;
			} catch {
				return null;
			}
		})();
		const amount = Math.max(0, f?.loan ?? 0);
		const payment = f?.forMortgage ?? f?.mortgage ?? 0;
		return { amount, rate, payment, interestOnly: false };
	}
	const price = num(values.price);
	const down = Math.min(100, Math.max(0, answer(calculator, values, keys.down)));
	const amount = price * (1 - down / 100);
	const interestOnly = !!calculator.interestOnly;
	const payment = interestOnly
		? amount * (rate / 1200)
		: amount > 0
			? mortgagePayment(amount, rate, termYears(values))
			: 0;
	const noPmi =
		interestOnly || NO_PMI.includes(calculator.id) || (calculator.subTo && blank(values.pmi));
	const pmi = noPmi ? 0 : pmiOn(amount, down, values);
	return { amount, down, rate, payment, interestOnly, pmi };
}

export const takesPmi = (calculator) =>
	hasLoan(calculator) &&
	!calculator.interestOnly &&
	asks(calculator, 'price') &&
	!NO_PMI.includes(calculator.id);

export const pmiGuess = (calculator, values) => {
	const loan = loanFor(calculator, values);
	return loan ? (loan.amount * pmiRateFor(loan.down)) / 100 / 12 : 0;
};

export const pmiFor = (calculator, values) =>
	takesPmi(calculator) ? (loanFor(calculator, values)?.pmi ?? 0) : 0;

export const subToClosing = (values) => num(values.price) * (SUB_TO_CLOSING / 100);

export const closingGuess = (calculator, values) =>
	calculator.subTo
		? subToClosing(values)
		: (loanFor(calculator, values)?.amount ?? 0) * (LOAN_CLOSING / 100);

export const closingOn = (loan, values = {}) =>
	blank(values.loanClosing) ? loan * (LOAN_CLOSING / 100) : num(values.loanClosing);

export const loanClosing = (calculator, values) =>
	blank(values.loanClosing) ? closingGuess(calculator, values) : num(values.loanClosing);

export function withLoan(calculator) {
	if (!hasLoan(calculator) || asks(calculator, 'loanClosing')) return calculator;
	const keys = keysOf(calculator);
	const group = calculator.fields?.find((g) => g.keys.includes(keys.rate));
	const after = group
		? Math.max(...group.keys.map((k) => calculator.steps.findIndex((s) => s.key === k)))
		: calculator.steps.findIndex((s) => s.key === keys.rate);
	const out = { ...calculator };
	const step = {
		key: 'loanClosing',
		label: 'Closing costs',
		hint: `Lender, title and escrow fees. We work it out as ${LOAN_CLOSING}% of the loan and update it as the loan changes; type your own to replace it.`,
		question: 'What are the closing costs on the loan?',
		prefix: '$',
		suffix: '',
		placeholder: '',
		canSkip: true,
		skipLabel: `Use ${LOAN_CLOSING}% of the loan`,
		guess: (values) => closingGuess(out, values)
	};
	const pmiStep = takesPmi(calculator) && {
		key: 'pmi',
		label: 'PMI',
		hint:
			calculator.id === 'house-hack'
				? 'Mortgage insurance on less than 20% down. We estimate a regular loan’s PMI. An FHA loan instead charges about 0.55% of the loan a year plus 1.75% once at closing; type that monthly number if you’re using FHA.'
				: 'Private mortgage insurance. Lenders add it when you put down less than 20%. We work it out from your down payment, and it drops to $0 at 20% down; type your own quote to replace it.',
		question: 'What’s the PMI each month?',
		prefix: '$',
		suffix: '/mo',
		placeholder: '0',
		canSkip: true,
		skipLabel: 'Work it out from my down payment',
		zeroOk: true,
		guess: (values) => pmiGuess(out, values)
	};
	const added = [step, pmiStep].filter(Boolean);
	out.steps = [
		...calculator.steps.slice(0, after + 1),
		...added,
		...calculator.steps.slice(after + 1)
	];
	out.fields = calculator.fields?.map((g) =>
		g === group ? { ...g, keys: [...g.keys, ...added.map((a) => a.key)] } : g
	);
	return out;
}

const PMI_ROWS = ['cash-flow', 'house-hack'];

const afterMortgage = (list, item) => {
	const i = list.findIndex((x) => x && x.label === 'Mortgage');
	return i < 0 ? list : [...list.slice(0, i + 1), item, ...list.slice(i + 1)];
};

export function withPmiRows(calculator) {
	if (!PMI_ROWS.includes(calculator.id) || !takesPmi(calculator)) return calculator;
	const out = { ...calculator };
	out.run = function (values, ...rest) {
		const r = calculator.run.call(this, values, ...rest);
		const pmi = pmiFor(out, values);
		if (!(pmi > 0) || !Number.isFinite(r?.value)) return r;
		const value = r.value - pmi;
		return {
			...r,
			label: calculator.wordsFor?.(value).label ?? r.label,
			value,
			up: value >= 0,
			rows:
				r.rows && afterMortgage(r.rows, { label: 'PMI', amount: pmi, estimated: blank(values.pmi) })
		};
	};
	out.receipt = function (values, ...rest) {
		const r = calculator.receipt.call(this, values, ...rest);
		const pmi = pmiFor(out, values);
		if (!(pmi > 0) || !r) return r;
		const yearly = Number.isFinite(r.yearly) ? r.yearly - pmi * 12 : r.yearly;
		const scale = r.yearly ? yearly / r.yearly : 1;
		return {
			...r,
			yearly,
			totalNote: calculator.wordsFor?.(yearly).totalNote ?? r.totalNote,
			groups: r.groups.map((g) => ({
				...g,
				lines: afterMortgage(g.lines, {
					label: 'PMI · under 20% down',
					amount: pmi,
					kind: 'out',
					needs: ['down', 'pmi'],
					estimated: blank(values.pmi)
				})
			})),
			ratios: r.ratios?.map((x, i) =>
				i === 0 ? { ...x, value: x.value * scale, up: yearly >= 0 } : x
			)
		};
	};
	return out;
}
