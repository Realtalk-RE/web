import { formatValue } from '#lib/components/Calculator/calculators.js';
import STATES from './stateTax2026.js';

const num = (v, fallback = 0) => (v === '' || v == null ? fallback : Number(v) || fallback);
const money = (v) => formatValue(v, 'money');
const pct = (r) => `${Math.round(r * 1000) / 10}%`;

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

export const TAX_YEAR = 2026;

export const TAX = {
	brackets: {
		single: [
			[12400, 0.1],
			[50400, 0.12],
			[105700, 0.22],
			[201775, 0.24],
			[256225, 0.32],
			[640600, 0.35],
			[Infinity, 0.37]
		],
		mfj: [
			[24800, 0.1],
			[100800, 0.12],
			[211400, 0.22],
			[403550, 0.24],
			[512450, 0.32],
			[768700, 0.35],
			[Infinity, 0.37]
		],
		hoh: [
			[17700, 0.1],
			[67450, 0.12],
			[105700, 0.22],
			[201750, 0.24],
			[256200, 0.32],
			[640600, 0.35],
			[Infinity, 0.37]
		]
	},
	gains: {
		single: [
			[49450, 0],
			[545500, 0.15],
			[Infinity, 0.2]
		],
		mfj: [
			[98900, 0],
			[613700, 0.15],
			[Infinity, 0.2]
		],
		hoh: [
			[66200, 0],
			[579600, 0.15],
			[Infinity, 0.2]
		]
	},
	standard: { single: 16100, mfj: 32200, hoh: 24150 },
	qbiStart: { single: 201750, mfj: 403500, hoh: 201750 },
	qbiRange: { single: 75000, mfj: 150000, hoh: 75000 },
	surtaxStart: { single: 200000, mfj: 250000, hoh: 200000 },
	childPhaseOut: { single: 200000, mfj: 400000, hoh: 200000 },
	wageBase: 184500,
	child: 2200,
	childRefundable: 1700,
	passiveAllowance: 25000,
	saltCap: 40400,
	saltStart: 505000,
	saltFloor: 10000,
	charityFloor: 0.005,
	charityNoItemize: { single: 1000, mfj: 2000, hoh: 1000 }
};

const STATUS = [
	{ value: 'single', label: 'Single' },
	{ value: 'mfj', label: 'Married filing jointly' },
	{ value: 'hoh', label: 'Head of household' }
];

function slices(table, start, amount) {
	const out = [];
	let low = 0;
	for (const [top, rate] of table) {
		const from = Math.max(low, start);
		const to = Math.min(top, start + amount);
		if (to > from) out.push({ rate, from, to, amount: to - from, tax: (to - from) * rate });
		low = top;
	}
	return out;
}

const sum = (list, key) => list.reduce((s, x) => s + x[key], 0);

export const STATE_OPTIONS = [
	{ value: 'none', label: 'Skip state tax' },
	...Object.keys(STATES).map((name) => ({ value: name, label: name }))
];

function stateSlices(table, amount) {
	return table
		.map(([low, rate], i) => {
			const high = table[i + 1]?.[0] ?? Infinity;
			const top = Math.min(high, amount);
			return { rate, from: low, to: top, amount: top - low, tax: (top - low) * rate };
		})
		.filter((x) => x.amount > 0 && x.rate > 0);
}

export function stateFigures(name, status, agi, gains, kids) {
	const st = STATES[name];
	if (!st) return null;
	const joint = status === 'mfj' ? 1 : 0;
	const deduction = st.d[joint];
	const exemptions = st.e[joint] + kids * st.e[2];
	const base = st.gainsOnly
		? Math.max(0, gains - deduction)
		: Math.max(0, agi - deduction - exemptions);
	const parts = stateSlices(joint ? st.m : st.s, base);
	const credits = st.c[joint] + kids * st.c[2];
	const tax = Math.max(0, sum(parts, 'tax') - credits);
	return {
		name,
		none: !st.s.length,
		gainsOnly: !!st.gainsOnly,
		deduction,
		exemptions,
		base,
		parts,
		credits: Math.min(credits, sum(parts, 'tax')),
		tax
	};
}

