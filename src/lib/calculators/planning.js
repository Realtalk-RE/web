import { formatValue, mortgagePayment } from '#lib/components/Calculator/calculators.js';
import {
	cashFlowSteps,
	estimates,
	hoaDues,
	setAsideShare,
	termStep,
	termYears
} from '#lib/components/Calculator/cashFlow.js';
import { laborStep, zipLaborStep } from './laborCost.js';
import { bedsStep, homeBathsStep, sqftStep } from './house.js';
import {
	materials,
	allowances,
	MATERIAL_PRICES_DATE,
	MATERIAL_PRICES_STORE
} from './rehabMaterials.js';
import {
	BIG_PARTS,
	NO_PERMIT_WHEN_COSMETIC,
	OVERHEAD_PCT,
	REHAB_SOURCES,
	SEWER_FEET,
	WALL_PER_FLOOR_SQFT,
	hvacSize,
	permitTotal,
	windowsFor
} from './rehabCosts.js';
import { applyChange, inSection, readChanges } from './rehabChanges.js';
import {
	PMI_ENDS_AT,
	insGuess,
	insRateFor,
	pmiOn,
	pmiRateFor,
	taxGuess,
	taxRateFor
} from './costs.js';
import { closingOn } from './loan.js';

const UTILITIES_PER_UNIT = 75;

const num = (v, fallback = 0) =>
	v === '' || v == null || Number.isNaN(Number(v)) ? fallback : Number(v);
const blank = (v) => v === '' || v == null;
const money = (v) => formatValue(v, 'money');
const pct = (v) => formatValue(v, 'percent');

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

const choice = (key, label, hint, question, options, fallback) => ({
	key,
	label,
	hint,
	question,
	prefix: '',
	suffix: '',
	placeholder: '',
	default: fallback,
	options
});

const line = (label, amount, kind, needs, estimated = false) => ({
	label,
	amount,
	kind,
	needs,
	estimated
});

const guessedNote = (list, fallback = 'No estimates') => {
	const g = list.filter(Boolean);
	return g.length ? `We assumed ${g.join(', ')}` : fallback;
};

const RESERVES = 0.15;
const unitCount = (values) => Math.max(2, Math.min(4, Math.round(Number(values?.units) || 2)));

function balanceAfter(loan, rate, years, months) {
	const r = rate / 1200;
	const n = years * 12;
	const k = Math.min(months, n);
	if (!r) return Math.max(0, loan * (1 - k / n));
	return Math.max(0, (loan * (Math.pow(1 + r, n) - Math.pow(1 + r, k))) / (Math.pow(1 + r, n) - 1));
}

const priceStep = (placeholder = '400,000') =>
	step(
		'price',
		'Purchase price',
		'The listed price, or what you plan to offer.',
		'What’s the price?',
		'$',
		'',
		placeholder
	);
const downStep = (fallback = 25, hint = 'Investment loans usually need 20 to 25%.') =>
	step(
		'down',
		'Down payment',
		`${hint} Leave blank and we use ${fallback}%.`,
		'How much are you putting down?',
		'',
		'%',
		String(fallback),
		true
	);
const rateStep = (placeholder = '7') =>
	step(
		'rate',
		'Interest rate',
		'Your lender’s quote, or today’s average.',
		'What’s the interest rate?',
		'',
		'%',
		placeholder
	);
const taxStep = step(
	'tax',
	'Property tax',
	'Leave blank and we estimate it.',
	'Property tax each month?',
	'$',
	'/mo',
	'300',
	true
);
const insStep = step(
	'ins',
	'Insurance',
	'Leave blank and we estimate it.',
	'Insurance each month?',
	'$',
	'/mo',
	'120',
	true
);

