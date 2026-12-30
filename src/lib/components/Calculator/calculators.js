import {
	cashFlow,
	cashFlowRows,
	cashFlowSteps,
	estimateNote,
	estimates,
	expenseDefaults,
	monthlyPayment,
	termStep,
	termYears
} from './cashFlow.js';

export { monthlyPayment as mortgagePayment };

export function formatValue(value, format) {
	if (format === 'percent') return `${value < 0 ? '−' : ''}${Math.abs(Math.round(value * 10) / 10).toFixed(1)}%`;
	if (format === 'ratio') return `${value.toFixed(2)}×`;
	return (value < 0 ? '−$' : '$') + Math.round(Math.abs(value)).toLocaleString('en-US');
}

const num = (v, fallback = 0) =>
	v === '' || v == null || Number.isNaN(Number(v)) ? fallback : Number(v);
const blank = (v) => v === '' || v == null;

function noteFor(guessed) {
	return guessed.length ? `We estimated ${guessed.join(' and ')}` : 'No estimates';
}

const step = (key, label, hint, question, prefix, suffix, placeholder, canSkip = false) => ({
	key,
	label,
	hint,
	question,
	prefix,
	suffix,
	placeholder,
	...(canSkip ? { canSkip: true } : {})
});

const line = (label, amount, kind, needs, estimated = false) => ({
	label,
	amount,
	kind,
	needs,
	estimated
});

export const defaults = {
	tax: estimates.tax,
	ins: estimates.ins,
	ltv: 75,
	months: 6,
	holdingRate: 1,
	buyCosts: 2,
	sellCosts: 8
};

const REPAIRS_SHARE = 0.15;

function loanGroup(values, fallbackDown, fallbackRate) {
	const price = num(values.price);
	const downPercent = blank(values.down) ? fallbackDown : num(values.down);
	const rate = num(values.rate, fallbackRate);
	const cash = price * (downPercent / 100);
	return {
		label: 'The loan',
		lines: [
			line('Price', price, 'plain', ['price']),
			line(`Down payment · ${downPercent}%`, cash, 'plain', ['price', 'down']),
			line(`Loan at ${rate}% · ${termYears(values)} yr`, price - cash, 'plain', ['price', 'down', 'rate'])
		]
	};
}

function rentalReceipt(values, r, rentLabel, fallbackDown) {
	const price = num(values.price);
	const downPercent = blank(values.down) ? fallbackDown : num(values.down);
	const cash = price * (downPercent / 100);
	const operating = r.rent - r.tax - r.ins - r.hoa - r.reserves;
	const share = (key) => num(values[key], expenseDefaults[key]);
	const setAside = (label, key) =>
		line(`${label} · ${share(key)}%`, r[key], 'out', ['rent', key]);
	return {
		groups: [
			loanGroup(values, fallbackDown, 6.75),
			{ label: 'Money in', lines: [line(rentLabel, r.rent, 'in', ['rent'])] },
			{
				label: 'Money out',
				lines: [
					line('Mortgage', r.mortgage, 'out', ['price', 'down', 'rate']),
					line('Property tax', r.tax, 'out', ['tax'], r.taxEstimated),
					line('Insurance', r.ins, 'out', ['ins'], r.insEstimated),
					r.hoa > 0 && line('HOA', r.hoa, 'out', ['hoa']),
					setAside('Vacancy', 'vacancy'),
					setAside('Maintenance', 'maintenance'),
					setAside('Capital expenditures', 'capex'),
					r.management > 0 && setAside('Property management', 'management')
				].filter(Boolean)
			}
		],
		totalNote: 'per month, after every bill',
		yearly: r.cashFlow * 12,
		ratios: [
			{
				label: 'Cash-on-cash',
				value: cash ? ((r.cashFlow * 12) / cash) * 100 : 0,
				format: 'percent',
				up: r.cashFlow >= 0
			},
			{
				label: 'Cap rate',
				value: price ? ((operating * 12) / price) * 100 : 0,
				format: 'percent',
				up: false
			}
		]
	};
}