export const INCOME_TYPES = [
	{ id: 'job', label: 'A job', note: 'W-2 pay' },
	{ id: 'business', label: 'Self-employment', note: '1099 or your own business' },
	{ id: 'rentals', label: 'Rentals', note: 'Rental properties' },
	{ id: 'investments', label: 'Investments', note: 'Stocks, interest, sales' },
	{ id: 'deductions', label: 'A home or charity', note: 'Mortgage, property tax, gifts' },
	{ id: 'kids', label: 'Kids', note: 'Under 17' }
];

const DEFAULT_TYPES = ['job'];

export function incomeTypes(values) {
	if (values?.has == null) return DEFAULT_TYPES;
	return String(values.has)
		.split(',')
		.filter((id) => INCOME_TYPES.some((t) => t.id === id));
}

const TYPE_KEYS = {
	job: ['wages', 'wages2'],
	business: ['business'],
	rentals: ['rentalResult', 'rentalAmount', 'reps'],
	investments: ['gains', 'other'],
	deductions: ['mortgage', 'salt', 'charity'],
	kids: ['kids']
};

const PAY_KEYS = ['pretax', 'withheld'];

function keyShown(key, types, status) {
	if (key === 'wages2' && status !== 'mfj') return false;
	if (PAY_KEYS.includes(key)) return types.includes('job') || types.includes('business');
	const owner = Object.entries(TYPE_KEYS).find(([, keys]) => keys.includes(key));
	return owner ? types.includes(owner[0]) : true;
}

function used(values) {
	const types = incomeTypes(values);
	const status = TAX.brackets[values.filing] ? values.filing : 'single';
	return (key) => (keyShown(key, types, status) ? values[key] : '');
}