const smallMultifamilyCalculator = {
	id: 'small-multifamily',
	name: '2–4 units',
	note: '2 to 4 units',
	pitch: 'A duplex, triplex or fourplex: cash flow for the whole building and for each door.',
	icon: 'layers',
	title: 'Your building',
	source:
		'Monthly cash flow for the building after the mortgage, tax, insurance, owner-paid utilities, repairs and vacancy',
	steps: [
		choice(
			'units',
			'Units',
			'Two to four units still count as residential, so regular mortgages work.',
			'How many units?',
			[
				{ value: '2', label: 'Duplex · 2 units' },
				{ value: '3', label: 'Triplex · 3 units' },
				{ value: '4', label: 'Fourplex · 4 units' }
			],
			'2'
		),
		termStep,
		priceStep('550,000'),
		downStep(25, 'Living in one unit? FHA lets you put down 3.5%.'),
		rateStep(),
		...[1, 2, 3, 4].map((n) => ({
			...step(
				`unitRent${n}`,
				`Unit ${n} rent`,
				'What this unit rents for, or will rent for, each month.',
				`What does unit ${n} rent for each month?`,
				'$',
				'/mo',
				'1,400'
			),
			showIf: (values) => unitCount(values) >= n
		})),
		{
			...step(
				'utilities',
				'Owner-paid utilities',
				'Water, sewer and trash are often on the owner in multifamily. Leave blank and we use $75 a unit.',
				'What utilities will you pay each month?',
				'$',
				'/mo',
				'150',
				true
			),
			guess: (values) => UTILITIES_PER_UNIT * unitCount(values)
		},
		taxStep,
		insStep,
		...['hoa', 'management', 'vacancy', 'maintenance', 'capex'].map((key) =>
			cashFlowSteps.find((s) => s.key === key)
		)
	],
	fields: [
		{
			label: 'Number of units',
			help: 'The number of units in this property that generate rent. It can be the main house, an ADU, a separate unit, or several units in one property.',
			keys: ['units']
		},
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{
			label: 'Money in',
			note: 'Per month',
			keys: ['unitRent1', 'unitRent2', 'unitRent3', 'unitRent4']
		},
		{
			label: 'Money out',
			note: 'Per month',
			keys: ['utilities', 'tax', 'ins', 'hoa', 'management']
		},
		{ label: 'Set aside', note: 'Share of rent', keys: ['vacancy', 'maintenance', 'capex'] }
	],
	figures(values) {
		const units = unitCount(values);
		const price = num(values.price);
		const downEstimated = blank(values.down);
		const down = downEstimated ? 25 : num(values.down);
		const mortgage =
			mortgagePayment(price * (1 - down / 100), num(values.rate, 7), termYears(values)) +
			pmiOn(price * (1 - down / 100), down, values);
		const unitRents = Array.from({ length: units }, (_, i) => num(values[`unitRent${i + 1}`]));
		const rent = unitRents.some((r) => r > 0)
			? unitRents.reduce((a, b) => a + b, 0)
			: num(values.rent);
		const utilitiesEstimated = blank(values.utilities);
		const utilities = utilitiesEstimated ? UTILITIES_PER_UNIT * units : num(values.utilities);
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const tax = taxEstimated ? (price * 0.01) / 12 : num(values.tax);
		const ins = insEstimated ? estimates.ins * units * 0.75 : num(values.ins);
		const hoa = hoaDues(values);
		const reserves = rent * setAsideShare(values);
		const operating = rent - utilities - tax - ins - hoa - reserves;
		const cashFlow = operating - mortgage;
		const cash = price * (down / 100) + closingOn(price * (1 - down / 100), values);
		return {
			units,
			price,
			down,
			downEstimated,
			mortgage,
			rent,
			utilities,
			utilitiesEstimated,
			tax,
			taxEstimated,
			ins,
			insEstimated,
			hoa,
			unitRents,
			reserves,
			operating,
			cashFlow,
			cash
		};
	},
	run(values) {
		const f = this.figures(values);
		return {
			label: 'Cash flow for the building',
			value: f.cashFlow,
			format: 'money',
			per: '/mo',
			up: f.cashFlow >= 0,
			note: `${money(f.cashFlow / f.units)} a door · ${guessedNote([f.downEstimated && '25% down', f.utilitiesEstimated && 'utilities', f.taxEstimated && 'tax at 1% of price', f.insEstimated && 'insurance'])}`,
			rows: [
				{ label: 'Rent', amount: f.rent, lead: true },
				{ label: 'Mortgage', amount: f.mortgage },
				{ label: 'Utilities', amount: f.utilities, estimated: f.utilitiesEstimated },
				{ label: 'Property tax', amount: f.tax, estimated: f.taxEstimated },
				{ label: 'Insurance', amount: f.ins, estimated: f.insEstimated },
				...(f.hoa > 0 ? [{ label: 'HOA', amount: f.hoa }] : []),
				{ label: 'Set aside', amount: f.reserves }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{
					label: `The loan · ${f.units} units`,
					lines: [
						line('Price', f.price, 'plain', ['price']),
						line(`Price per door`, f.price / f.units, 'plain', ['price', 'units'])
					]
				},
				{
					label: 'Money in',
					lines: f.unitRents.some((r) => r > 0)
						? f.unitRents.map((r, i) => line(`Unit ${i + 1} rent`, r, 'in', [`unitRent${i + 1}`]))
						: [line('Rent from every unit', f.rent, 'in', ['rent'])]
				},
				{
					label: 'Money out',
					lines: [
						line('Mortgage', f.mortgage, 'out', ['price', 'down', 'rate']),
						line('Owner-paid utilities', f.utilities, 'out', ['utilities'], f.utilitiesEstimated),
						line('Property tax', f.tax, 'out', ['tax'], f.taxEstimated),
						line('Insurance', f.ins, 'out', ['ins'], f.insEstimated),
						...(f.hoa > 0 ? [line('HOA', f.hoa, 'out', ['hoa'])] : []),
						line('Set aside', f.reserves, 'out', ['vacancy', 'maintenance', 'capex', 'management'])
					]
				}
			],
			totalNote: 'per month, after every bill',
			ratios: [
				{ label: 'Per door', value: f.cashFlow / f.units, format: 'money', up: f.cashFlow >= 0 },
				{
					label: 'Cap rate',
					value: f.price ? ((f.operating * 12) / f.price) * 100 : 0,
					format: 'percent',
					up: false
				},
				{
					label: 'Cash-on-cash',
					value: f.cash ? ((f.cashFlow * 12) / f.cash) * 100 : 0,
					format: 'percent',
					up: f.cashFlow >= 0
				}
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		return `This ${f.units}-unit building would ${f.cashFlow >= 0 ? `cash flow about ${money(f.cashFlow)}` : `cost about ${money(-f.cashFlow)}`} a month, ${money(Math.abs(f.cashFlow / f.units))} a door, after the mortgage, utilities, tax, insurance and repairs. If you live in one unit, try the House hack calculator too.`;
	}
};

const maxOfferCalculator = {
	id: 'max-offer',
	name: 'Max offer',
	note: 'What should I offer?',
	pitch: 'Start with the cash flow you want, and we work backwards to the most you can pay.',
	icon: 'tag',
	title: 'Your offer',
	source:
		'The highest price where rent still covers the mortgage, tax, insurance, repairs and vacancy, plus the cash flow you want',
	steps: [
		termStep,
		step(
			'rent',
			'Rent',
			'What similar homes nearby rent for.',
			'What will it rent for each month?',
			'$',
			'/mo',
			'2,600'
		),
		step(
			'target',
			'Cash flow you want',
			'Leave blank and we find the break-even price.',
			'How much cash flow do you want each month?',
			'$',
			'/mo',
			'200',
			true
		),
		downStep(25),
		rateStep(),
		{
			...taxStep,
			placeholder: '',
			hint: 'We work it out from the offer price and the average property tax rate. Type the real bill to replace it.',
			guess: (values) => maxOfferCalculator.figures({ ...values, tax: '' }).tax
		},
		{
			...insStep,
			placeholder: '',
			hint: 'We work it out from the offer price and the average premium, plus 25% for a landlord policy. Type your quote to replace it.',
			guess: (values) => maxOfferCalculator.figures({ ...values, ins: '' }).ins
		}
	],
	fields: [
		{ label: 'The loan', loan: true, keys: ['term', 'down', 'rate'] },
		{ label: 'Money in', note: 'Per month', keys: ['rent', 'target'] },
		{ label: 'Money out', note: 'Per month', keys: ['tax', 'ins'] }
	],
	figures(values) {
		const rent = num(values.rent);
		const target = num(values.target);
		const downEstimated = blank(values.down);
		const down = downEstimated ? 25 : num(values.down);
		const rate = num(values.rate, 7);
		const years = termYears(values);
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const pmiEstimated = blank(values.pmi);
		const reserves = rent * RESERVES;
		const financed = Math.max(0, 1 - down / 100);
		const left =
			rent -
			reserves -
			target -
			(taxEstimated ? 0 : num(values.tax)) -
			(insEstimated ? 0 : num(values.ins)) -
			(pmiEstimated ? 0 : num(values.pmi));
		const monthlyPerDollar =
			financed * mortgagePayment(1, rate, years) +
			(taxEstimated ? taxRateFor(values.taxState) / 1200 : 0) +
			(insEstimated ? insRateFor(values.taxState) / 12 : 0) +
			(pmiEstimated ? (financed * pmiRateFor(down)) / 1200 : 0);
		const price = monthlyPerDollar > 0 ? Math.max(0, left / monthlyPerDollar) : 0;
		const loan = price * financed;
		const atPrice = { price, taxState: values.taxState };
		const tax = taxEstimated ? taxGuess(atPrice) : num(values.tax);
		const ins = insEstimated ? insGuess(atPrice) : num(values.ins);
		const pmi = pmiOn(loan, down, values);
		const forMortgage = rent - tax - ins - reserves - target - pmi;
		return {
			rent,
			target,
			down,
			downEstimated,
			tax,
			taxEstimated,
			ins,
			insEstimated,
			reserves,
			pmi,
			pmiEstimated,
			forMortgage,
			loan,
			price,
			cash: price * (down / 100) + (price > 0 ? closingOn(loan, values) : 0)
		};
	},
	run(values) {
		const f = this.figures(values);
		return {
			label: f.target
				? `Most you can pay for ${money(f.target)}/mo`
				: 'Most you can pay to break even',
			value: Math.max(0, f.price),
			format: 'money',
			per: '',
			up: f.price > 0,
			note: guessedNote([
				f.downEstimated && '25% down',
				f.taxEstimated && 'tax',
				f.insEstimated && 'insurance'
			]),
			rows: [
				{ label: 'Rent', amount: f.rent, lead: true },
				{ label: 'Property tax', amount: f.tax, estimated: f.taxEstimated },
				{ label: 'Insurance', amount: f.ins, estimated: f.insEstimated },
				...(f.pmi > 0 ? [{ label: 'PMI', amount: f.pmi, estimated: f.pmiEstimated }] : []),
				{ label: 'Repairs and vacancy', amount: f.reserves },
				{ label: 'Your cash flow', amount: f.target },
				{ label: 'Left for the mortgage', amount: Math.max(0, f.forMortgage) }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{ label: 'Money in', lines: [line('Rent', f.rent, 'in', ['rent'])] },
				{
					label: 'Money out',
					lines: [
						line('Property tax', f.tax, 'out', ['tax'], f.taxEstimated),
						line('Insurance', f.ins, 'out', ['ins'], f.insEstimated),
						...(f.pmi > 0
							? [line('PMI · under 20% down', f.pmi, 'out', ['down'], f.pmiEstimated)]
							: []),
						line('Repairs and vacancy · 15%', f.reserves, 'out', ['rent']),
						line('Cash flow you want', f.target, 'out', ['target'])
					]
				},
				{
					label: 'Left for the mortgage',
					lines: [line(`Supports a loan of`, Math.max(0, f.loan), 'plain', ['rate', 'term'])]
				}
			],
			totalNote: 'the most you can pay',
			ratios: [
				{
					label: 'Mortgage it supports',
					value: Math.max(0, f.forMortgage),
					format: 'money',
					up: false
				},
				{
					label: 'Down payment and closing',
					value: Math.max(0, f.cash),
					format: 'money',
					up: false
				}
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		if (f.price <= 0)
			return `At ${money(f.rent)} a month in rent, there’s nothing left for a mortgage after expenses${f.target ? ' and the cash flow you want' : ''}. Look for higher rent, lower expenses or a bigger down payment.`;
		return `To ${f.target ? `cash flow ${money(f.target)} a month` : 'break even'}, offer no more than about ${money(f.price)}. That leaves ${money(f.forMortgage)} a month for the mortgage after tax, insurance, repairs and vacancy. Pay more and the cash flow drops below your goal.`;
	}
};

const RVB = {
	appreciation: 3.5,
	rentGrowth: 3.5,
	maintenance: 1,
	sellCosts: 6,
	invest: 6
};

const rentVsBuyCalculator = {
	id: 'rent-vs-buy',
	name: 'Rent vs. buy',
	note: 'Should I buy my home?',
	pitch:
		'Renting and buying, side by side over the years you’ll stay, with every cost counted on both sides.',
	icon: 'split',
	title: 'Your home',
	source:
		'Total cost of renting against buying over the years you stay, after equity when you sell',
	steps: [
		step(
			'currentRent',
			'Rent today',
			'What you pay now, or what a similar home rents for.',
			'What would you pay in rent each month?',
			'$',
			'/mo',
			'2,400'
		),
		termStep,
		priceStep('425,000'),
		step(
			'down',
			'Down payment',
			'Many first-time buyers put down 3 to 10%. Leave blank and we use 10%.',
			'How much are you putting down?',
			'',
			'%',
			'10',
			true
		),
		rateStep('6.75'),
		taxStep,
		insStep,
		step(
			'years',
			'Years you’ll stay',
			'Leave blank and we use 7.',
			'How many years will you live there?',
			'',
			'years',
			'7',
			true
		)
	],
	fields: [
		{ label: 'Renting', note: 'Per month', keys: ['currentRent'] },
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{ label: 'Owning', note: 'Per month', keys: ['tax', 'ins', 'years'] }
	],
	figures(values) {
		const rent0 = num(values.currentRent);
		const price = num(values.price);
		const downEstimated = blank(values.down);
		const down = downEstimated ? 10 : num(values.down);
		const rate = num(values.rate, 6.75);
		const term = termYears(values);
		const yearsEstimated = blank(values.years);
		const years = Math.max(1, Math.min(30, Math.round(yearsEstimated ? 7 : num(values.years, 7))));
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const tax = taxEstimated ? (price * 0.01) / 12 : num(values.tax);
		const ins = insEstimated ? estimates.ins : num(values.ins);
		const loan = price * (1 - down / 100);
		const pmi = pmiOn(loan, down, values);
		const payment = mortgagePayment(loan, rate, term);
		const owesPmi = (y) =>
			Math.round(balanceAfter(loan, rate, term, y * 12)) > Math.round(price * PMI_ENDS_AT);
		const pmiNow = owesPmi(0) ? pmi : 0;
		const monthly = payment + tax + ins + pmiNow;
		const upfront = price * (down / 100) + closingOn(loan, values);
		let renting = 0;
		let owning = 0;
		for (let y = 0; y < years; y++) {
			renting += 12 * rent0 * Math.pow(1 + RVB.rentGrowth / 100, y);
			owning +=
				12 * (Math.min(1, term - y > 0 ? 1 : 0) * payment + tax + ins + (owesPmi(y) ? pmi : 0)) +
				price * Math.pow(1 + RVB.appreciation / 100, y) * (RVB.maintenance / 100);
		}
		const value = price * Math.pow(1 + RVB.appreciation / 100, years);
		const equity = value * (1 - RVB.sellCosts / 100) - balanceAfter(loan, rate, term, years * 12);
		const missedGrowth = upfront * (Math.pow(1 + RVB.invest / 100, years) - 1);
		const buyCost = upfront + owning - equity;
		const rentCost = renting - missedGrowth;
		return {
			rent0,
			price,
			down,
			downEstimated,
			years,
			yearsEstimated,
			tax,
			taxEstimated,
			ins,
			insEstimated,
			payment,
			pmi: pmiNow,
			monthly,
			upfront,
			renting,
			owning,
			equity,
			missedGrowth,
			buyCost,
			rentCost,
			edge: rentCost - buyCost
		};
	},
	run(values) {
		const f = this.figures(values);
		return {
			label:
				f.edge >= 0
					? `Buying comes out ahead over ${f.years} years`
					: `Renting comes out ahead over ${f.years} years`,
			value: Math.abs(f.edge),
			format: 'money',
			per: '',
			up: true,
			note: guessedNote([
				f.downEstimated && '10% down',
				f.yearsEstimated && 'a 7-year stay',
				f.taxEstimated && 'tax at 1% of price',
				f.insEstimated && 'insurance',
				'3.5% yearly appreciation and rent growth'
			]),
			rows: [
				{ label: 'Cost of renting', amount: Math.max(0, f.rentCost), lead: true },
				{ label: 'Cost of buying', amount: Math.max(0, f.buyCost) },
				{ label: 'Monthly payment to own', amount: f.monthly }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{
					label: `Buying · ${f.years} years`,
					lines: [
						line('Down payment and closing', f.upfront, 'out', ['price', 'down', 'loanClosing']),
						line(
							f.pmi > 0
								? 'Mortgage, PMI, tax, insurance and upkeep'
								: 'Mortgage, tax, insurance and upkeep',
							f.owning,
							'out',
							['price', 'rate', 'tax', 'ins'],
							true
						),
						line('Your equity when you sell', f.equity, 'in', ['price'], true)
					]
				},
				{
					label: `Renting · ${f.years} years`,
					lines: [
						line('Rent, rising 3.5% a year', f.renting, 'out', ['currentRent'], true),
						line(
							'Growth on the down payment you keep, at 6%',
							f.missedGrowth,
							'in',
							['price', 'down'],
							true
						)
					]
				}
			],
			totalNote: f.edge >= 0 ? 'less than renting' : 'less than buying',
			ratios: [
				{ label: 'Cost of buying', value: f.buyCost, format: 'money', up: false },
				{ label: 'Cost of renting', value: f.rentCost, format: 'money', up: false }
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const winner = f.edge >= 0 ? 'Buying' : 'Renting';
		return `${winner} comes out about ${money(Math.abs(f.edge))} ahead if you stay ${f.years} years. Owning costs about ${money(f.monthly)} a month before upkeep, against ${money(f.rent0)} in rent today. The longer you stay, the better buying usually looks, because selling costs get spread over more years.`;
	}
};

const AFFORD_ROUNDS = 60;

const affordCalculator = {
	id: 'afford',
	name: 'What can I afford?',
	note: 'Your price range',
	pitch:
		'Your income, debts and savings turned into a price range and a monthly payment, the way a lender would look at it.',
	icon: 'sliders',
	title: 'Your budget',
	source: 'Lenders’ usual limits: housing up to 28% of gross income, and all debts up to 43%',
	steps: [
		step(
			'income',
			'Monthly income',
			'Before taxes, for everyone on the loan.',
			'What’s your household income each month, before taxes?',
			'$',
			'/mo',
			'9,000'
		),
		step(
			'debts',
			'Monthly debt payments',
			'Car, student loans, credit card minimums. Not rent.',
			'What do you pay toward debts each month?',
			'$',
			'/mo',
			'600'
		),
		step(
			'cash',
			'Cash for a down payment',
			'What you can put down, after keeping savings for closing and emergencies.',
			'How much cash can you put down?',
			'$',
			'',
			'40,000'
		),
		termStep,
		rateStep('6.75')
	],
	fields: [
		{ label: 'You', note: 'Per month', keys: ['income', 'debts'] },
		{ label: 'The loan', loan: true, keys: ['term', 'cash', 'rate'] }
	],
	figures(values) {
		const income = num(values.income);
		const debts = num(values.debts);
		const cash = num(values.cash);
		const rate = num(values.rate, 6.75);
		const years = termYears(values);
		const housing = Math.max(0, Math.min(income * 0.28, income * 0.43 - debts));
		const factor = mortgagePayment(1, rate, years);
		const ownCosts = 0.015 / 12;
		const costOf = (price) => {
			const loan = Math.max(0, price - cash);
			const payment = factor * loan;
			const pmi = price > 0 ? pmiOn(loan, (cash / price) * 100) : 0;
			return { loan, payment, pmi, total: payment + pmi + price * ownCosts };
		};
		let price = 0;
		let tooMuch = (housing + factor * cash) / (factor + ownCosts);
		for (let i = 0; i < AFFORD_ROUNDS; i++) {
			const middle = (price + tooMuch) / 2;
			if (costOf(middle).total <= housing) price = middle;
			else tooMuch = middle;
		}
		const { loan, payment, pmi, total } = costOf(price);
		return {
			income,
			debts,
			cash,
			housing,
			price,
			loan,
			payment,
			pmi,
			total,
			taxIns: price * ownCosts,
			limitedByDebt: income * 0.43 - debts < income * 0.28
		};
	},
	run(values) {
		const f = this.figures(values);
		return {
			label: 'You can likely afford up to',
			value: f.price,
			format: 'money',
			per: '',
			up: f.price > 0,
			note: `${money(f.housing)}/mo for housing · ${f.limitedByDebt ? 'your debts set the limit' : '28% of income sets the limit'} · tax and insurance estimated at 1.5% of price a year`,
			rows: [
				{ label: 'Housing payment', amount: f.total, lead: true },
				{ label: 'Mortgage', amount: f.payment },
				...(f.pmi > 0 ? [{ label: 'PMI', amount: f.pmi, estimated: true }] : []),
				{ label: 'Tax and insurance', amount: f.taxIns, estimated: true }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{
					label: 'What lenders allow',
					lines: [
						line('Income', f.income, 'plain', ['income']),
						line('Housing payment · up to 28%', f.income * 0.28, 'plain', ['income']),
						line('All debts · up to 43%, minus your debts', f.income * 0.43 - f.debts, 'plain', [
							'income',
							'debts'
						])
					]
				},
				{
					label: 'The home',
					lines: [
						line('Your down payment', f.cash, 'plain', ['cash']),
						line('Loan', f.loan, 'plain', ['rate', 'term'])
					]
				}
			],
			totalNote: 'top of your price range',
			ratios: [
				{ label: 'Monthly payment', value: f.total, format: 'money', up: false },
				{
					label: 'Down payment',
					value: f.price ? (f.cash / f.price) * 100 : 0,
					format: 'percent',
					up: false
				}
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		return `With ${money(f.income)} a month in income and ${money(f.debts)} in debts, lenders would likely approve a payment around ${money(f.housing)} a month. With ${money(f.cash)} down, that’s a home up to about ${money(f.price)}. A lender can tell you for sure; ask for a pre-approval.`;
	}
};

const REFI_COSTS = 0.02;

const refinanceCalculator = {
	id: 'refinance',
	name: 'Refinance or cash-out',
	note: 'Should I refi?',
	pitch:
		'What a new loan does to your payment, how long until it pays off, and how much cash you could pull out.',
	icon: 'billing',
	title: 'Your refinance',
	source:
		'Your current payment against a new loan, closing costs, and the cash a lender lets you take out',
	steps: [
		step(
			'value',
			'Value today',
			'What the property would appraise for.',
			'What’s the property worth today?',
			'$',
			'',
			'450,000'
		),
		step(
			'balance',
			'Loan balance',
			'On your latest mortgage statement.',
			'What do you still owe?',
			'$',
			'',
			'280,000'
		),
		step(
			'currentRate',
			'Current rate',
			'The rate on the loan you have now.',
			'What’s your current interest rate?',
			'',
			'%',
			'7.5'
		),
		step(
			'yearsLeft',
			'Years left',
			'Leave blank and we use 27.',
			'How many years are left on it?',
			'',
			'years',
			'27',
			true
		),
		termStep,
		step(
			'rate',
			'New rate',
			'Your lender’s quote for the new loan.',
			'What’s the new interest rate?',
			'',
			'%',
			'6.25'
		),
		step(
			'cashOut',
			'Cash out',
			'Leave blank for a regular refinance.',
			'How much cash do you want to take out?',
			'$',
			'',
			'40,000',
			true
		),
		step(
			'ltv',
			'Lender’s limit',
			'Most cash-out loans stop at 75 to 80% of value. Leave blank and we use 75%.',
			'What share of the value will the lender lend?',
			'',
			'% of value',
			'75',
			true
		)
	],
	fields: [
		{
			label: 'Today',
			note: 'Your current loan',
			keys: ['value', 'balance', 'currentRate', 'yearsLeft']
		},
		{ label: 'The new loan', loan: true, keys: ['term', 'rate', 'cashOut', 'ltv'] }
	],
	figures(values) {
		const value = num(values.value);
		const balance = num(values.balance);
		const yearsLeftEstimated = blank(values.yearsLeft);
		const yearsLeft = Math.max(1, yearsLeftEstimated ? 27 : num(values.yearsLeft, 27));
		const ltvEstimated = blank(values.ltv);
		const ltv = ltvEstimated ? 75 : num(values.ltv);
		const maxLoan = value * (ltv / 100);
		const wanted = num(values.cashOut);
		const room = Math.max(0, maxLoan / (1 + REFI_COSTS) - balance);
		const cashOut = Math.min(wanted, room);
		const costs = (balance + cashOut) * REFI_COSTS;
		const newLoan = balance + cashOut + costs;
		const oldPayment = mortgagePayment(balance, num(values.currentRate), yearsLeft);
		const newPayment = mortgagePayment(newLoan, num(values.rate, 6.25), termYears(values));
		const change = oldPayment - newPayment;
		const breakEven = change > 0 ? costs / change : Infinity;
		return {
			value,
			balance,
			yearsLeft,
			yearsLeftEstimated,
			ltv,
			ltvEstimated,
			maxLoan,
			wanted,
			costs,
			cashOut,
			newLoan,
			oldPayment,
			newPayment,
			change,
			breakEven,
			room,
			term: termYears(values)
		};
	},
	run(values) {
		const f = this.figures(values);
		const back = !Number.isFinite(f.breakEven)
			? 'The payment doesn’t drop'
			: f.breakEven > 120
				? 'Closing costs take over 10 years to pay back'
				: `Closing costs pay back in ${Math.round(f.breakEven)} months`;
		return {
			label: f.change >= 0 ? 'Payment drops by' : 'Payment rises by',
			value: Math.abs(f.change),
			format: 'money',
			per: '/mo',
			up: f.change >= 0,
			note: [
				f.cashOut ? `${money(f.cashOut)} cash out` : '',
				back,
				guessedNote(
					[
						f.ltvEstimated && f.wanted && '75% of value',
						f.yearsLeftEstimated && '27 years left',
						'closing costs at 2%'
					],
					''
				)
			]
				.filter(Boolean)
				.join(' · '),
			rows: [
				{ label: 'Payment today', amount: f.oldPayment, lead: true },
				{ label: 'New payment', amount: f.newPayment },
				{ label: 'Closing costs', amount: f.costs, estimated: true }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{
					label: 'The new loan',
					lines: [
						line('Pays off what you owe', f.balance, 'plain', ['balance']),
						line('Cash to you', f.cashOut, 'plain', ['cashOut', 'ltv']),
						line('Closing costs · 2%', f.costs, 'plain', ['balance'], true),
						line('New loan', f.newLoan, 'plain', ['rate', 'term'])
					]
				},
				{
					label: 'Each month',
					lines: [
						line('Payment today', f.oldPayment, 'plain', ['balance', 'currentRate']),
						line('New payment', f.newPayment, 'plain', ['rate', 'term'])
					]
				}
			],
			totalNote: 'each month',
			ratios: [
				{ label: 'Most cash you could pull', value: f.room, format: 'money', up: f.room > 0 },
				{ label: 'Equity left after', value: f.value - f.newLoan, format: 'money', up: false }
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const pay =
			f.change >= 0
				? `drop about ${money(f.change)} a month`
				: `rise about ${money(-f.change)} a month`;
		const cash = f.cashOut
			? ` You’d take out ${money(f.cashOut)}.`
			: f.room > 0
				? ` You could pull out up to about ${money(f.room)} if you wanted.`
				: '';
		const back = !Number.isFinite(f.breakEven)
			? ''
			: f.breakEven > 120
				? ' The closing costs would take over 10 years to pay for themselves.'
				: ` The closing costs pay for themselves in about ${Math.round(f.breakEven)} months.`;
		const clock =
			f.term > f.yearsLeft
				? ` A new ${f.term}-year loan restarts the clock, so you pay longer.`
				: f.term < f.yearsLeft
					? ` A new ${f.term}-year loan pays off sooner than the one you have.`
					: '';
		return `Refinancing would make your payment ${pay}.${cash}${back}${clock}`;
	}
};

const sellOrKeepCalculator = {
	id: 'sell-or-keep',
	name: 'Sell or keep',
	note: 'With a 1031 exchange',
	pitch:
		'What selling puts in your pocket after taxes, what a 1031 exchange keeps working, and what keeping it earns on your equity.',
	icon: 'trend-up',
	title: 'Your rental',
	source: 'Sale price after costs, minus the loan, capital gains tax and depreciation recapture',
	steps: [
		step(
			'value',
			'Sale price',
			'What it would sell for today.',
			'What would it sell for today?',
			'$',
			'',
			'520,000'
		),
		step(
			'balance',
			'Loan balance',
			'What you still owe.',
			'What do you still owe on it?',
			'$',
			'',
			'250,000'
		),
		step(
			'basis',
			'What you paid',
			'Purchase price plus improvements (not repairs).',
			'What did you pay for it, plus improvements?',
			'$',
			'',
			'330,000'
		),
		step(
			'yearsOwned',
			'Years owned',
			'Used to estimate depreciation. Leave blank and we use 5.',
			'How many years have you owned it?',
			'',
			'years',
			'5',
			true
		),
		step(
			'cashFlow',
			'Cash flow',
			'What it puts in your pocket each month after every bill.',
			'What does it cash flow each month?',
			'$',
			'/mo',
			'350'
		),
		step(
			'taxRate',
			'Capital gains rate',
			'Most investors pay 15%. Leave blank and we use 15%.',
			'What’s your capital gains tax rate?',
			'',
			'%',
			'15',
			true
		)
	],
	fields: [
		{ label: 'The sale', note: 'Today', keys: ['value', 'balance', 'basis', 'yearsOwned'] },
		{ label: 'Keeping it', note: 'Per month', keys: ['cashFlow', 'taxRate'] }
	],
	figures(values) {
		const value = num(values.value);
		const balance = num(values.balance);
		const basis = num(values.basis);
		const yearsEstimated = blank(values.yearsOwned);
		const years = yearsEstimated ? 5 : num(values.yearsOwned);
		const rateEstimated = blank(values.taxRate);
		const rate = (rateEstimated ? 15 : num(values.taxRate)) / 100;
		const sellCosts = value * 0.06;
		const depreciation = Math.min(basis * 0.8, ((basis * 0.8) / 27.5) * years);
		const gain = Math.max(0, value - sellCosts - (basis - depreciation));
		const recapture = Math.min(gain, depreciation) * 0.25;
		const capitalGains = Math.max(0, gain - depreciation) * rate;
		const taxes = recapture + capitalGains;
		const equity = value - sellCosts - balance;
		const afterTax = equity - taxes;
		const cashFlow = num(values.cashFlow);
		const returnOnEquity = equity > 0 ? ((cashFlow * 12) / equity) * 100 : 0;
		return {
			value,
			balance,
			basis,
			years,
			yearsEstimated,
			rate,
			rateEstimated,
			sellCosts,
			depreciation,
			gain,
			recapture,
			capitalGains,
			taxes,
			equity,
			afterTax,
			cashFlow,
			returnOnEquity
		};
	},
	run(values) {
		const f = this.figures(values);
		return {
			label: 'Cash after selling and taxes',
			value: f.afterTax,
			format: 'money',
			per: '',
			up: f.afterTax >= 0,
			note: `A 1031 exchange keeps ${money(f.taxes)} more working · keeping it earns ${pct(f.returnOnEquity)} a year on your equity · ${guessedNote([f.yearsEstimated && '5 years of depreciation', f.rateEstimated && '15% capital gains', '6% to sell'])}`,
			rows: [
				{ label: 'Sale price', amount: f.value, lead: true },
				{ label: 'Selling costs', amount: f.sellCosts, estimated: true },
				{ label: 'Loan payoff', amount: f.balance },
				{ label: 'Taxes', amount: f.taxes, estimated: true }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{ label: 'Money in', lines: [line('Sale price', f.value, 'in', ['value'])] },
				{
					label: 'Money out',
					lines: [
						line('Selling costs · 6%', f.sellCosts, 'out', ['value'], true),
						line('Loan payoff', f.balance, 'out', ['balance']),
						line('Depreciation recapture · 25%', f.recapture, 'out', ['basis', 'yearsOwned'], true),
						line(
							`Capital gains · ${Math.round(f.rate * 100)}%`,
							f.capitalGains,
							'out',
							['basis', 'taxRate'],
							f.rateEstimated
						)
					]
				}
			],
			totalNote: 'in your pocket after taxes',
			ratios: [
				{ label: 'Kept working with a 1031', value: f.equity, format: 'money', up: true },
				{
					label: 'Return on equity if you keep it',
					value: f.returnOnEquity,
					format: 'percent',
					up: false
				}
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		return `Selling would leave you about ${money(f.afterTax)} after the loan, selling costs and ${money(f.taxes)} in taxes. With a 1031 exchange into another rental, the taxes wait and all ${money(f.equity)} keeps working. Keeping it, your ${money(f.equity)} of equity earns ${pct(f.returnOnEquity)} a year in cash flow; if a new property would earn more, that’s the case for a 1031. Not tax advice; talk to your CPA and a qualified intermediary before you list it.`;
	}
};

export const REHAB_LABOR_SHARE = {
	rooms: 0.55,
	kitchen: 0.35,
	bath: 0.45,
	roof: 0.6,
	hvac: 0.4,
	interiorPaint: 0.8,
	fence: 0.6,
	patio: 0.6,
	lawn: 0.5,
	rock: 0.5,
	exteriorPaint: 0.8
};

export const REHAB_LEVELS = {
	cosmetic: { label: 'Cosmetic', perSqft: 4, kitchen: 12000, bath: 6000 },
	moderate: { label: 'Moderate', perSqft: 16, kitchen: 25000, bath: 12000 },
	full: { label: 'Full gut', perSqft: 40, kitchen: 45000, bath: 22000 }
};

const MIXED = 'mixed';
const ROOM_LEVELS = {
	interior: 'interiorLevel',
	kitchen: 'kitchenLevel',
	baths: 'bathLevel',
	bedrooms: 'bedroomLevel',
	living: 'livingLevel',
	basement: 'basementLevel'
};
const levelStep = (key, label, question) =>
	choice(
		key,
		label,
		'Cosmetic refreshes what’s there. Moderate puts in new. Full gut goes down to the studs.',
		question,
		Object.entries(REHAB_LEVELS).map(([value, l]) => ({ value, label: l.label })),
		'moderate'
	);

export const REHAB_FLOORS = {
	vinyl: { label: 'Vinyl plank', installed: 5, share: 0.5 },
	thickVinyl: { label: 'Thick vinyl plank', installed: 6, share: 0.45 },
	tile: { label: 'Tile', installed: 12, share: 0.7 },
	carpet: { label: 'Carpet', installed: 4, share: 0.5 }
};

export const REHAB_INSTALLED = {
	interiorPaint: 3,
	fence: 35,
	patio: 20,
	lawn: 1.5,
	rock: 3,
	exteriorPaint: 3
};

const REHAB_SIZES = { bedroomSize: 150, livingSize: 300 };
const REHAB_GUESS = { sqft: 1600, basementSqft: 800 };

export const SPACE_TYPES = {
	basement: {
		label: 'Basement',
		size: 800,
		walls: 'bare',
		extra: 2,
		extraLabel: 'Moisture barrier and sump check',
		egress: 5500
	},
	attic: {
		label: 'Attic',
		size: 400,
		walls: 'framed',
		extra: 12,
		extraLabel: 'Stronger floor joists and subfloor',
		egress: 1800
	},
	garage: {
		label: 'Garage',
		size: 400,
		walls: 'framed',
		extra: 10,
		extraLabel: 'Raised, insulated floor over the slab',
		doorWall: 4500
	},
	sunroom: { label: 'Sunroom', size: 200, walls: 'framed', extra: 0 },
	porch: {
		label: 'Screened porch',
		size: 200,
		walls: 'open',
		extra: 10,
		extraLabel: 'Insulated floor over the porch deck or slab'
	}
};
const SPACE_WALLS = {
	framed: { label: 'Framed walls, just needs finishing' },
	bare: { label: 'Bare concrete or block' },
	open: { label: 'Open sides or screens' }
};
const SPACE_HEAT = {
	minisplit: {
		label: 'A mini-split heat pump',
		line: 'Mini-split heat pump',
		say: 'a mini-split',
		installed: 4500,
		share: 0.5
	},
	extend: {
		label: 'Extend the house’s ducts',
		line: 'Ducts run from the house’s system',
		say: 'ducts run from the house’s system',
		installed: 2000,
		share: 0.7
	},
	none: { label: 'No heating or cooling', installed: 0, share: 0 }
};
const SPACE_BATH = {
	none: { label: 'No bathroom' },
	half: { label: 'A half bath (toilet and sink)', say: 'a half bath', installed: 5000 },
	full: { label: 'A full bathroom', say: 'a full bathroom', installed: 12000 }
};
const SPACE_COST = {
	finish: { installed: 28, share: 0.6 },
	extra: { share: 0.5 },
	doorWall: { share: 0.55 },
	newWall: { installed: 150, share: 0.55 },
	bareWall: { installed: 5, share: 0.55 },
	window: { installed: 1200, share: 0.5 },
	egress: { share: 0.6 },
	plumbingRun: { installed: 3000, share: 0.7 },
	ejector: { installed: 2500, share: 0.5 },
	permit: 1500
};
const spaceWallFeet = (sqft) => 3 * Math.sqrt(sqft);

export const REHAB_SECTIONS = [
	{ id: 'interior', label: 'Whole interior', asks: ['sqft', 'level'] },
	{ id: 'kitchen', label: 'Kitchen', asks: ['level', 'kitchens'] },
	{ id: 'baths', label: 'Bathrooms', asks: ['level', 'baths'] },
	{ id: 'bedrooms', label: 'Bedrooms', asks: ['level', 'bedrooms', 'bedroomSize'] },
	{ id: 'living', label: 'Living areas', asks: ['level', 'livingSize'] },
	{ id: 'basement', label: 'Basement', asks: ['level', 'basementSqft'] },
	{ id: 'flooring', label: 'Flooring', asks: ['floorType', 'floorSqft'] },
	{ id: 'paint', label: 'Interior paint', asks: ['paintSqft'] },
	{ id: 'roof', label: 'Roof', asks: ['sqft'] },
	{ id: 'hvac', label: 'Heating and cooling', asks: ['sqft'] },
	{ id: 'windows', label: 'Windows', asks: ['windows'] },
	{ id: 'siding', label: 'Siding', asks: ['sqft'] },
	{ id: 'waterHeater', label: 'Water heater', asks: [] },
	{ id: 'panel', label: 'Electrical panel', asks: [] },
	{ id: 'sewer', label: 'Sewer line', asks: ['sewerFeet'] },
	{ id: 'foundation', label: 'Foundation', asks: ['foundationCost'] },
	{ id: 'exterior', label: 'Exterior paint', asks: ['sqft'] },
	{ id: 'backyard', label: 'Backyard', asks: ['fence', 'patio', 'lawn', 'rock'] },
	{
		id: 'space',
		label: 'Added space',
		add: 'Add a space',
		addNote: 'Turning a basement, attic, garage, sunroom or porch into living space?',
		asks: [
			'spaceType',
			'spaceSqft',
			'spaceWalls',
			'spaceWindows',
			'spaceSleep',
			'spaceHeat',
			'spaceBath'
		]
	}
];
const REHAB_ALWAYS = new Set([
	'zip',
	'sqft',
	'beds',
	'homeBaths',
	'labor',
	'overhead',
	'contingency'
]);
const REHAB_DEFAULT = ['interior', 'kitchen', 'baths', 'flooring', 'paint'];
const REHAB_OVERLAP = {
	interior: ['bedrooms', 'living'],
	bedrooms: ['interior'],
	living: ['interior'],
	siding: ['exterior'],
	exterior: ['siding']
};

export function rehabSections(values) {
	if (values?.sections == null) return REHAB_DEFAULT;
	return String(values.sections)
		.split(',')
		.filter((id) => REHAB_SECTIONS.some((s) => s.id === id));
}

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
const sqftText = (n) => Math.round(n).toLocaleString('en-US');
const aSqft = (n) => {
	const t = sqftText(n);
	return `${/^(8|11|18)(,|$)/.test(t) || t.startsWith('8') ? 'an' : 'a'} ${t}`;
};
const listText = (parts) =>
	parts.length < 3 ? parts.join(' and ') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1)}`;

const rehabCalculator = {
	id: 'rehab',
	name: 'Rehab estimator',
	note: 'A repair budget',
	icon: 'receipt',
	title: 'Your rehab',
	sources: REHAB_SOURCES,
	picker: {
		key: 'sections',
		title: 'What’s in the rehab?',
		note: 'Pick every part of the house you’re redoing and we’ll only ask about those.',
		types: REHAB_SECTIONS,
		selected: rehabSections,
		labelFor(type, values) {
			const space = type.id === 'space' && SPACE_TYPES[values?.spaceType];
			return space ? `${space.label} conversion` : type.label;
		},
		toggle(now, id) {
			if (now.includes(id)) return now.filter((s) => s !== id);
			const off = REHAB_OVERLAP[id] ?? [];
			return [...now.filter((s) => !off.includes(s)), id];
		}
	},
	stepsFor(values) {
		const picked = rehabSections(values);
		const asks = new Set(
			REHAB_SECTIONS.filter((s) => picked.includes(s.id)).flatMap((s) => s.asks)
		);
		if (!SPACE_TYPES[values?.spaceType]?.egress) asks.delete('spaceSleep');
		if (values?.level === MIXED)
			for (const [id, key] of Object.entries(ROOM_LEVELS)) if (picked.includes(id)) asks.add(key);
		return this.steps.filter((s) => REHAB_ALWAYS.has(s.key) || asks.has(s.key));
	},
	steps: [
		zipLaborStep,
		{ ...sqftStep, canSkip: true, skipLabel: 'Skip, use 1,600 sq ft' },
		{ ...bedsStep, canSkip: true, skipLabel: 'Skip this one' },
		{ ...homeBathsStep, canSkip: true, skipLabel: 'Skip this one' },
		choice(
			'level',
			'How deep',
			'Cosmetic: refresh what’s there. Moderate: new cabinets, counters, tile, trim and doors, with drywall patching. Full gut: down to the studs, with new drywall, wiring and plumbing.',
			'How much work do the rooms need?',
			[
				{ value: 'cosmetic', label: 'Cosmetic' },
				{ value: 'moderate', label: 'Moderate' },
				{ value: 'full', label: 'Full gut' },
				{ value: MIXED, label: 'Different by room' }
			],
			'moderate'
		),
		levelStep('interiorLevel', 'Interior depth', 'How much work does the whole interior need?'),
		levelStep('kitchenLevel', 'Kitchen depth', 'How much work does the kitchen need?'),
		levelStep('bathLevel', 'Bathroom depth', 'How much work do the bathrooms need?'),
		levelStep('bedroomLevel', 'Bedroom depth', 'How much work do the bedrooms need?'),
		levelStep('livingLevel', 'Living area depth', 'How much work do the living areas need?'),
		levelStep('basementLevel', 'Basement depth', 'How much work does the basement need?'),
		step(
			'kitchens',
			'Kitchens',
			'Usually one. Leave blank and we use 1.',
			'How many kitchens are you redoing?',
			'',
			'',
			'1',
			true
		),
		step(
			'baths',
			'Bathrooms',
			'Count each bathroom you’ll redo. Leave blank and we redo every one in the house, or 1 if you skipped that.',
			'How many bathrooms are you redoing?',
			'',
			'',
			'2',
			true
		),
		step(
			'bedrooms',
			'Bedrooms',
			'Count each bedroom you’ll redo. Leave blank and we redo every one in the house, or 1 if you skipped that. Floors and paint are their own sections.',
			'How many bedrooms are you redoing?',
			'',
			'',
			'3',
			true
		),
		step(
			'bedroomSize',
			'Bedroom size',
			'A typical bedroom is 120 to 180 square feet. Leave blank and we use 150.',
			'About how big is each bedroom?',
			'',
			'sq ft',
			'150',
			true
		),
		step(
			'livingSize',
			'Living areas',
			'Living, family and dining rooms, plus halls. Leave blank and we use 300. Floors and paint are their own sections.',
			'How big are the living areas you’re redoing?',
			'',
			'sq ft',
			'300',
			true
		),
		step(
			'basementSqft',
			'Basement size',
			'The floor area you’ll finish or redo. Floors and paint are their own sections. Leave blank and we use 800.',
			'How big is the basement?',
			'',
			'sq ft',
			'800',
			true
		),
		choice(
			'floorType',
			'Flooring',
			'Vinyl plank is the usual rental pick. Thick vinyl plank lasts longer. Tile suits kitchens and baths.',
			'What kind of flooring?',
			Object.entries(REHAB_FLOORS).map(([value, f]) => ({ value, label: f.label })),
			'vinyl'
		),
		{
			...step(
				'floorSqft',
				'Flooring area',
				'Leave blank and we use the house size, or the rooms you picked.',
				'How many square feet of new flooring?',
				'',
				'sq ft',
				'1,600',
				true
			),
			guess: (values) => rehabCalculator.figures({ ...values, floorSqft: '' }).floor.sqft
		},
		{
			...step(
				'paintSqft',
				'Paint area',
				'The floor area of the rooms you’re painting; we work out walls and ceilings from it. Leave blank and we use the house size, or the rooms you picked.',
				'How many square feet are you painting?',
				'',
				'sq ft',
				'1,600',
				true
			),
			guess: (values) => rehabCalculator.figures({ ...values, paintSqft: '' }).paint.sqft
		},
		{
			...step(
				'windows',
				'Windows',
				'Standard vinyl windows, about $800 each installed. Leave blank and we use one for every 160 square feet of house.',
				'How many windows are you replacing?',
				'',
				'',
				'10',
				true
			),
			guess: (values) => windowsFor(num(values.sqft) || REHAB_GUESS.sqft)
		},
		step(
			'sewerFeet',
			'Sewer line',
			'From the house to the street or septic tank. Get it scoped with a camera before you buy. Leave blank and we use 50 feet at $90 a foot.',
			'How many feet of sewer line?',
			'',
			'ft',
			String(SEWER_FEET),
			true
		),
		step(
			'foundationCost',
			'Foundation repair',
			'The national average is $5,200, and most run $2,200 to $8,200. Have a structural engineer look before you trust any number.',
			'What will the foundation repair cost?',
			'$',
			'',
			'5,200',
			true
		),
		step(
			'fence',
			'Fence',
			'A 6 ft wood privacy fence, measured along the ground. Leave blank for no fence.',
			'How many feet of new fence?',
			'',
			'ft',
			'150',
			true
		),
		step(
			'patio',
			'Patio',
			'Concrete pavers on a gravel base. Leave blank for no patio.',
			'How big a patio?',
			'',
			'sq ft',
			'200',
			true
		),
		step(
			'lawn',
			'Grass',
			'New sod with the ground prepped. Leave blank for no new grass.',
			'How much new grass?',
			'',
			'sq ft',
			'1,000',
			true
		),
		step(
			'rock',
			'Desert landscaping',
			'Landscape rock 2 in. deep over weed barrier fabric, common in dry climates. Leave blank for none.',
			'How much desert landscaping?',
			'',
			'sq ft',
			'1,000',
			true
		),
		choice(
			'spaceType',
			'Space',
			'A space that isn’t living space yet. If the basement is already finished and just needs updating, use Basement above instead.',
			'What space are you turning into living space?',
			Object.entries(SPACE_TYPES).map(([value, s]) => ({ value, label: s.label }))
		),
		step(
			'spaceSqft',
			'Space size',
			'The floor area you’re finishing. Leave blank and we use a typical size: 800 sq ft for a basement, 400 for an attic or garage, 200 for a sunroom or porch.',
			'How big is the space?',
			'',
			'sq ft',
			'400',
			true
		),
		choice(
			'spaceWalls',
			'Walls now',
			'Framed walls just need insulation and drywall. Bare concrete or block gets foam board and furring strips first. Open sides or screens need new outside walls built.',
			'What are the walls like now?',
			Object.entries(SPACE_WALLS).map(([value, w]) => ({ value, label: w.label }))
		),
		step(
			'spaceWindows',
			'New windows',
			'Windows cut into the walls, about $1,200 each installed. Leave blank and we use one every 8 feet of new outside wall, or none if the walls are already there.',
			'How many new windows?',
			'',
			'',
			'2',
			true
		),
		choice(
			'spaceSleep',
			'Bedroom',
			'A bedroom needs a window big enough to climb out of in a fire, called an egress window. In a basement that means cutting the foundation and digging a window well.',
			'Will anyone sleep in it?',
			[
				{ value: 'no', label: 'No' },
				{ value: 'yes', label: 'Yes, it’s a bedroom' }
			],
			'no'
		),
		choice(
			'spaceHeat',
			'Heating and cooling',
			'A mini-split heats and cools one space on its own. Extending ducts works when the house’s system has room to spare.',
			'How will you heat and cool it?',
			Object.entries(SPACE_HEAT).map(([value, h]) => ({ value, label: h.label })),
			'minisplit'
		),
		choice(
			'spaceBath',
			'Bathroom',
			'A new bathroom needs new water and drain lines run to it. In a basement, a pump lifts the waste up to the sewer.',
			'Are you adding a bathroom?',
			Object.entries(SPACE_BATH).map(([value, b]) => ({ value, label: b.label })),
			'none'
		),
		laborStep,
		step(
			'overhead',
			'Contractor overhead and profit',
			'What a contractor adds on top of materials and labor to run the business and make a living. Remodelers averaged 43%. Running the crews yourself? Put 0.',
			'How much does the contractor add for overhead and profit?',
			'',
			'%',
			String(OVERHEAD_PCT),
			true
		),
		step(
			'contingency',
			'Contingency',
			'Surprises always show up. Leave blank and we add 10%.',
			'What cushion do you want for surprises?',
			'',
			'%',
			'10',
			true
		)
	],
	fields: [
		{ label: 'The house', keys: ['zip', 'sqft', 'beds', 'homeBaths'] },
		{
			label: 'Rooms',
			note: 'One time',
			keys: [
				'level',
				...Object.values(ROOM_LEVELS),
				'kitchens',
				'baths',
				'bedrooms',
				'bedroomSize',
				'livingSize',
				'basementSqft'
			]
		},
		{ label: 'Floors and paint', keys: ['floorType', 'floorSqft', 'paintSqft'] },
		{ label: 'Big repairs', keys: ['windows', 'sewerFeet', 'foundationCost'] },
		{ label: 'Outside', keys: ['fence', 'patio', 'lawn', 'rock'] },
		{
			label: 'The new space',
			keys: [
				'spaceType',
				'spaceSqft',
				'spaceWalls',
				'spaceWindows',
				'spaceSleep',
				'spaceHeat',
				'spaceBath'
			]
		},
		{ label: 'Your area', keys: ['labor', 'overhead', 'contingency'] }
	],
	figures(values) {
		const mixed = values.level === MIXED;
		const known = (value) => (REHAB_LEVELS[value] ? value : 'moderate');
		const key = known(values.level);
		const levelFor = (id) => (mixed ? known(values[ROOM_LEVELS[id]]) : key);
		const level = mixed ? { label: 'Different by room' } : REHAB_LEVELS[key];
		const picked = rehabSections(values);
		const on = (id) => picked.includes(id);
		const sections = REHAB_SECTIONS.filter((s) => on(s.id));
		const asked = new Set(sections.flatMap((s) => s.asks));
		const amount = (k) => (asked.has(k) ? num(values[k]) : 0);
		const count = (k) => (asked.has(k) ? num(values[k], 1) : 0);
		const size = (k) => (asked.has(k) ? num(values[k], REHAB_SIZES[k]) : 0);

		const guess = (k) => asked.has(k) && blank(values[k]);
		const houseSqft = num(values.sqft) || REHAB_GUESS.sqft;
		const sqft = asked.has('sqft') ? houseSqft : 0;
		const kitchenCount = count('kitchens');
		const whole = (k, house) =>
			asked.has(k) ? num(values[k], Math.round(num(values[house], 1)) || 1) : 0;
		const bathCount = whole('baths', 'homeBaths');
		const bedroomCount = whole('bedrooms', 'beds');
		const bedroomSize = size('bedroomSize');
		const livingSize = size('livingSize');
		const basementEstimated = guess('basementSqft');
		const basementSqft = basementEstimated ? REHAB_GUESS.basementSqft : amount('basementSqft');
		const sizeEstimated =
			(asked.has('bedroomSize') && blank(values.bedroomSize)) ||
			(asked.has('livingSize') && blank(values.livingSize));

		const spaceOn = on('space');
		const spaceKey = SPACE_TYPES[values.spaceType] ? values.spaceType : 'basement';
		const space = SPACE_TYPES[spaceKey];
		const spaceEstimated = spaceOn && blank(values.spaceSqft);
		const spaceSqft = !spaceOn ? 0 : spaceEstimated ? space.size : num(values.spaceSqft);
		const wallsKey = SPACE_WALLS[values.spaceWalls] ? values.spaceWalls : space.walls;
		const newWallFt = spaceOn && wallsKey === 'open' ? spaceWallFeet(spaceSqft) : 0;
		const windowsEstimated = spaceOn && blank(values.spaceWindows);
		const spaceWindows = !spaceOn
			? 0
			: windowsEstimated
				? Math.round(newWallFt / 8)
				: num(values.spaceWindows);
		const sleeps = spaceOn && !!space.egress && values.spaceSleep === 'yes';
		const heatKey = SPACE_HEAT[values.spaceHeat] ? values.spaceHeat : 'minisplit';
		const bathKey = SPACE_BATH[values.spaceBath] ? values.spaceBath : 'none';
		const spaceBath = spaceOn ? SPACE_BATH[bathKey] : SPACE_BATH.none;

		const roomsSqft = on('interior')
			? sqft
			: bedroomCount * bedroomSize + livingSize + basementSqft;
		const areaFor = (k) => {
			if (!asked.has(k)) return { sqft: 0, estimated: false };
			if (!blank(values[k])) return { sqft: num(values[k]), estimated: false };
			const base = on('interior') ? sqft : roomsSqft || (spaceOn ? sqft : houseSqft);
			return { sqft: base + spaceSqft, estimated: true };
		};
		const floor = areaFor('floorSqft');
		const paint = areaFor('paintSqft');
		const floorKey = REHAB_FLOORS[values.floorType] ? values.floorType : 'vinyl';
		const floorType = REHAB_FLOORS[floorKey];

		const windowsBlank = guess('windows');
		const windowCount = !on('windows')
			? 0
			: windowsBlank
				? windowsFor(houseSqft)
				: num(values.windows);
		const houseCounts =
			asked.has('sqft') ||
			windowsBlank ||
			(!roomsSqft && !spaceOn && (floor.estimated || paint.estimated));
		const sqftEstimated = houseCounts && blank(values.sqft);
		const sewerFeet = !on('sewer')
			? 0
			: blank(values.sewerFeet)
				? SEWER_FEET
				: num(values.sewerFeet);
		const foundationQuoted = !blank(values.foundationCost);
		const foundationCost = !on('foundation')
			? 0
			: foundationQuoted
				? num(values.foundationCost)
				: BIG_PARTS.foundation.each;
		const cooling = hvacSize(houseSqft);

		const laborEstimated = blank(values.labor);
		const labor = laborEstimated ? 100 : num(values.labor) || 100;
		const pay = (cost, share) => (cost * share * labor) / 100;
		const installed = (k, qty, mats) => ({
			materials: mats,
			labor: pay(qty * REHAB_INSTALLED[k], REHAB_LABOR_SHARE[k])
		});
		const rooms = (id, label, area, needs) => ({
			id,
			label,
			needs,
			materials: area * materials.rooms(levelFor(id)),
			labor: pay(area * REHAB_LEVELS[levelFor(id)].perSqft, REHAB_LABOR_SHARE.rooms)
		});
		const yard = (k) => amount(k);
		const rough = (id, label, needs, cost, share) => ({
			id,
			label,
			needs,
			rough: true,
			materials: cost * (1 - share),
			labor: pay(cost, share)
		});
		const spaceNeeds = ['spaceType', 'spaceSqft'];
		const spaceJobs = [
			{
				id: 'spaceFinish',
				label: `${space.label} · walls, ceiling, wiring and lights`,
				needs: spaceNeeds,
				materials: materials.spaceFinish(spaceSqft),
				labor: pay(spaceSqft * SPACE_COST.finish.installed, SPACE_COST.finish.share)
			},
			rough(
				'spaceExtra',
				space.extraLabel ?? `${space.label} prep`,
				spaceNeeds,
				spaceSqft * space.extra,
				SPACE_COST.extra.share
			),
			rough(
				'spaceDoor',
				'Wall in the garage door',
				['spaceType'],
				spaceOn && space.doorWall ? space.doorWall : 0,
				SPACE_COST.doorWall.share
			),
			rough(
				'spaceWalls',
				'New outside walls',
				['spaceWalls', 'spaceSqft'],
				newWallFt * SPACE_COST.newWall.installed,
				SPACE_COST.newWall.share
			),
			rough(
				'spaceBare',
				'Foam board and furring on bare walls',
				['spaceWalls', 'spaceSqft'],
				spaceOn && wallsKey === 'bare' ? spaceSqft * SPACE_COST.bareWall.installed : 0,
				SPACE_COST.bareWall.share
			),
			rough(
				'spaceWindows',
				spaceWindows === 1 ? 'New window' : 'New windows',
				['spaceWindows'],
				spaceWindows * SPACE_COST.window.installed,
				SPACE_COST.window.share
			),
			rough(
				'spaceEgress',
				'Egress window for a bedroom',
				['spaceSleep'],
				sleeps ? space.egress : 0,
				SPACE_COST.egress.share
			),
			rough(
				'spaceHeat',
				SPACE_HEAT[heatKey].line ?? 'Heating and cooling',
				['spaceHeat'],
				spaceOn ? SPACE_HEAT[heatKey].installed : 0,
				SPACE_HEAT[heatKey].share
			),
			{
				id: 'spaceBath',
				label: bathKey === 'half' ? 'Half bath' : 'New bathroom',
				needs: ['spaceBath'],
				materials:
					bathKey === 'full'
						? materials.bath('moderate')
						: bathKey === 'half'
							? materials.halfBath()
							: 0,
				labor: pay(spaceBath.installed ?? 0, REHAB_LABOR_SHARE.bath)
			},
			rough(
				'spacePipes',
				'New water and drain lines',
				['spaceBath'],
				spaceBath.installed ? SPACE_COST.plumbingRun.installed : 0,
				SPACE_COST.plumbingRun.share
			),
			rough(
				'spacePump',
				'Pump to lift the bath to the sewer',
				['spaceBath', 'spaceType'],
				spaceBath.installed && spaceKey === 'basement' ? SPACE_COST.ejector.installed : 0,
				SPACE_COST.ejector.share
			)
		];
		const priced = [
			rooms('interior', 'Walls, trim, doors and lights', on('interior') ? sqft : 0, [
				'sqft',
				'level'
			]),
			{
				id: 'kitchen',
				label: 'Kitchens',
				needs: ['kitchens', 'level'],
				materials: kitchenCount * materials.kitchen(levelFor('kitchen')),
				labor: pay(
					kitchenCount * REHAB_LEVELS[levelFor('kitchen')].kitchen,
					REHAB_LABOR_SHARE.kitchen
				)
			},
			{
				id: 'baths',
				label: 'Bathrooms',
				needs: ['baths', 'level'],
				materials: bathCount * materials.bath(levelFor('baths')),
				labor: pay(bathCount * REHAB_LEVELS[levelFor('baths')].bath, REHAB_LABOR_SHARE.bath)
			},
			rooms('bedrooms', bedroomCount > 1 ? 'Bedrooms' : 'Bedroom', bedroomCount * bedroomSize, [
				'bedrooms',
				'bedroomSize',
				'level'
			]),
			rooms('living', 'Living areas', livingSize, ['livingSize', 'level']),
			rooms('basement', 'Basement', basementSqft, ['basementSqft', 'level']),
			{
				id: 'flooring',
				label: `Flooring · ${floorType.label.toLowerCase()}`,
				needs: ['floorType', 'floorSqft'],
				materials: materials.flooring(floorKey, floor.sqft),
				labor: pay(floor.sqft * floorType.installed, floorType.share)
			},
			{
				id: 'paint',
				label: 'Interior paint',
				needs: ['paintSqft'],
				...installed('interiorPaint', paint.sqft, materials.interiorPaint(paint.sqft))
			},
			{
				id: 'roof',
				label: 'Roof',
				needs: ['sqft'],
				materials: on('roof') ? materials.roof(sqft) : 0,
				labor: on('roof') ? pay(Math.max(9000, sqft * 7), REHAB_LABOR_SHARE.roof) : 0
			},
			{
				id: 'hvac',
				label: `Heating and cooling · ${cooling.systems > 1 ? `${cooling.systems} systems, ` : ''}${cooling.tons} tons`,
				needs: ['sqft'],
				materials: on('hvac') ? materials.hvac(cooling.tons) : 0,
				labor: on('hvac') ? pay(9000 * cooling.systems, REHAB_LABOR_SHARE.hvac) : 0
			},
			rough(
				'windows',
				`Windows · ${windowCount}`,
				['windows'],
				windowCount * BIG_PARTS.windows.each,
				BIG_PARTS.windows.share
			),
			rough(
				'siding',
				'Siding · vinyl',
				['sqft'],
				on('siding') ? sqft * WALL_PER_FLOOR_SQFT * BIG_PARTS.siding.perWallSqft : 0,
				BIG_PARTS.siding.share
			),
			rough(
				'waterHeater',
				'Water heater',
				[],
				on('waterHeater') ? BIG_PARTS.waterHeater.each : 0,
				BIG_PARTS.waterHeater.share
			),
			rough(
				'panel',
				'Electrical panel · 200 amp',
				[],
				on('panel') ? BIG_PARTS.panel.each : 0,
				BIG_PARTS.panel.share
			),
			rough(
				'sewer',
				'Sewer line',
				['sewerFeet'],
				sewerFeet * BIG_PARTS.sewer.perFoot,
				BIG_PARTS.sewer.share
			),
			{
				...rough(
					'foundation',
					'Foundation repair',
					['foundationCost'],
					foundationCost,
					BIG_PARTS.foundation.share
				),
				...(foundationQuoted
					? { fixed: true, labor: foundationCost * BIG_PARTS.foundation.share }
					: {})
			},
			{
				id: 'exterior',
				label: 'Exterior paint',
				needs: ['sqft'],
				...installed(
					'exteriorPaint',
					on('exterior') ? sqft : 0,
					materials.exteriorPaint(on('exterior') ? sqft : 0)
				)
			},
			{
				id: 'fence',
				label: 'Fence',
				needs: ['fence'],
				...installed('fence', yard('fence'), materials.fence(yard('fence')))
			},
			{
				id: 'patio',
				label: 'Patio',
				needs: ['patio'],
				...installed('patio', yard('patio'), materials.patio(yard('patio')))
			},
			{
				id: 'lawn',
				label: 'Grass',
				needs: ['lawn'],
				...installed('lawn', yard('lawn'), materials.lawn(yard('lawn')))
			},
			{
				id: 'rock',
				label: 'Desert landscaping',
				needs: ['rock'],
				...installed('rock', yard('rock'), materials.rock(yard('rock')))
			},
			...spaceJobs
		].map((j) => ({ ...j, total: j.materials + j.labor }));
		const changes = readChanges(values.changes);
		const jobs = priced.map((j) => applyChange(j, changes[j.id]));
		const gone = (id) => {
			const mine = priced.filter((j) => j.total && inSection(id, j.id));
			return mine.length > 0 && mine.every((j) => changes[j.id] === 'off');
		};
		const materialsTotal = jobs.reduce((sum, j) => sum + j.materials, 0);
		const laborTotal = jobs.reduce((sum, j) => sum + j.labor, 0);
		const usesLevel = asked.has('level');
		const gutted = Object.keys(ROOM_LEVELS).some(
			(id) => on(id) && !gone(id) && levelFor(id) === 'full'
		);
		const extrasPriced = gutted
			? allowances('full').map((x, i) => ({ ...x, id: ['permits', 'dumpsters'][i] }))
			: [];
		const permits = permitTotal(
			picked.filter(
				(id) => !gone(id) && !(NO_PERMIT_WHEN_COSMETIC.includes(id) && levelFor(id) === 'cosmetic')
			)
		);
		if (!gutted && permits)
			extrasPriced.push({ id: 'permits', label: 'Permits', amount: permits, needs: [] });
		if (spaceOn && !gone('space') && !gutted) {
			extrasPriced.push({
				id: 'spacePermit',
				label: 'Permit for the new space',
				say: 'a permit for the new space',
				amount: SPACE_COST.permit,
				needs: ['spaceType']
			});
		}
		const extras = extrasPriced
			.filter((x) => changes[x.id] !== 'off')
			.map((x) =>
				typeof changes[x.id] === 'number' ? { ...x, amount: changes[x.id], yours: true } : x
			);
		const extrasTotal = extras.reduce((sum, x) => sum + x.amount, 0);
		const overheadEstimated = blank(values.overhead);
		const overheadPct = overheadEstimated ? OVERHEAD_PCT : num(values.overhead);
		const overhead =
			jobs.reduce((sum, j) => sum + (j.rough ? 0 : j.total), 0) * (overheadPct / 100);
		const subtotal = materialsTotal + laborTotal + overhead + extrasTotal;
		const contingencyEstimated = blank(values.contingency);
		const contingencyPct = contingencyEstimated ? 10 : num(values.contingency);
		const contingency = subtotal * (contingencyPct / 100);
		const cushion = 1 + contingencyPct / 100;
		const parts = [
			...priced
				.filter((j) => j.total)
				.map((j) => ({ ...j, estimate: j.total * (j.rough ? 1 : 1 + overheadPct / 100) })),
			...extrasPriced.map((x) => ({ ...x, estimate: x.amount }))
		].map(({ id, label, estimate }) => ({ id, label, estimate, change: changes[id] ?? '' }));
		return {
			level,
			mixed,
			levelFor,
			windowCount,
			sewerFeet,
			cooling,
			overhead,
			overheadPct,
			overheadEstimated,
			usesLevel,
			sections: sections.filter((s) => !gone(s.id)),
			parts,
			on,
			sqft,
			kitchenCount,
			bathCount,
			bedroomCount,
			bedroomSize,
			livingSize,
			basementSqft,
			floor,
			floorType,
			paint,
			fenceFt: gone('fence') ? 0 : yard('fence'),
			patioSqft: gone('patio') ? 0 : yard('patio'),
			lawnSqft: gone('lawn') ? 0 : yard('lawn'),
			rockSqft: gone('rock') ? 0 : yard('rock'),
			sizeEstimated,
			sqftEstimated,
			basementEstimated,
			space: spaceOn ? space : null,
			spaceSqft,
			spaceEstimated,
			wallsKey,
			spaceWindows,
			windowsEstimated,
			sleeps,
			heat: SPACE_HEAT[heatKey],
			spaceBath,
			labor,
			laborEstimated,
			jobs,
			jobOf: (id) => jobs.find((j) => j.id === id),
			kitchens: jobs[1].total,
			baths: jobs[2].total,
			bedrooms: jobs[3].total,
			materialsTotal,
			laborTotal,
			extras,
			extrasTotal,
			extrasLabel:
				extras.length === 1 ? extras[0].label : gutted ? 'Permits and dumpsters' : 'Permits',
			subtotal,
			contingencyPct,
			contingencyEstimated,
			contingency,
			cushion,
			perSqftBase: on('interior') && !gone('interior') ? sqft : 0,
			total: subtotal + contingency
		};
	},
	run(values) {
		const f = this.figures(values);
		const names = f.sections.map((s) =>
			s.id === 'space' ? `${f.space.label.toLowerCase()} conversion` : s.label.toLowerCase()
		);
		const what =
			names.length > 3 ? plural(names.length, 'part') + ' of the house' : listText(names);
		const parts = [
			f.usesLevel && f.level.label,
			what || 'nothing picked yet',
			f.sqftEstimated && `assumed a ${sqftText(f.sqft)} sq ft house`,
			f.basementEstimated && `assumed an ${sqftText(f.basementSqft)} sq ft basement`,
			f.spaceEstimated && `assumed ${aSqft(f.spaceSqft)} sq ft ${f.space.label.toLowerCase()}`,
			f.perSqftBase && `about ${money(f.total / f.perSqftBase)} a square foot`,
			f.laborEstimated
				? 'national average labor, so get local bids'
				: `labor at ${f.labor}% of national, so get local bids`
		].filter(Boolean);
		return {
			label: 'Rehab budget',
			value: f.total,
			format: 'money',
			per: '',
			up: false,
			note: parts.join(' · ').replace(/^./, (c) => c.toUpperCase()),
			rows: [
				{ label: 'Total', amount: f.total, lead: true },
				{ label: 'Materials', amount: f.materialsTotal },
				{ label: 'Labor', amount: f.laborTotal, estimated: true },
				{ label: 'Overhead and profit', amount: f.overhead, estimated: f.overheadEstimated },
				{ label: f.extrasLabel, amount: f.extrasTotal, estimated: true },
				{ label: 'Contingency', amount: f.contingency }
			].filter((r) => r.lead || r.amount)
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const done = f.jobs.filter((j) => j.total && !j.rough);
		const whole = f.jobs.filter((j) => j.total && j.rough && !j.yours);
		const yours = f.jobs.filter((j) => j.total && j.yours);
		const per = (label, job, n) =>
			n > 1 &&
			job.total > 0 && {
				label,
				value: (job.total * (job.rough ? 1 : 1 + f.overheadPct / 100) * f.cushion) / n,
				format: 'money',
				up: false
			};
		return {
			groups: [
				{
					label: `Materials · ${MATERIAL_PRICES_STORE}, ${MATERIAL_PRICES_DATE}`,
					lines: done.map((j) =>
						line(
							j.label,
							j.materials,
							'out',
							j.needs,
							(f.sqftEstimated && j.needs.includes('sqft')) ||
								(f.basementEstimated && j.needs.includes('basementSqft')) ||
								(f.spaceEstimated && j.needs.includes('spaceSqft'))
						)
					)
				},
				{
					label: f.laborEstimated
						? 'Labor · national average'
						: `Labor · ${f.labor}% of the national average`,
					lines: done.map((j) => line(j.label, j.labor, 'out', [...j.needs, 'labor'], true))
				},
				...(whole.length
					? [
							{
								label: 'Whole jobs · national prices, contractor included',
								lines: whole.map((j) => line(j.label, j.total, 'out', [...j.needs, 'labor'], true))
							}
						]
					: []),
				...(yours.length
					? [
							{
								label: 'Your prices',
								lines: yours.map((j) => line(j.label, j.total, 'out', j.needs))
							}
						]
					: []),
				...(f.overhead
					? [
							{
								label: 'Contractor',
								lines: [
									line(
										`Overhead and profit · ${f.overheadPct}%`,
										f.overhead,
										'out',
										['overhead'],
										f.overheadEstimated
									)
								]
							}
						]
					: []),
				...(f.extras.length
					? [
							{
								label: `${f.extrasLabel} · rough national estimate`,
								lines: f.extras.map((x) =>
									line(x.label, x.amount, 'out', x.needs ?? ['level'], !x.yours)
								)
							}
						]
					: []),
				{
					label: 'Cushion',
					lines: [
						line(
							`Contingency · ${f.contingencyPct}%`,
							f.contingency,
							'out',
							['contingency'],
							f.contingencyEstimated
						)
					]
				}
			],
			totalNote: 'before you get bids',
			ratios: [
				f.perSqftBase && {
					label: 'Per square foot',
					value: f.total / f.perSqftBase,
					format: 'money',
					up: false
				},
				per('Per kitchen', f.jobOf('kitchen'), f.kitchenCount),
				per('Per bathroom', f.jobOf('baths'), f.bathCount),
				per('Per bedroom', f.jobOf('bedrooms'), f.bedroomCount),
				{ label: 'Local labor', value: f.labor, format: 'percent', up: f.labor < 100 }
			].filter(Boolean)
		};
	},
	plain(values) {
		const f = this.figures(values);
		const yard = [
			f.fenceFt && `${sqftText(f.fenceFt)} feet of fence`,
			f.patioSqft && `${aSqft(f.patioSqft)} sq ft patio`,
			f.lawnSqft && `${sqftText(f.lawnSqft)} sq ft of new grass`,
			f.rockSqft && `${sqftText(f.rockSqft)} sq ft of desert landscaping`
		].filter(Boolean);
		const describe = {
			interior: () => `walls, trim, doors and lights through ${sqftText(f.sqft)} square feet`,
			kitchen: () => plural(f.kitchenCount, 'kitchen'),
			baths: () => plural(f.bathCount, 'bathroom'),
			bedrooms: () =>
				`${plural(f.bedroomCount, 'bedroom')} of about ${sqftText(f.bedroomSize)} square feet`,
			living: () => `${sqftText(f.livingSize)} square feet of living areas`,
			basement: () => `${aSqft(f.basementSqft)} square foot basement`,
			flooring: () =>
				`${sqftText(f.floor.sqft)} square feet of ${f.floorType.label.toLowerCase()} flooring`,
			paint: () => `interior paint for ${sqftText(f.paint.sqft)} square feet`,
			roof: () => 'a new roof',
			hvac: () =>
				`new heating and cooling (${f.cooling.systems > 1 ? `${f.cooling.systems} systems, ` : ''}${f.cooling.tons} tons)`,
			windows: () => plural(f.windowCount, 'new window'),
			siding: () => 'new siding',
			waterHeater: () => 'a new water heater',
			panel: () => 'a new electrical panel',
			sewer: () => `${sqftText(f.sewerFeet)} feet of sewer line`,
			foundation: () => 'foundation repair',
			exterior: () => 'exterior paint',
			backyard: () => (yard.length ? listText(yard) : 'backyard work'),
			space: () => {
				const adds = [
					f.wallsKey === 'open' && 'new outside walls',
					f.spaceWindows && plural(f.spaceWindows, 'new window'),
					f.sleeps && 'an egress window so it can be a bedroom',
					f.heat.installed && f.heat.say,
					f.spaceBath.installed && f.spaceBath.say
				].filter(Boolean);
				const turn = `${aSqft(f.spaceSqft)} sq ft ${f.space.label.toLowerCase()} conversion`;
				return adds.length ? `${turn} (with ${listText(adds)})` : turn;
			}
		};
		const depth = (id) =>
			f.mixed && ROOM_LEVELS[id] ? ` (${REHAB_LEVELS[f.levelFor(id)].label.toLowerCase()})` : '';
		const parts = f.sections.map((s) => `${describe[s.id]()}${depth(s.id)}`);
		const lead = parts.length
			? `${f.usesLevel && !f.mixed ? `A ${f.level.label.toLowerCase()} rehab` : 'A rehab'} covering ${listText(parts)}`
			: 'With nothing picked yet, the rehab';
		const guessed = f.sizeEstimated || f.floor.estimated || f.paint.estimated || f.spaceEstimated;
		const sized = guessed
			? ' We filled in sizes you left blank; change them if you know the real ones.'
			: '';
		const laborText = f.laborEstimated
			? 'That uses national average labor costs; add a ZIP code to use local contractor pay.'
			: `Contractor pay here runs ${f.labor}% of the national average, and we adjusted the labor part of each job for that.`;
		const materialsText = `Materials are ${money(f.jobs.reduce((sum, j) => sum + (j.rough ? 0 : j.materials), 0))} at ${MATERIAL_PRICES_STORE} prices from ${MATERIAL_PRICES_DATE}.`;
		const extrasText = f.extras.length
			? ` We used ${f.extras.map((x) => `${money(x.amount)} for ${x.say ?? x.label.toLowerCase()}`).join(' and ')}; your city’s building department can tell you the real permit fee.`
			: '';
		const overheadText = f.overhead
			? ` The contractor’s overhead and profit adds ${money(f.overhead)} at ${f.overheadPct}%.`
			: '';
		const spaceText = f.space
			? ' Outside its walls, ceiling, wiring and lights, the new space’s costs are rough national figures.'
			: '';
		return `${lead} would run about ${money(f.total)}, including a ${f.contingencyPct}% cushion for surprises.${sized} ${laborText} ${materialsText}${overheadText}${extrasText}${spaceText} Get at least two local bids before you make an offer. Use this number in the BRRRR or Flip calculator.`;
	}
};

export const planningCalculators = [
	smallMultifamilyCalculator,
	maxOfferCalculator,
	rentVsBuyCalculator,
	affordCalculator,
	refinanceCalculator,
	sellOrKeepCalculator,
	rehabCalculator
];
