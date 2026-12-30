import { formatValue, mortgagePayment } from '#lib/components/Calculator/calculators.js';
import { termStep, termYears, estimates } from '#lib/components/Calculator/cashFlow.js';
import { zipStep, bedsStep } from './hudRent.js';
import { closingOn } from './loan.js';
import { pmiOn } from './costs.js';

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

const S8 = { down: 25, rate: 6.75, ps: 100, uaShare: 0.12, reserves: 0.1, marketReserves: 0.15 };

export const section8CashFlowCalculator = {
	id: 'section-8-cash-flow',
	name: 'Section 8',
	note: 'Voucher rent vs. market rent',
	pitch:
		'What this house cash flows with a Section 8 tenant: the rent the housing authority pays, your costs, and how it stacks up against renting at market.',
	icon: 'key',
	title: 'Your Section 8 rental',
	source: `Voucher rent is fair market rent × the payment standard, minus the utility allowance when the tenant pays utilities. Repairs and vacancy at ${S8.reserves * 100}% of rent, since voucher tenants tend to stay longer, versus ${S8.marketReserves * 100}% at market`,
	steps: [
		termStep,
		step(
			'price',
			'Purchase price',
			'What you paid or plan to offer.',
			'What’s the purchase price?',
			'$',
			'',
			'200,000'
		),
		step(
			'down',
			'Down payment',
			`Leave blank and we use ${S8.down}%.`,
			'How much are you putting down?',
			'',
			'%',
			String(S8.down),
			true
		),
		step(
			'rate',
			'Interest rate',
			`Your lender’s quote. Leave blank and we use ${S8.rate}%.`,
			'What’s the interest rate?',
			'',
			'%',
			String(S8.rate),
			true
		),
		zipStep,
		bedsStep,
		step(
			'fmr',
			'Fair market rent',
			'We filled in HUD’s 2027 Small Area Fair Market Rent for this ZIP and bedroom count. Change it if your housing authority says otherwise.',
			'What’s HUD’s fair market rent for this house?',
			'$',
			'/mo',
			'1,650'
		),
		step(
			'ps',
			'Payment standard',
			`Housing authorities pay 90 to 110% of fair market rent. Leave blank and we use ${S8.ps}%.`,
			'What’s the local payment standard?',
			'',
			'% of fair rent',
			String(S8.ps),
			true
		),
		{
			key: 'utilities',
			label: 'Who pays utilities',
			hint: 'When the tenant pays, the housing authority subtracts a utility allowance from your rent. When you pay, you get the full amount but cover the bills.',
			question: 'Who pays utilities?',
			prefix: '',
			suffix: '',
			placeholder: '',
			default: 'tenant',
			options: [
				{ value: 'tenant', label: 'The tenant' },
				{ value: 'owner', label: 'I do' }
			]
		},
		{
			...step(
				'ua',
				'Utility allowance',
				`On your housing authority’s website. Skip it and we estimate about ${S8.uaShare * 100}% of fair market rent.`,
				'What’s the utility allowance?',
				'$',
				'/mo',
				'200',
				true
			),
			guess: (values) => num(values.fmr) * S8.uaShare
		},
		step(
			'tax',
			'Property tax',
			'On the listing or the county’s site. Leave blank and we estimate it.',
			'Property tax each month?',
			'$',
			'/mo',
			String(estimates.tax),
			true
		),
		step(
			'ins',
			'Insurance',
			'Landlord policy quote. Leave blank and we estimate it.',
			'Insurance each month?',
			'$',
			'/mo',
			String(estimates.ins),
			true
		),
		step(
			'marketRent',
			'Market rent',
			'What a regular tenant would pay, to compare. Leave blank to skip the comparison.',
			'What would it rent for on the open market?',
			'$',
			'/mo',
			'1,450',
			true
		)
	],
	fields: [
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{
			label: 'Voucher rent',
			note: 'From HUD and your housing authority',
			keys: ['zip', 'beds', 'fmr', 'ps', 'utilities', 'ua']
		},
		{ label: 'Each month', note: 'Per month', keys: ['tax', 'ins'] },
		{
			label: 'Compare to non Section 8',
			note: 'Optional',
			hint: 'What a regular tenant would pay. We’ll show whether Section 8 pays you more or less.',
			keys: ['marketRent']
		}
	],
	figures(values) {
		const price = num(values.price);
		const downEstimated = blank(values.down);
		const down = downEstimated ? S8.down : num(values.down);
		const rateEstimated = blank(values.rate);
		const rate = rateEstimated ? S8.rate : num(values.rate);
		const loan = price * (1 - down / 100);
		const mortgage = mortgagePayment(loan, rate, termYears(values)) + pmiOn(loan, down, values);
		const fmr = num(values.fmr);
		const psEstimated = blank(values.ps);
		const ps = (psEstimated ? S8.ps : num(values.ps)) / 100;
		const tenantPays = (values.utilities || 'tenant') === 'tenant';
		const uaEstimated = blank(values.ua);
		const ua = uaEstimated ? fmr * S8.uaShare : num(values.ua);
		const standard = fmr * ps;
		const rent = Math.max(0, tenantPays ? standard - ua : standard);
		const utilities = tenantPays ? 0 : ua;
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const tax = taxEstimated ? estimates.tax : num(values.tax);
		const ins = insEstimated ? estimates.ins : num(values.ins);
		const reserves = rent * S8.reserves;
		const costs = mortgage + tax + ins + utilities;
		const cashFlow = rent - costs - reserves;
		const marketRent = num(values.marketRent);
		const hasMarket = marketRent > 0;
		const marketFlow = hasMarket
			? marketRent - mortgage - tax - ins - marketRent * S8.marketReserves
			: 0;
		const cash = price * (down / 100) + closingOn(loan, values);
		return {
			price,
			down,
			downEstimated,
			rate,
			rateEstimated,
			loan,
			mortgage,
			fmr,
			ps,
			psEstimated,
			tenantPays,
			ua,
			uaEstimated,
			standard,
			rent,
			utilities,
			tax,
			taxEstimated,
			ins,
			insEstimated,
			reserves,
			cashFlow,
			marketRent,
			hasMarket,
			marketFlow,
			edge: cashFlow - marketFlow,
			cash,
			coc: cash > 0 ? ((cashFlow * 12) / cash) * 100 : 0
		};
	},
	run(values) {
		const f = this.figures(values);
		const guessed = [
			f.psEstimated && `a ${S8.ps}% payment standard`,
			f.uaEstimated && 'the utility allowance',
			f.taxEstimated && 'tax',
			f.insEstimated && 'insurance'
		].filter(Boolean);
		const compare = f.hasMarket
			? `${money(Math.abs(f.edge))} a month ${f.edge >= 0 ? 'more' : 'less'} than renting at market`
			: '';
		const estimatedNote = guessed.length ? `we estimated ${guessed.join(', ')}` : '';
		const note = [compare, estimatedNote].filter(Boolean).join(' · ');
		return {
			label: 'Section 8 cash flow',
			value: f.cashFlow,
			format: 'money',
			per: '/mo',
			up: f.cashFlow >= 0,
			note: note ? note[0].toUpperCase() + note.slice(1) : 'No estimates',
			rows: [
				{ label: 'Voucher rent', amount: f.rent, lead: true },
				{ label: 'Mortgage', amount: f.mortgage },
				{ label: 'Property tax', amount: f.tax, estimated: f.taxEstimated },
				{ label: 'Insurance', amount: f.ins, estimated: f.insEstimated },
				...(f.utilities
					? [{ label: 'Utilities', amount: f.utilities, estimated: f.uaEstimated }]
					: []),
				{ label: 'Repairs and vacancy', amount: f.reserves }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const pct = Math.round(f.ps * 100);
		return {
			groups: [
				{
					label: 'Voucher rent',
					lines: [
						line(
							`Payment standard · ${pct}% of fair rent`,
							f.standard,
							'in',
							['fmr', 'ps'],
							f.psEstimated
						),
						...(f.tenantPays
							? [line('Utility allowance · tenant pays', f.ua, 'out', ['ua'], f.uaEstimated)]
							: [])
					]
				},
				{
					label: 'Each month',
					lines: [
						line('Mortgage', f.mortgage, 'out', ['price', 'down', 'rate']),
						line('Property tax', f.tax, 'out', ['tax'], f.taxEstimated),
						line('Insurance', f.ins, 'out', ['ins'], f.insEstimated),
						...(f.utilities
							? [line('Utilities · you pay', f.utilities, 'out', ['ua'], f.uaEstimated)]
							: []),
						line(`Repairs and vacancy · ${S8.reserves * 100}%`, f.reserves, 'out', ['fmr'], true)
					]
				}
			],
			totalNote: 'cash flow per month',
			ratios: [
				{ label: 'Cash-on-cash', value: f.coc, format: 'percent', up: f.coc >= 0 },
				...(f.hasMarket
					? [
							{
								label: 'At market rent',
								value: f.marketFlow,
								format: 'money',
								up: f.marketFlow >= 0
							}
						]
					: [{ label: 'Cash in', value: f.cash, format: 'money', up: false }])
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const rule = f.tenantPays
			? `The housing authority pays ${money(f.rent)}: the ${money(f.standard)} payment standard minus a ${money(f.ua)} utility allowance, since the tenant pays utilities.`
			: `The housing authority pays the full ${money(f.rent)} payment standard, and you cover about ${money(f.utilities)} of utilities.`;
		const verdict =
			f.cashFlow >= 0
				? `After the mortgage, tax, insurance and repairs, it cash flows about ${money(f.cashFlow)} a month.`
				: `After the mortgage, tax, insurance and repairs, it costs you about ${money(-f.cashFlow)} a month.`;
		const compare = f.hasMarket
			? f.edge >= 0
				? ` That’s ${money(f.edge)} a month better than a regular tenant at ${money(f.marketRent)}.`
				: ` A regular tenant at ${money(f.marketRent)} would do ${money(-f.edge)} a month better, even with more vacancy.`
			: '';
		return `${rule} ${verdict}${compare} Plan for a yearly housing authority inspection before move-in and at each renewal.`;
	}
};
