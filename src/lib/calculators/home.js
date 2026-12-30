import { formatValue, mortgagePayment } from '#lib/components/Calculator/calculators.js';
import { termStep, termYears, estimates } from '#lib/components/Calculator/cashFlow.js';
import { LOAN_CLOSING, closingOn } from './loan.js';
import { PMI_BANDS, pmiOn } from './costs.js';

const num = (v, fallback = 0) =>
	v === '' || v == null || Number.isNaN(Number(v)) ? fallback : Number(v);
const blank = (v) => v === '' || v == null;
const money = (v) => formatValue(v, 'money');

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

const HOME = { down: 10, rate: 6.75, closing: 0.03 };

export const homeCostCalculator = {
	id: 'home-cost',
	name: 'What will my home cost?',
	note: 'Your monthly payment, all in',
	pitch:
		'Found a home you love? See what it really costs each month: the mortgage, property tax, insurance, mortgage insurance and HOA, plus the cash to close.',
	icon: 'heart',
	title: 'Your home',
	source: `Mortgage insurance from ${PMI_BANDS.at(-1).rate}% to ${PMI_BANDS[0].rate}% of the loan a year, by down payment, when you put down less than 20%, and closing costs about ${LOAN_CLOSING}% of the loan`,
	steps: [
		termStep,
		step(
			'price',
			'Purchase price',
			'The list price, or what you plan to offer.',
			'What’s the price of the home?',
			'$',
			'',
			'450,000'
		),
		step(
			'down',
			'Down payment',
			`First-time buyers often put down 3 to 10%. Leave blank and we use ${HOME.down}%.`,
			'How much are you putting down?',
			'',
			'%',
			String(HOME.down),
			true
		),
		step(
			'rate',
			'Interest rate',
			`Your lender’s quote, or today’s 30-year average. Leave blank and we use ${HOME.rate}%.`,
			'What’s the interest rate?',
			'',
			'%',
			String(HOME.rate),
			true
		),
		step(
			'tax',
			'Property tax',
			'On the listing or the county’s site. Leave blank and we estimate it.',
			'Property tax each month?',
			'$',
			'/mo',
			'350',
			true
		),
		step(
			'ins',
			'Homeowners insurance',
			'A quote from your agent. Leave blank and we estimate it.',
			'Insurance each month?',
			'$',
			'/mo',
			'150',
			true
		),
		step(
			'hoa',
			'HOA dues',
			'Monthly dues if the home is in an HOA. Leave blank if there are none.',
			'Any HOA dues each month?',
			'$',
			'/mo',
			'0',
			true
		)
	],
	fields: [
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{ label: 'Each month', note: 'Per month', keys: ['tax', 'ins', 'hoa'] }
	],
	figures(values) {
		const price = num(values.price);
		const downEstimated = blank(values.down);
		const down = downEstimated ? HOME.down : num(values.down);
		const rateEstimated = blank(values.rate);
		const rate = rateEstimated ? HOME.rate : num(values.rate);
		const loan = price * (1 - down / 100);
		const mortgage = mortgagePayment(loan, rate, termYears(values));
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const tax = taxEstimated ? estimates.tax : num(values.tax);
		const ins = insEstimated ? estimates.ins : num(values.ins);
		const hoa = num(values.hoa);
		const pmi = pmiOn(loan, down, values);
		const total = mortgage + tax + ins + pmi + hoa;
		const downCash = price * (down / 100);
		const closingEstimated = blank(values.loanClosing);
		const closing = closingOn(loan, values);
		return {
			price,
			down,
			downEstimated,
			rate,
			rateEstimated,
			loan,
			mortgage,
			tax,
			taxEstimated,
			ins,
			insEstimated,
			hoa,
			pmi,
			total,
			downCash,
			closing,
			closingEstimated,
			cashToClose: downCash + closing
		};
	},
	run(values) {
		const f = this.figures(values);
		const guessed = [
			f.downEstimated && `${HOME.down}% down`,
			f.rateEstimated && `a ${HOME.rate}% rate`,
			f.taxEstimated && 'tax',
			f.insEstimated && 'insurance',
			f.pmi > 0 && 'mortgage insurance'
		].filter(Boolean);
		return {
			label: 'Your monthly payment',
			value: f.total,
			format: 'money',
			per: '/mo',
			up: false,
			note: guessed.length ? `We estimated ${guessed.join(', ')}` : 'No estimates',
			rows: [
				{ label: 'Mortgage', amount: f.mortgage, lead: true },
				{ label: 'Property tax', amount: f.tax, estimated: f.taxEstimated },
				{ label: 'Insurance', amount: f.ins, estimated: f.insEstimated },
				{ label: 'Mortgage insurance', amount: f.pmi, estimated: f.pmi > 0 },
				{ label: 'HOA', amount: f.hoa }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{
					label: 'Each month',
					lines: [
						line('Mortgage', f.mortgage, 'out', ['price', 'down', 'rate']),
						line('Property tax', f.tax, 'out', ['tax'], f.taxEstimated),
						line('Insurance', f.ins, 'out', ['ins'], f.insEstimated),
						...(f.pmi > 0
							? [line('Mortgage insurance · under 20% down', f.pmi, 'out', ['down'], true)]
							: []),
						...(f.hoa ? [line('HOA', f.hoa, 'out', ['hoa'])] : [])
					]
				},
				{
					label: 'Cash to close',
					lines: [
						line('Down payment', f.downCash, 'plain', ['price', 'down'], f.downEstimated),
						line(
							f.closingEstimated ? `Closing costs · ${LOAN_CLOSING}% of the loan` : 'Closing costs',
							f.closing,
							'plain',
							['price', 'down', 'loanClosing'],
							f.closingEstimated
						)
					]
				}
			],
			totalNote: 'per month, all in',
			ratios: [
				{ label: 'Cash to close', value: f.cashToClose, format: 'money', up: false },
				{ label: 'Loan', value: f.loan, format: 'money', up: false }
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const pmi =
			f.pmi > 0
				? ` That includes about ${money(f.pmi)} of mortgage insurance, which goes away once you reach 20% equity.`
				: '';
		return `A ${money(f.price)} home with ${f.down}% down costs about ${money(f.total)} a month: ${money(f.mortgage)} for the mortgage plus tax, insurance${f.hoa ? ' and HOA' : ''}.${pmi} You’ll need about ${money(f.cashToClose)} to close, counting the down payment and closing costs.`;
	}
};