export function taxFigures(values) {
	const status = TAX.brackets[values.filing] ? values.filing : 'single';
	const v = used(values);
	const wages1 = num(v('wages'));
	const wages2 = num(v('wages2'));
	const wages = wages1 + wages2;
	const business = num(v('business'));
	const rentalAmount = num(v('rentalAmount'));
	const rentalNet = v('rentalResult') === 'lost' ? -rentalAmount : rentalAmount;
	const pro = v('reps') === 'yes';
	const gains = num(v('gains'));
	const other = num(v('other'));
	const pretax = Math.min(num(v('pretax')), wages + Math.max(0, business));
	const kids = Math.round(num(v('kids')));
	const withheldEntered = v('withheld') !== '' && v('withheld') != null;
	const withheld = num(v('withheld'));

	const seBase = Math.max(0, business) * 0.9235;
	const wageSocial = (Math.min(wages1, TAX.wageBase) + Math.min(wages2, TAX.wageBase)) * 0.062;
	const wageMedicare = wages * 0.0145;
	const seSocial = Math.min(seBase, Math.max(0, TAX.wageBase - wages1)) * 0.124;
	const seMedicare = seBase * 0.029;
	const seTax = seSocial + seMedicare;
	const halfSe = seTax / 2;
	const extraMedicare = Math.max(0, wages + seBase - TAX.surtaxStart[status]) * 0.009;

	const beforeRental = wages + business - halfSe - pretax + gains + other;
	let rentalCounted = rentalNet;
	let rentalSuspended = 0;
	if (rentalNet < 0 && !pro) {
		const room = Math.max(0, TAX.passiveAllowance - 0.5 * Math.max(0, beforeRental - 100000));
		rentalCounted = -Math.min(-rentalNet, room);
		rentalSuspended = -rentalNet + rentalCounted;
	}
	const agi = Math.max(0, beforeRental + rentalCounted);

	const mortgage = num(v('mortgage'));
	const saltPaid = num(v('salt'));
	const charity = num(v('charity'));
	const saltCap = Math.max(TAX.saltFloor, TAX.saltCap - 0.3 * Math.max(0, agi - TAX.saltStart));
	const salt = Math.min(saltPaid, saltCap);
	const charityItemized = Math.max(0, charity - TAX.charityFloor * agi);
	const itemized = mortgage + salt + charityItemized;
	const standard = TAX.standard[status];
	const itemizing = itemized > standard;
	const charityExtra = itemizing ? 0 : Math.min(charity, TAX.charityNoItemize[status]);
	const deduction = (itemizing ? itemized : standard) + charityExtra;
	const beforeQbi = Math.max(0, agi - deduction);
	const qbiBase = Math.max(0, business - halfSe);
	const over = Math.max(0, beforeQbi - TAX.qbiStart[status]);
	const qbiShare = Math.max(0, 1 - over / TAX.qbiRange[status]);
	const qbi = Math.min(
		qbiBase * 0.2 * qbiShare,
		Math.max(0, beforeQbi - Math.min(gains, beforeQbi)) * 0.2
	);
	const taxable = Math.max(0, beforeQbi - qbi);
	const preferred = Math.min(gains, taxable);
	const ordinary = taxable - preferred;
	const ordinarySlices = slices(TAX.brackets[status], 0, ordinary);
	const gainSlices = slices(TAX.gains[status], ordinary, preferred);
	const ordinaryTax = sum(ordinarySlices, 'tax');
	const gainsTax = sum(gainSlices, 'tax');
	const incomeTax = ordinaryTax + gainsTax;

	const phase = Math.max(0, agi - TAX.childPhaseOut[status]);
	const childCredit = Math.max(0, kids * TAX.child - Math.ceil(phase / 1000) * 50);
	const childUsed = Math.min(childCredit, incomeTax);
	const childRefund = Math.min(
		childCredit - childUsed,
		kids * TAX.childRefundable,
		Math.max(0, wages + seBase - halfSe - 2500) * 0.15
	);
	const federal = incomeTax - childUsed - childRefund;

	const investment = Math.max(0, gains + other + (pro ? 0 : Math.max(0, rentalCounted)));
	const niit = Math.min(investment, Math.max(0, agi - TAX.surtaxStart[status])) * 0.038;
	const stateInfo = stateFigures(values.state, status, agi, gains, kids);
	const state = stateInfo?.tax ?? 0;
	const payroll = wageSocial + wageMedicare;
	const total = federal + payroll + seTax + extraMedicare + niit + state;
	const gross = wages + business + Math.max(0, rentalNet) + gains + other;
	const top = ordinarySlices.at(-1)?.rate ?? TAX.brackets[status][0][1];
	const onReturn = federal + seTax + extraMedicare + niit;
	const takeHome = gross - total;

	return {
		status,
		types: incomeTypes(values),
		wages,
		wages1,
		wages2,
		business,
		rentalNet,
		rentalCounted,
		rentalSuspended,
		pro,
		gains,
		other,
		pretax,
		kids,
		halfSe,
		agi,
		mortgage,
		saltPaid,
		salt,
		saltCap,
		charity,
		charityItemized,
		charityExtra,
		itemized,
		itemizing,
		standard,
		deduction,
		qbi,
		qbiShare,
		taxable,
		ordinary,
		preferred,
		ordinarySlices,
		gainSlices,
		ordinaryTax,
		gainsTax,
		incomeTax,
		childUsed,
		childRefund,
		federal,
		wageSocial,
		wageMedicare,
		payroll,
		seSocial,
		seMedicare,
		seTax,
		extraMedicare,
		niit,
		stateInfo,
		state,
		total,
		gross,
		top,
		takeHome,
		effective: gross ? total / gross : 0,
		withheldEntered,
		withheld,
		onReturn,
		due: onReturn - withheld
	};
}

const plus = (values, key, add) => ({ ...values, [key]: String(num(values[key]) + add) });

export function marginal(values, key) {
	const before = taxFigures(values).total;
	return (taxFigures(plus(values, key, 1000)).total - before) / 1000;
}

const payKey = (f) => (f.business && !f.wages ? 'business' : 'wages');

