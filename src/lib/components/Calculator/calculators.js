/**
 * Every calculator on the Analyze tab — canvas artboard N6 "Analyze" lists them; N4a / N4b
 * draw how each one runs (questions one at a time, then the result as bars). Plain JS with no
 * UI so the iOS and Android calculators can mirror it line for line.
 *
 * A calculator is { id, name, note, icon, title, source, steps, run, nextSteps }:
 * - `steps` feed CalculatorStep (same shape as cashFlowSteps).
 * - `run(values)` returns the summary CalculatorResult draws:
 *   { label, value, format: 'money' | 'percent' | 'ratio', per, up, note, rows }
 *   where rows are [{ label, amount, estimated, lead }] and each bar fills to its share of
 *   the lead row.
 * - `nextSteps` is true only where "Help me with next steps" has a plan to give (cash flow).
 *
 * Values are the strings typed into each step. A blank value on a step that `canSkip` means
 * "estimate it": the calculator uses the default below and flags the row as Estimated.
 */
import { cashFlow, cashFlowRows, cashFlowSteps, estimateNote, estimates } from './cashFlow.js';

/** Monthly principal and interest on a 30-year fixed loan. */
export function mortgagePayment(loan, annualRatePercent) {
	const rate = annualRatePercent / 1200;
	return rate ? (loan * rate) / (1 - Math.pow(1 + rate, -360)) : loan / 360;
}

/** "6.2%" / "1.18×" / "$2,450" — the number a summary leads with. */
export function formatValue(value, format) {
	if (format === 'percent') return `${(Math.round(value * 10) / 10).toFixed(1)}%`;
	if (format === 'ratio') return `${value.toFixed(2)}×`;
	return (value < 0 ? '−$' : '$') + Math.round(Math.abs(value)).toLocaleString('en-US');
}

const num = (v, fallback = 0) => (v === '' || v == null ? fallback : Number(v) || fallback);
const blank = (v) => v === '' || v == null;

function noteFor(guessed) {
	return guessed.length ? `We estimated ${guessed.join(' and ')}` : 'No estimates';
}

const step = (key, question, prefix, suffix, placeholder, canSkip = false) => ({
	key,
	question,
	prefix,
	suffix,
	placeholder,
	...(canSkip ? { canSkip: true } : {})
});

/** Defaults used when a skippable value is left blank. */
export const defaults = {
	tax: estimates.tax,
	ins: estimates.ins,
	ltv: 75, // most cash-out refis lend 75% of the after-repair value
	months: 6, // a typical flip holds for about six months
	holdingRate: 1, // holding costs run about 1% of the price a month
	buyCosts: 2, // closing costs to buy, % of price
	sellCosts: 8 // agent fees and closing costs to sell, % of sale price
};

const cashFlowCalculator = {
	id: 'cash-flow',
	name: 'Cash flow',
	note: 'After every bill',
	icon: 'calculator',
	title: 'Your rental',
	source: 'Monthly cash flow after the mortgage, tax, insurance, repairs and vacancy',
	steps: cashFlowSteps,
	nextSteps: true,
	run(values) {
		const r = cashFlow(values);
		return {
			label: 'Cash flow after every bill',
			value: r.cashFlow,
			format: 'money',
			per: '/mo',
			up: r.cashFlow >= 0,
			note: estimateNote(r),
			rows: cashFlowRows(r)
		};
	}
};