function rentalPlain(values, subject, r) {
	const what = subject && subject !== 'Your rental' ? `This ${subject}` : 'This rental';
	const flow =
		r.cashFlow >= 0
			? `put about ${formatValue(r.cashFlow, 'money')} a month in our pocket`
			: `cost us about ${formatValue(-r.cashFlow, 'money')} a month out of pocket`;
	const guessed = [r.taxEstimated && 'tax', r.insEstimated && 'insurance'].filter(Boolean);
	const caveat = guessed.length
		? ` The ${guessed.join(' and ')} ${guessed.length > 1 ? 'are estimates' : 'is an estimate'} until we get real quotes.`
		: '';
	return `${what} would ${flow} after the mortgage, taxes, insurance and repairs. Rent would be ${formatValue(r.rent, 'money')} a month.${caveat}`;
}

const cashFlowCalculator = {
	id: 'cash-flow',
	name: 'Cash flow',
	note: 'After every bill',
	pitch: 'What’s left after every bill. Change any number and the receipt reprints.',
	icon: 'calculator',
	title: 'Your rental',
	source: 'Monthly cash flow after the mortgage, tax, insurance, repairs and vacancy',
	steps: cashFlowSteps,
	fields: [
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{ label: 'Money in', note: 'Per month', keys: ['rent'] },
		{ label: 'Bills', note: 'Per month', keys: ['tax', 'ins', 'hoa'] },
		{
			label: 'Set aside',
			note: 'Share of rent',
			keys: ['vacancy', 'maintenance', 'capex', 'management']
		}
	],
	nextSteps: true,
	run(values) {
		const r = cashFlow(values);
		return {
			label: 'Cash flow',
			value: r.cashFlow,
			format: 'money',
			per: '/mo',
			up: r.cashFlow >= 0,
			note: estimateNote(r),
			rows: cashFlowRows(r)
		};
	},
	receipt(values) {
		return rentalReceipt(values, cashFlow(values), 'Rent', 25);
	},
	plain(values, subject) {
		return rentalPlain(values, subject, cashFlow(values));
	}
};

const capRateCalculator = {
	id: 'cap-rate',
	name: 'Cap rate',
	note: 'Before the loan',
	pitch: 'A year’s income after running costs, as a share of the price. No loan counted.',
	icon: 'percent',
	title: 'Your rental',
	source: 'A year’s income after running costs, as a share of the price. No loan counted.',
	steps: [
		step('price', 'Purchase price', 'The listed price.', 'What’s the price?', '$', '', '412,500'),
		step('rent', 'Rent', 'What similar homes nearby rent for.', 'What will it rent for each month?', '$', '/mo', '2,450'),
		step('tax', 'Property tax', 'Leave blank and we estimate it.', 'Property tax each month?', '$', '/mo', '150', true),
		step('ins', 'Insurance', 'Leave blank and we estimate it.', 'Insurance each month?', '$', '/mo', '120', true)
	],
	fields: [
		{ label: 'The price', note: 'What you pay', keys: ['price'] },
		{ label: 'Money in', note: 'Per month', keys: ['rent'] },
		{ label: 'Money out', note: 'Per month', keys: ['tax', 'ins'] }
	],
	figures(values) {
		const price = num(values.price);
		const rent = num(values.rent) * 12;
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const tax = (taxEstimated ? defaults.tax : num(values.tax)) * 12;
		const ins = (insEstimated ? defaults.ins : num(values.ins)) * 12;
		const reserves = rent * REPAIRS_SHARE;
		const income = rent - tax - ins - reserves;
		return { price, rent, tax, ins, reserves, income, taxEstimated, insEstimated };
	},
	run(values) {
		const f = this.figures(values);
		const rate = f.price ? (f.income / f.price) * 100 : 0;
		return {
			label: 'Cap rate',
			value: rate,
			format: 'percent',
			per: '',
			up: rate >= 0,
			note: noteFor([f.taxEstimated && 'tax', f.insEstimated && 'insurance'].filter(Boolean)),
			rows: [
				{ label: 'Rent a year', amount: f.rent, lead: true },
				{ label: 'Property tax', amount: f.tax, estimated: f.taxEstimated },
				{ label: 'Insurance', amount: f.ins, estimated: f.insEstimated },
				{ label: 'Repairs and vacancy', amount: f.reserves },
				{ label: 'Net operating income', amount: f.income }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{ label: 'The price', lines: [line('Price', f.price, 'plain', ['price'])] },
				{ label: 'Money in · a year', lines: [line('Rent', f.rent, 'in', ['rent'])] },
				{
					label: 'Money out · a year',
					lines: [
						line('Property tax', f.tax, 'out', ['tax'], f.taxEstimated),
						line('Insurance', f.ins, 'out', ['ins'], f.insEstimated),
						line('Repairs and vacancy · 15%', f.reserves, 'out', ['rent'])
					]
				}
			],
			totalNote: 'a year’s income ÷ the price',
			ratios: [
				{ label: 'Net income a year', value: f.income, format: 'money', up: f.income >= 0 },
				{ label: 'Net income a month', value: f.income / 12, format: 'money', up: f.income >= 0 }
			]
		};
	}
};