export function taxPicture(values) {
	const f = taxFigures(values);
	const share = (n, of) => (of > 0 ? Math.max(0, Math.round((n / of) * 1000) / 10) : 0);
	const where = [
		{ label: 'You keep', amount: Math.max(0, f.takeHome) },
		{ label: 'Federal income tax', amount: Math.max(0, f.federal + f.niit) },
		{ label: 'Social Security and Medicare', amount: f.payroll + f.seTax + f.extraMedicare },
		{ label: 'State income tax', amount: f.state }
	].filter((p) => p.amount > 0);
	const whereTotal = sum(where, 'amount');
	const untaxed = Math.max(0, f.agi - f.taxable);
	const ladder = [
		...(untaxed ? [{ label: 'Not taxed', note: 'Deductions', amount: untaxed }] : []),
		...f.ordinarySlices.map((s) => ({
			label: `${pct(s.rate)} bracket`,
			note: money(s.tax),
			amount: s.amount
		})),
		...f.gainSlices.map((s) => ({
			label: `${pct(s.rate)} on gains`,
			note: money(s.tax),
			amount: s.amount
		}))
	];
	const ladderTotal = sum(ladder, 'amount');
	return {
		takeHome: f.takeHome,
		monthly: f.takeHome / 12,
		where: where.map((p) => ({
			label: p.label,
			note: money(p.amount),
			share: share(p.amount, whereTotal)
		})),
		ladder: ladder.map((p) => ({ ...p, share: share(p.amount, ladderTotal) }))
	};
}

export function rentalFromProperties(list) {
	const each = list
		.map((p) => {
			const price = num(p.price);
			const rent = num(p.rent);
			if (!price || !rent) return null;
			const loan = price * (1 - num(p.down, 25) / 100);
			const interest = loan * (num(p.rate, 7) / 100);
			const tax = num(p.tax, (price * 0.012) / 12);
			const ins = num(p.ins, (price * 0.005) / 12);
			const repairs = rent * 0.15;
			const depreciation = (price * 0.8) / 27.5;
			return rent * 12 - (tax + ins + repairs) * 12 - interest - depreciation;
		})
		.filter((n) => n != null);
	return each.length
		? { count: each.length, net: Math.round(each.reduce((a, b) => a + b, 0)) }
		: null;
}

const NONE = 'I don’t have any';
const SKIP = {
	wages: NONE,
	wages2: 'No W-2 pay',
	business: NONE,
	rentalAmount: 'It broke even',
	gains: NONE,
	other: NONE,
	pretax: NONE,
	mortgage: 'No mortgage',
	salt: NONE,
	charity: 'No gifts',
	kids: 'No kids',
	withheld: 'Skip this'
};

const bracketLines = (list, label, needs) =>
	list.map((s) => line(`${label} · ${pct(s.rate)} on ${money(s.amount)}`, s.tax, 'out', needs));