const capRateCalculator = {
	id: 'cap-rate',
	name: 'Cap rate',
	note: 'Before the loan',
	icon: 'percent',
	title: 'Your rental',
	source: 'A year’s income after running costs, as a share of the price. No loan counted.',
	steps: [
		step('price', 'What’s the price?', '$', '', '412,500'),
		step('rent', 'What will it rent for each month?', '$', '/mo', '2,450'),
		step('tax', 'Property tax each month?', '$', '/mo', '150', true),
		step('ins', 'Insurance each month?', '$', '/mo', '120', true)
	],
	run(values) {
		const price = num(values.price);
		const rent = num(values.rent) * 12;
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const tax = (taxEstimated ? defaults.tax : num(values.tax)) * 12;
		const ins = (insEstimated ? defaults.ins : num(values.ins)) * 12;
		const reserves = rent * 0.15;
		const income = rent - tax - ins - reserves;
		const rate = price ? (income / price) * 100 : 0;
		return {
			label: 'Cap rate',
			value: rate,
			format: 'percent',
			per: '',
			up: rate >= 0,
			note: noteFor([taxEstimated && 'tax', insEstimated && 'insurance'].filter(Boolean)),
			rows: [
				{ label: 'Rent a year', amount: rent, lead: true },
				{ label: 'Property tax', amount: tax, estimated: taxEstimated },
				{ label: 'Insurance', amount: ins, estimated: insEstimated },
				{ label: 'Repairs and vacancy', amount: reserves },
				{ label: 'Net operating income', amount: income }
			]
		};
	}
};

const brrrrCalculator = {
	id: 'brrrr',
	name: 'BRRRR',
	note: 'Cash back after refi',
	icon: 'refresh',
	title: 'Your BRRRR',
	source: 'Buy with cash, rehab, then refinance: what you get back and what stays in.',
	steps: [
		step('price', 'What are you paying for it?', '$', '', '240,000'),
		step('rehab', 'What will the rehab cost?', '$', '', '45,000'),
		step('arv', 'What will it be worth after the rehab?', '$', '', '340,000'),
		step('ltv', 'How much will the lender refinance?', '', '% of value', '75', true)
	],
	run(values) {
		const price = num(values.price);
		const rehab = num(values.rehab);
		const arv = num(values.arv);
		const ltvEstimated = blank(values.ltv);
		const ltv = ltvEstimated ? defaults.ltv : num(values.ltv);
		const buyCosts = price * (defaults.buyCosts / 100);
		const cashIn = price + rehab + buyCosts;
		const loan = arv * (ltv / 100);
		const back = loan - cashIn;
		return {
			label: back >= 0 ? 'Cash back after the refi' : 'Cash left in the deal',
			value: back >= 0 ? back : -back,
			format: 'money',
			per: '',
			up: back >= 0,
			note: ltvEstimated ? `We assumed a ${defaults.ltv}% refi` : `${ltv}% refi`,
			rows: [
				{ label: 'Refi loan', amount: loan, lead: true, estimated: ltvEstimated },
				{ label: 'Purchase', amount: price },
				{ label: 'Rehab', amount: rehab },
				{ label: 'Closing costs to buy', amount: buyCosts, estimated: true }
			]
		};
	}
};

const dscrCalculator = {
	id: 'dscr',
	name: 'DSCR loan',
	note: 'Will a lender say yes',
	icon: 'bank',
	title: 'Your rental',
	source: 'Rent divided by the monthly payment. Most DSCR lenders want 1.25 or more.',
	steps: [
		step('price', 'What’s the price?', '$', '', '412,500'),
		step('down', 'How much are you putting down?', '', '%', '25'),
		step('rate', 'What’s the loan’s interest rate?', '', '%', '7.5'),
		step('rent', 'What will it rent for each month?', '$', '/mo', '2,450'),
		step('tax', 'Property tax each month?', '$', '/mo', '150', true),
		step('ins', 'Insurance each month?', '$', '/mo', '120', true)
	],
	run(values) {
		const price = num(values.price);
		const down = num(values.down, 25) / 100;
		const rent = num(values.rent);
		const mortgage = mortgagePayment(price * (1 - down), num(values.rate, 7.5));
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const tax = taxEstimated ? defaults.tax : num(values.tax);
		const ins = insEstimated ? defaults.ins : num(values.ins);
		const payment = mortgage + tax + ins;
		const ratio = payment ? rent / payment : 0;
		const guessed = [taxEstimated && 'tax', insEstimated && 'insurance'].filter(Boolean);
		return {
			label: ratio >= 1.25 ? 'Coverage — most lenders say yes' : 'Coverage — under the 1.25 most want',
			value: ratio,
			format: 'ratio',
			per: '',
			up: ratio >= 1.25,
			note: noteFor(guessed),
			rows: [
				{ label: 'Rent', amount: rent, lead: true },
				{ label: 'Mortgage', amount: mortgage },
				{ label: 'Property tax', amount: tax, estimated: taxEstimated },
				{ label: 'Insurance', amount: ins, estimated: insEstimated }
			]
		};
	}
};