const brrrrCalculator = {
	id: 'brrrr',
	name: 'BRRRR',
	note: 'Cash back after refi',
	pitch: 'Buy with cash, rehab, then refinance: what you get back and what stays in.',
	icon: 'refresh',
	title: 'Your BRRRR',
	source: 'Buy with cash, rehab, then refinance: what you get back and what stays in.',
	steps: [
		step('price', 'Purchase price', 'What you’re paying for it.', 'What are you paying for it?', '$', '', '240,000'),
		step('rehab', 'Rehab', 'Every contractor bid added up.', 'What will the rehab cost?', '$', '', '45,000'),
		step('arv', 'Value after rehab', 'What it will appraise for once it’s done.', 'What will it be worth after the rehab?', '$', '', '340,000'),
		step('ltv', 'Refi loan', 'Leave blank and we assume 75% of the value.', 'How much will the lender refinance?', '', '% of value', '75', true)
	],
	fields: [
		{ label: 'Going in', note: 'Cash you put up', keys: ['price', 'rehab'] },
		{ label: 'The refi', note: 'After the rehab', keys: ['arv', 'ltv'] }
	],
	figures(values) {
		const price = num(values.price);
		const rehab = num(values.rehab);
		const arv = num(values.arv);
		const ltvEstimated = blank(values.ltv);
		const ltv = ltvEstimated ? defaults.ltv : num(values.ltv);
		const buyCosts = price * (defaults.buyCosts / 100);
		const cashIn = price + rehab + buyCosts;
		const loan = arv * (ltv / 100);
		return { price, rehab, arv, ltv, ltvEstimated, buyCosts, cashIn, loan, back: loan - cashIn };
	},
	run(values) {
		const f = this.figures(values);
		return {
			label: f.back >= 0 ? 'Cash back after the refi' : 'Cash left in the deal',
			value: f.back >= 0 ? f.back : -f.back,
			format: 'money',
			per: '',
			up: f.back >= 0,
			note: f.ltvEstimated ? `We assumed a ${defaults.ltv}% refi` : `${f.ltv}% refi`,
			rows: [
				{ label: 'Refi loan', amount: f.loan, lead: true, estimated: f.ltvEstimated },
				{ label: 'Purchase', amount: f.price },
				{ label: 'Rehab', amount: f.rehab },
				{ label: 'Closing costs to buy', amount: f.buyCosts, estimated: true }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{
					label: 'Money in',
					lines: [line(`Refi loan · ${f.ltv}% of value`, f.loan, 'in', ['arv', 'ltv'], f.ltvEstimated)]
				},
				{
					label: 'Money out',
					lines: [
						line('Purchase', f.price, 'out', ['price']),
						line('Rehab', f.rehab, 'out', ['rehab']),
						line(`Closing to buy · ${defaults.buyCosts}%`, f.buyCosts, 'out', ['price'], true)
					]
				}
			],
			totalNote: f.back >= 0 ? 'back in your pocket' : 'still tied up in the deal',
			ratios: [
				{ label: 'Cash in', value: f.cashIn, format: 'money', up: false },
				{ label: 'Value after rehab', value: f.arv, format: 'money', up: false }
			]
		};
	}
};