const STEPS = [
	choice(
		'filing',
		'Filing status',
		'How you file your federal return.',
		'How do you file your taxes?',
		STATUS,
		'single'
	),
	choice(
		'state',
		'State',
		'We use your state’s 2026 brackets, standard deduction and exemptions. City and county income taxes aren’t included.',
		'Which state do you live in?',
		STATE_OPTIONS,
		'none'
	),
	step(
		'wages',
		'Your W-2 pay',
		'Your salary and bonuses for the year, before taxes.',
		'How much do you earn from your job?',
		'$',
		'/yr',
		'95,000',
		true
	),
	step(
		'wages2',
		'Spouse’s W-2 pay',
		'Your spouse’s salary and bonuses. Each of you pays Social Security tax only on the first $184,500.',
		'How much does your spouse earn from a job?',
		'$',
		'/yr',
		'70,000',
		true
	),
	step(
		'business',
		'Self-employment',
		'Profit from 1099 work or your own business, after business expenses.',
		'How much profit do you make working for yourself?',
		'$',
		'/yr',
		'20,000',
		true
	),
	step(
		'pretax',
		'Pre-tax savings',
		'Traditional 401(k), 403(b), deductible IRA and HSA contributions. They lower your income tax but not payroll tax.',
		'How much do you put into pre-tax retirement and HSA accounts?',
		'$',
		'/yr',
		'10,000',
		true
	),
	choice(
		'rentalResult',
		'Rentals',
		'After rent, expenses and depreciation, did your rentals make money or lose money on paper? Depreciation often turns a cash-flowing rental into a paper loss.',
		'Did your rentals make or lose money on paper?',
		[
			{ value: 'made', label: 'Made money' },
			{ value: 'lost', label: 'Lost money' }
		],
		'made'
	),
	step(
		'rentalAmount',
		'Rental amount',
		'The total for all your rentals after expenses and depreciation. Most investors can write off up to $25,000 of losses if their income is under $100,000.',
		'How much did they make or lose?',
		'$',
		'/yr',
		'6,000',
		true
	),
	choice(
		'reps',
		'Real estate professional',
		'Real estate professionals (750+ hours a year in real estate, more than any other job) can write off all rental losses and skip the 3.8% investment tax on rentals.',
		'Are you a real estate professional for taxes?',
		[
			{ value: 'no', label: 'No' },
			{ value: 'yes', label: 'Yes' }
		],
		'no'
	),
	step(
		'gains',
		'Long-term gains',
		'Profit on things you held more than a year, like stocks or a property, plus qualified dividends. Taxed at 0%, 15% or 20%.',
		'How much did you make from long-term gains and qualified dividends?',
		'$',
		'/yr',
		'5,000',
		true
	),
	step(
		'other',
		'Interest and short-term gains',
		'Interest, ordinary dividends and profit on things held a year or less. Taxed like your pay.',
		'How much did you get in interest and short-term gains?',
		'$',
		'/yr',
		'1,000',
		true
	),
	step(
		'mortgage',
		'Mortgage interest',
		'Interest on your home loan for the year, from your lender’s Form 1098. Rental mortgages go in the rental numbers instead.',
		'How much mortgage interest do you pay on your home?',
		'$',
		'/yr',
		'14,000',
		true
	),
	step(
		'salt',
		'State and property taxes',
		'State income tax plus property tax on your home. In 2026 you can deduct up to $40,400, less if you make over $505,000.',
		'How much do you pay in state income and property taxes?',
		'$',
		'/yr',
		'12,000',
		true
	),
	step(
		'charity',
		'Gifts to charity',
		'Cash and goods you gave to charity. If you don’t itemize, you can still deduct up to $1,000 ($2,000 married) starting in 2026.',
		'How much did you give to charity?',
		'$',
		'/yr',
		'2,000',
		true
	),
	step(
		'kids',
		'Kids under 17',
		'Each child under 17 can get up to a $2,200 credit.',
		'How many kids under 17 do you claim?',
		'',
		'',
		'2',
		true
	),
	step(
		'withheld',
		'Federal tax already paid',
		'Federal income tax taken out of your paychecks this year (box 2 on your W-2, or your last pay stub’s year-to-date), plus any estimated payments.',
		'How much federal tax have you already paid?',
		'$',
		'/yr',
		'12,000',
		true
	)
].map((s) => (SKIP[s.key] ? { ...s, skipLabel: SKIP[s.key] } : s));

const relabel = (s, status) =>
	s.key === 'wages' && status !== 'mfj'
		? { ...s, label: 'W-2 pay', question: 'How much do you earn from a job?' }
		: s;