const houseHackCalculator = {
	id: 'house-hack',
	name: 'House hack',
	note: 'Live in one unit',
	icon: 'house-split',
	title: 'Your house hack',
	source: 'Live in one unit, rent the rest: what living there costs you each month.',
	steps: [
		step('price', 'What’s the price?', '$', '', '520,000'),
		step('down', 'How much are you putting down?', '', '%', '3.5'),
		step('rate', 'What’s your interest rate?', '', '%', '6.75'),
		step('rent', 'What do the other units rent for each month?', '$', '/mo', '2,800'),
		step('tax', 'Property tax each month?', '$', '/mo', '150', true),
		step('ins', 'Insurance each month?', '$', '/mo', '120', true)
	],
	run(values) {
		const r = cashFlow({ ...values, down: values.down || '3.5' });
		const cost = -r.cashFlow;
		return {
			label: cost > 0 ? 'What living there costs you' : 'You live there free, plus',
			value: Math.abs(cost),
			format: 'money',
			per: '/mo',
			up: cost <= 0,
			note: estimateNote(r),
			rows: cashFlowRows(r).map((row) =>
				row.lead ? { ...row, label: 'Rent from the other units' } : row
			)
		};
	}
};

const flipCalculator = {
	id: 'flip',
	name: 'Flip profit',
	note: 'After rehab and fees',
	icon: 'wrench',
	title: 'Your flip',
	source: 'Sale price minus the purchase, rehab, closing on both ends and the months you hold it.',
	steps: [
		step('price', 'What are you paying for it?', '$', '', '310,000'),
		step('rehab', 'What will the rehab cost?', '$', '', '60,000'),
		step('arv', 'What will it sell for?', '$', '', '465,000'),
		step('months', 'How many months will you hold it?', '', 'months', '6', true)
	],
	run(values) {
		const price = num(values.price);
		const rehab = num(values.rehab);
		const arv = num(values.arv);
		const monthsEstimated = blank(values.months);
		const months = monthsEstimated ? defaults.months : num(values.months);
		const closing = price * (defaults.buyCosts / 100) + arv * (defaults.sellCosts / 100);
		const holding = price * (defaults.holdingRate / 100) * months;
		const profit = arv - price - rehab - closing - holding;
		return {
			label: 'Profit after rehab and fees',
			value: profit,
			format: 'money',
			per: '',
			up: profit >= 0,
			note: monthsEstimated
				? `We assumed ${defaults.months} months`
				: `${months} month${months === 1 ? '' : 's'} held`,
			rows: [
				{ label: 'Sale price', amount: arv, lead: true },
				{ label: 'Purchase', amount: price },
				{ label: 'Rehab', amount: rehab },
				{ label: 'Closing to buy and sell', amount: closing, estimated: true },
				{ label: 'Holding costs', amount: holding, estimated: true }
			]
		};
	}
};

/** In the order the Analyze tab shows them (N6). */
export const calculators = [
	cashFlowCalculator,
	capRateCalculator,
	brrrrCalculator,
	dscrCalculator,
	houseHackCalculator,
	flipCalculator
];

export function findCalculator(id) {
	return calculators.find((c) => c.id === id) ?? null;
}