const dscrCalculator = {
	id: 'dscr',
	name: 'DSCR loan',
	note: 'Will a lender say yes',
	pitch: 'Rent divided by the monthly payment. Most DSCR lenders want 1.25 or more.',
	icon: 'bank',
	title: 'Your rental',
	source: 'Rent divided by the monthly payment. Most DSCR lenders want 1.25 or more.',
	steps: [
		termStep,
		step('price', 'Purchase price', 'The listed price.', 'What’s the price?', '$', '', '412,500'),
		step('down', 'Down payment', 'DSCR lenders usually want 20 to 25%.', 'How much are you putting down?', '', '%', '25'),
		step('rate', 'Interest rate', 'DSCR loans run a little above a regular mortgage.', 'What’s the loan’s interest rate?', '', '%', '7.5'),
		step('rent', 'Rent', 'What similar homes nearby rent for.', 'What will it rent for each month?', '$', '/mo', '2,450'),
		step('tax', 'Property tax', 'Leave blank and we estimate it.', 'Property tax each month?', '$', '/mo', '150', true),
		step('ins', 'Insurance', 'Leave blank and we estimate it.', 'Insurance each month?', '$', '/mo', '120', true)
	],
	fields: [
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{ label: 'Money in', note: 'Per month', keys: ['rent'] },
		{ label: 'Money out', note: 'Per month', keys: ['tax', 'ins'] }
	],
	figures(values) {
		const price = num(values.price);
		const down = num(values.down, 25) / 100;
		const rent = num(values.rent);
		const mortgage = mortgagePayment(price * (1 - down), num(values.rate, 7.5), termYears(values));
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const tax = taxEstimated ? defaults.tax : num(values.tax);
		const ins = insEstimated ? defaults.ins : num(values.ins);
		const payment = mortgage + tax + ins;
		return { rent, mortgage, tax, ins, payment, taxEstimated, insEstimated, ratio: payment ? rent / payment : 0 };
	},
	run(values) {
		const f = this.figures(values);
		return {
			label: f.ratio >= 1.25 ? 'Coverage — most lenders say yes' : 'Coverage — under the 1.25 most want',
			value: f.ratio,
			format: 'ratio',
			per: '',
			up: f.ratio >= 1.25,
			note: noteFor([f.taxEstimated && 'tax', f.insEstimated && 'insurance'].filter(Boolean)),
			rows: [
				{ label: 'Rent', amount: f.rent, lead: true },
				{ label: 'Mortgage', amount: f.mortgage },
				{ label: 'Property tax', amount: f.tax, estimated: f.taxEstimated },
				{ label: 'Insurance', amount: f.ins, estimated: f.insEstimated }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				loanGroup(values, 25, 7.5),
				{ label: 'Money in', lines: [line('Rent', f.rent, 'in', ['rent'])] },
				{
					label: 'Money out',
					lines: [
						line('Mortgage', f.mortgage, 'out', ['price', 'down', 'rate']),
						line('Property tax', f.tax, 'out', ['tax'], f.taxEstimated),
						line('Insurance', f.ins, 'out', ['ins'], f.insEstimated)
					]
				}
			],
			totalNote: 'rent ÷ the monthly payment',
			ratios: [
				{ label: 'Monthly payment', value: f.payment, format: 'money', up: false },
				{ label: 'Lenders want', value: 1.25, format: 'ratio', up: false }
			]
		};
	}
};

const houseHackCalculator = {
	id: 'house-hack',
	name: 'House hack',
	note: 'Live in one unit',
	pitch: 'Live in one unit, rent the rest: what living there costs you each month.',
	icon: 'house-split',
	title: 'Your house hack',
	source: 'Live in one unit, rent the rest: what living there costs you each month.',
	steps: [
		termStep,
		step('price', 'Purchase price', 'The listed price.', 'What’s the price?', '$', '', '520,000'),
		step('down', 'Down payment', 'An FHA loan lets you put down 3.5%.', 'How much are you putting down?', '', '%', '3.5'),
		step('rate', 'Interest rate', 'Your quote, or today’s 30-year average.', 'What’s your interest rate?', '', '%', '6.75'),
		step('rent', 'Rent from the other units', 'Every unit you won’t live in, added up.', 'What do the other units rent for each month?', '$', '/mo', '2,800'),
		step('tax', 'Property tax', 'Leave blank and we estimate it.', 'Property tax each month?', '$', '/mo', '150', true),
		step('ins', 'Insurance', 'Leave blank and we estimate it.', 'Insurance each month?', '$', '/mo', '120', true)
	],
	fields: [
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{ label: 'Money in', note: 'Per month', keys: ['rent'] },
		{ label: 'Money out', note: 'Per month', keys: ['tax', 'ins'] }
	],
	wordsFor(cashFlow) {
		return cashFlow < 0
			? { label: 'What living there costs you', totalNote: 'per month, to live there' }
			: { label: 'You live there free, plus', totalNote: 'per month, on top of living free' };
	},
	run(values) {
		const r = cashFlow({ ...values, down: values.down || '3.5' });
		return {
			label: this.wordsFor(r.cashFlow).label,
			value: r.cashFlow,
			format: 'money',
			per: '/mo',
			up: r.cashFlow >= 0,
			note: estimateNote(r),
			rows: cashFlowRows(r).map((row) =>
				row.lead ? { ...row, label: 'Rent from the other units' } : row
			)
		};
	},
	receipt(values) {
		const r = cashFlow({ ...values, down: values.down || '3.5' });
		const base = rentalReceipt(values, r, 'Rent from the other units', 3.5);
		return { ...base, totalNote: this.wordsFor(r.cashFlow).totalNote };
	},
	plain(values, subject) {
		const { value } = this.run(values);
		const amount = formatValue(Math.abs(value), 'money');
		return value < 0
			? `${subject || 'This house'} costs you about ${amount} a month to live in, after the other units’ rent.`
			: `${subject || 'This house'} lets you live there free, plus about ${amount} a month.`;
	}
};