export const taxCalculator = {
	id: 'taxes',
	name: 'Income taxes',
	note: 'How every dollar gets taxed',
	pitch: `Add up your pay, business, rental and investment income and see how every dollar is taxed in ${TAX_YEAR}: each bracket, payroll tax, self-employment tax, and what one more dollar costs you.`,
	icon: 'briefcase',
	title: `Your ${TAX_YEAR} taxes`,
	disclaimer:
		'For education and planning only. This calculator gives estimates; it isn’t tax, legal or financial advice, and using it doesn’t make you a client of RealTalk or any tax professional. It uses published 2026 federal and state rates and only the numbers you enter, and it leaves out some rules, such as the alternative minimum tax, the earned income credit and city or county taxes. Your actual tax may be different, and tax law changes often. Talk to a qualified CPA or tax professional before you make decisions or file a return.',
	source: `IRS ${TAX_YEAR} brackets, standard deduction and capital gains rates (Rev. Proc. 2025-32), Social Security wage base $184,500 (SSA), state rates from the Tax Foundation`,
	steps: STEPS,
	// The "What do you have?" buttons above the questions (drawn by the calculator page).
	picker: {
		key: 'has',
		title: 'What do you have?',
		note: 'Pick everything that applies and we’ll only ask about those.',
		types: INCOME_TYPES,
		selected: incomeTypes
	},
	stepsFor(values) {
		const types = incomeTypes(values);
		const status = TAX.brackets[values.filing] ? values.filing : 'single';
		return STEPS.filter((s) => keyShown(s.key, types, status)).map((s) => relabel(s, status));
	},
	fields: [
		{ label: 'You', keys: ['filing', 'state', 'kids'] },
		{ label: 'Pay', note: 'Per year', keys: ['wages', 'wages2', 'business', 'pretax', 'withheld'] },
		{ label: 'Rentals', keys: ['rentalResult', 'rentalAmount', 'reps'] },
		{ label: 'Investments', keys: ['gains', 'other'] },
		{ label: 'Deductions', keys: ['mortgage', 'salt', 'charity'] }
	],
	figures: taxFigures,
	run(values) {
		const f = this.figures(values);
		return {
			label: 'Total tax',
			value: f.total,
			format: 'money',
			per: '/yr',
			up: false,
			note: `You keep ${money(f.takeHome)} (${money(f.takeHome / 12)} a month) · ${pct(f.effective)} goes to tax`,
			rows: [
				{ label: 'Total', amount: f.total, lead: true },
				{ label: 'Federal income tax', amount: f.federal },
				{ label: 'Social Security and Medicare', amount: f.payroll + f.extraMedicare },
				{ label: 'Self-employment tax', amount: f.seTax },
				{ label: 'Investment tax', amount: f.niit },
				{ label: 'State', amount: f.state, estimated: true },
				{ label: 'You keep', amount: f.takeHome }
			].filter((r) => r.lead || r.amount)
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const income = [
			f.wages1 &&
				line(f.status === 'mfj' ? 'Your W-2 pay' : 'W-2 pay', f.wages1, 'plain', ['wages']),
			f.wages2 && line('Spouse’s W-2 pay', f.wages2, 'plain', ['wages2']),
			f.business && line('Self-employment', f.business, 'plain', ['business']),
			f.rentalCounted &&
				line(
					f.rentalNet < 0 ? 'Rental loss' : 'Rental profit',
					Math.abs(f.rentalCounted),
					f.rentalNet < 0 ? 'out' : 'plain',
					['rentalResult', 'rentalAmount']
				),
			f.rentalSuspended &&
				line(
					'Loss saved for next year',
					f.rentalSuspended,
					'plain',
					['rentalAmount', 'reps'],
					true
				),
			f.gains && line('Long-term gains', f.gains, 'plain', ['gains']),
			f.other && line('Interest and short-term gains', f.other, 'plain', ['other'])
		].filter(Boolean);
		const deductionLines = f.itemizing
			? [
					f.mortgage && line('Mortgage interest', f.mortgage, 'out', ['mortgage']),
					f.salt &&
						line(
							f.salt < f.saltPaid
								? `State and property taxes · capped at ${money(f.saltCap)}`
								: 'State and property taxes',
							f.salt,
							'out',
							['salt']
						),
					f.charityItemized &&
						line('Gifts to charity · above 0.5% of income', f.charityItemized, 'out', ['charity'])
				]
			: [
					line('Standard deduction', f.standard, 'out', ['filing']),
					f.charityExtra && line('Gifts to charity', f.charityExtra, 'out', ['charity'])
				];
		const toTaxable = [
			f.pretax && line('Pre-tax savings', f.pretax, 'out', ['pretax']),
			f.halfSe && line('Half of self-employment tax', f.halfSe, 'out', ['business']),
			...deductionLines,
			f.qbi && line('20% business deduction', f.qbi, 'out', ['business'], f.qbiShare < 1),
			line('Taxable income', f.taxable, 'plain', ['filing'])
		].filter(Boolean);
		const federal = [
			...bracketLines(f.ordinarySlices, 'Bracket', ['filing']),
			...bracketLines(f.gainSlices, 'Long-term gains', ['gains']),
			f.childUsed && line(`Child tax credit · ${f.kids} kids`, f.childUsed, 'in', ['kids']),
			f.childRefund && line('Refundable child credit', f.childRefund, 'in', ['kids'])
		].filter(Boolean);
		const payroll = [
			f.wageSocial && line('Social Security · 6.2% of pay', f.wageSocial, 'out', ['wages']),
			f.wageMedicare && line('Medicare · 1.45% of pay', f.wageMedicare, 'out', ['wages']),
			f.seSocial &&
				line('Self-employment Social Security · 12.4%', f.seSocial, 'out', ['business']),
			f.seMedicare && line('Self-employment Medicare · 2.9%', f.seMedicare, 'out', ['business']),
			f.extraMedicare &&
				line('Extra Medicare · 0.9% on high pay', f.extraMedicare, 'out', ['wages'])
		].filter(Boolean);
		const more = [
			f.niit && line('Investment tax · 3.8%', f.niit, 'out', ['gains', 'other', 'rentalAmount'])
		].filter(Boolean);
		const s = f.stateInfo;
		const stateLines = s
			? s.none
				? [line(`${s.name} has no income tax`, 0, 'plain', ['state'])]
				: [
						...s.parts.map((x) =>
							line(
								`${s.gainsOnly ? 'Long-term gains' : 'Bracket'} · ${pct(x.rate)} on ${money(x.amount)}`,
								x.tax,
								'out',
								['state']
							)
						),
						...(s.credits ? [line('State credits', s.credits, 'in', ['state'])] : [])
					]
			: [];
		const settle = f.withheldEntered
			? [
					line('Federal tax on your return', f.onReturn, 'out', ['withheld']),
					line('Already paid', f.withheld, 'in', ['withheld']),
					line(
						f.due > 0 ? 'You’ll owe about' : 'Your refund, about',
						Math.abs(f.due),
						f.due > 0 ? 'out' : 'in',
						['withheld']
					)
				]
			: [];
		return {
			groups: [
				{ label: 'Your income', lines: income },
				{ label: 'From income to taxable', lines: toTaxable },
				{ label: 'Federal income tax', lines: federal },
				...(payroll.length ? [{ label: 'Social Security and Medicare', lines: payroll }] : []),
				...(more.length ? [{ label: 'Investment tax', lines: more }] : []),
				...(stateLines.length
					? [
							{
								label: s.gainsOnly ? `${s.name} capital gains tax` : `${s.name} income tax`,
								lines: stateLines
							}
						]
					: []),
				...(settle.length ? [{ label: 'Refund or amount due · federal', lines: settle }] : [])
			],
			totalNote: 'per year, all in',
			ratios: [
				{ label: 'You keep a month', value: f.takeHome / 12, format: 'money', up: true },
				{
					label: 'Next $1,000 of pay',
					value: marginal(values, payKey(f)) * 100,
					format: 'percent',
					up: false
				},
				...(f.gains
					? [
							{
								label: 'Next $1,000 of gains',
								value: marginal(values, 'gains') * 100,
								format: 'percent',
								up: false
							}
						]
					: [])
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const pay = marginal(values, payKey(f));
		const loss = f.rentalSuspended
			? ` ${money(f.rentalSuspended)} of rental losses can’t be used this year and carry forward.`
			: '';
		const settle = f.withheldEntered
			? f.due > 0
				? ` After what you’ve already paid, you’d owe about ${money(f.due)} in federal tax.`
				: ` After what you’ve already paid, you’d get about ${money(-f.due)} back from the IRS.`
			: '';
		return `On ${money(f.gross)} of income you’d pay about ${money(f.total)} in ${TAX_YEAR} taxes and keep ${money(f.takeHome)}, about ${money(f.takeHome / 12)} a month. Your top federal bracket is ${pct(f.top)}, and each extra $1,000 you earn costs about ${money(pay * 1000)} in tax.${loss}${settle} This is an estimate, not tax advice; check big moves with your CPA.`;
	}
};