const flipCalculator = {
	id: 'flip',
	name: 'Flip profit',
	note: 'After rehab and fees',
	pitch: 'Sale price minus the purchase, rehab, closing on both ends and the months you hold it.',
	icon: 'wrench',
	title: 'Your flip',
	source: 'Sale price minus the purchase, rehab, closing on both ends and the months you hold it.',
	steps: [
		step('price', 'Purchase price', 'What you’re paying for it.', 'What are you paying for it?', '$', '', '310,000'),
		step('rehab', 'Rehab', 'Every contractor bid added up.', 'What will the rehab cost?', '$', '', '60,000'),
		step('arv', 'Sale price', 'What similar finished homes sold for.', 'What will it sell for?', '$', '', '465,000'),
		step('months', 'Months held', 'Leave blank and we assume six.', 'How many months will you hold it?', '', 'months', '6', true)
	],
	fields: [
		{ label: 'Going in', note: 'What you spend', keys: ['price', 'rehab'] },
		{ label: 'Coming out', note: 'When it sells', keys: ['arv', 'months'] }
	],
	figures(values) {
		const price = num(values.price);
		const rehab = num(values.rehab);
		const arv = num(values.arv);
		const monthsEstimated = blank(values.months);
		const months = monthsEstimated ? defaults.months : num(values.months);
		const closing = price * (defaults.buyCosts / 100) + arv * (defaults.sellCosts / 100);
		const holding = price * (defaults.holdingRate / 100) * months;
		const profit = arv - price - rehab - closing - holding;
		return { price, rehab, arv, months, monthsEstimated, closing, holding, profit };
	},
	run(values) {
		const f = this.figures(values);
		return {
			label: 'Profit after rehab and fees',
			value: f.profit,
			format: 'money',
			per: '',
			up: f.profit >= 0,
			note: f.monthsEstimated
				? `We assumed ${defaults.months} months`
				: `${f.months} month${f.months === 1 ? '' : 's'} held`,
			rows: [
				{ label: 'Sale price', amount: f.arv, lead: true },
				{ label: 'Purchase', amount: f.price },
				{ label: 'Rehab', amount: f.rehab },
				{ label: 'Closing to buy and sell', amount: f.closing, estimated: true },
				{ label: 'Holding costs', amount: f.holding, estimated: true }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const spent = f.price + f.rehab + f.closing + f.holding;
		return {
			groups: [
				{ label: 'Money in', lines: [line('Sale price', f.arv, 'in', ['arv'])] },
				{
					label: 'Money out',
					lines: [
						line('Purchase', f.price, 'out', ['price']),
						line('Rehab', f.rehab, 'out', ['rehab']),
						line('Closing to buy and sell', f.closing, 'out', ['price', 'arv'], true),
						line(`Holding · ${f.months} months`, f.holding, 'out', ['price', 'months'], true)
					]
				}
			],
			totalNote: 'after rehab and every fee',
			ratios: [
				{ label: 'Return on cost', value: spent ? (f.profit / spent) * 100 : 0, format: 'percent', up: f.profit >= 0 },
				{ label: 'Total cost', value: spent, format: 'money', up: false }
			]
		};
	}
};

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
