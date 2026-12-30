import { formatValue, mortgagePayment } from '#lib/components/Calculator/calculators.js';
import { termStep, termYears } from '#lib/components/Calculator/cashFlow.js';
import { closingOn } from './loan.js';
import { PMI_ENDS_AT, pmiOn } from './costs.js';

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

const signed = (label, amount, needs, estimated = false) =>
	line(label, Math.abs(amount), amount < 0 ? 'out' : 'in', needs, estimated);

function balanceAfter(loan, rate, years, months) {
	const r = rate / 1200;
	const n = years * 12;
	const k = Math.min(months, n);
	if (!r) return Math.max(0, loan * (1 - k / n));
	return Math.max(0, (loan * (Math.pow(1 + r, n) - Math.pow(1 + r, k))) / (Math.pow(1 + r, n) - 1));
}

function irr(flows) {
	if (flows[0] >= 0) return NaN;
	const npv = (r) => flows.reduce((sum, f, i) => sum + f / Math.pow(1 + r, i), 0);
	let lo = -0.99;
	let hi = 10;
	if (npv(lo) * npv(hi) > 0) return NaN;
	for (let k = 0; k < 200; k++) {
		const mid = (lo + hi) / 2;
		if (npv(lo) * npv(mid) <= 0) hi = mid;
		else lo = mid;
	}
	return (lo + hi) / 2;
}

export const STRATEGIES = [
	{ key: 'ltr', name: 'Long-term', fee: 0.08, hours: 2 },
	{ key: 'mtr', name: 'Mid-term', fee: 0.15, hours: 8 },
	{ key: 'str', name: 'Short-term', fee: 0.2, hours: 20 }
];
const DEFAULT_OCCUPANCY = 65;
export const NIGHTS_A_MONTH = 30.4;

const strategyCalculator = {
	id: 'rental-strategy',
	name: 'Compare all three',
	note: 'Long, mid or short: which pays most',
	pitch: 'Same house, three ways to rent it. See which one pays you the most for your time.',
	icon: 'scale',
	title: 'Your rental',
	source:
		'Monthly cash flow as a long-term, mid-term and short-term rental, after expenses, management and the mortgage',
	steps: [
		termStep,
		step(
			'price',
			'Purchase price',
			'Closing costs are estimated at 3% of the loan.',
			'What’s the price?',
			'$',
			'',
			'400,000'
		),
		step(
			'down',
			'Down payment',
			'Investment loans usually need 20 to 25%. Leave blank and we use 25%.',
			'How much are you putting down?',
			'',
			'%',
			'25',
			true
		),
		step(
			'rate',
			'Interest rate',
			'Your lender’s quote. DSCR loans run a little above a regular mortgage.',
			'What’s the loan’s interest rate?',
			'',
			'%',
			'7'
		),
		step(
			'ltrRent',
			'Long-term rent',
			'A 12-month lease. Check similar rentals nearby.',
			'What would it rent for on a yearly lease?',
			'$',
			'/mo',
			'2,600'
		),
		step(
			'mtrRent',
			'Mid-term rent',
			'Furnished stays of 1 to 6 months: traveling nurses, insurance placements, corporate stays.',
			'What would it rent for furnished, month to month?',
			'$',
			'/mo',
			'3,800'
		),
		step(
			'adr',
			'Nightly rate',
			'The average nightly rate for similar vacation rentals nearby.',
			'What would it earn a night as a short-term rental?',
			'$',
			'/night',
			'210'
		),
		step(
			'occ',
			'Occupancy',
			'The share of nights booked. Leave blank and we use 65%.',
			'What share of nights would be booked?',
			'',
			'%',
			'65',
			true
		),
		step(
			'ltrOpex',
			'Long-term expenses',
			'Tax, insurance, repairs and any utilities you pay. Leave out the mortgage and management.',
			'Monthly expenses as a long-term rental?',
			'$',
			'/mo',
			'700'
		),
		step(
			'mtrOpex',
			'Mid-term expenses',
			'Furnished rentals usually include utilities, internet and supplies.',
			'Monthly expenses as a mid-term rental?',
			'$',
			'/mo',
			'1,300'
		),
		step(
			'strOpex',
			'Short-term expenses',
			'Add cleaning, supplies, utilities and booking fees.',
			'Monthly expenses as a short-term rental?',
			'$',
			'/mo',
			'1,600'
		),
		step(
			'mtrFurnish',
			'Furnishing for mid-term',
			'Furniture, linens and kitchen basics.',
			'What would it cost to furnish for mid-term stays?',
			'$',
			'',
			'15,000'
		),
		step(
			'strFurnish',
			'Furnishing for short-term',
			'Guests expect a hotel-ready home, so this usually runs higher.',
			'What would it cost to furnish for short-term guests?',
			'$',
			'',
			'28,000'
		),
		choice(
			'manage',
			'Who manages it',
			'Managers charge about 8% long-term, 15% mid-term and 20% short-term. Self-managing also shows your hours.',
			'Who will manage it?',
			[
				{ value: 'manager', label: 'A property manager' },
				{ value: 'self', label: 'I’ll do it myself' }
			],
			'manager'
		)
	],
	fields: [
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{ label: 'Money in', note: 'Per month', keys: ['ltrRent', 'mtrRent', 'adr', 'occ'] },
		{ label: 'Money out', note: 'Per month', keys: ['ltrOpex', 'mtrOpex', 'strOpex', 'manage'] },
		{ label: 'Furnishing', note: 'One time', keys: ['mtrFurnish', 'strFurnish'] }
	],
	figures(values) {
		const price = num(values.price);
		const downEstimated = blank(values.down);
		const downPercent = downEstimated ? 25 : num(values.down);
		const occEstimated = blank(values.occ);
		const occ = occEstimated ? DEFAULT_OCCUPANCY : num(values.occ);
		const mortgage =
			mortgagePayment(price * (1 - downPercent / 100), num(values.rate, 7), termYears(values)) +
			pmiOn(price * (1 - downPercent / 100), downPercent, values);
		const self = values.manage === 'self';
		const startCash =
			price * (downPercent / 100) + closingOn(price * (1 - downPercent / 100), values);
		const inputs = {
			ltr: { gross: num(values.ltrRent), opex: num(values.ltrOpex), furnish: 0 },
			mtr: {
				gross: num(values.mtrRent),
				opex: num(values.mtrOpex),
				furnish: num(values.mtrFurnish)
			},
			str: {
				gross: num(values.adr) * NIGHTS_A_MONTH * (occ / 100),
				opex: num(values.strOpex),
				furnish: num(values.strFurnish)
			}
		};
		const rows = STRATEGIES.map((s) => {
			const x = inputs[s.key];
			const mgmt = self ? 0 : x.gross * s.fee;
			const cf = x.gross - x.opex - mgmt - mortgage;
			const cash = startCash + x.furnish;
			return { ...s, ...x, mgmt, cf, cash, coc: cash ? ((cf * 12) / cash) * 100 : 0 };
		});
		const best = rows.reduce((a, b) => (b.cf > a.cf ? b : a));
		return { price, downPercent, downEstimated, occ, occEstimated, mortgage, self, rows, best };
	},
	run(values) {
		const f = this.figures(values);
		const guessed = [f.downEstimated && '25% down', f.occEstimated && '65% occupancy'].filter(
			Boolean
		);
		const time = f.self
			? `About ${f.best.hours} hours a month of your time`
			: 'After management fees';
		return {
			label: `${f.best.name} pays the most`,
			value: f.best.cf,
			format: 'money',
			per: '/mo',
			up: f.best.cf >= 0,
			note: guessed.length ? `${time} · we assumed ${guessed.join(' and ')}` : time,
			rows: [...f.rows]
				.sort((a, b) => b.cf - a.cf)
				.map((r, i) => ({
					label: r.name,
					amount: Math.max(0, r.cf),
					display: `${money(r.cf)}/mo`,
					...(i === 0 ? { lead: true } : {})
				}))
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const needs = {
			ltr: ['ltrRent', 'ltrOpex'],
			mtr: ['mtrRent', 'mtrOpex'],
			str: ['adr', 'occ', 'strOpex']
		};
		const groups = f.rows.map((r) => ({
			label: `${r.name} · ${money(r.cf)}/mo`,
			lines: [
				line(
					r.key === 'str' ? `Bookings · ${f.occ}% of nights` : 'Rent',
					r.gross,
					'in',
					[needs[r.key][0]],
					r.key === 'str' && f.occEstimated
				),
				line('Expenses', r.opex, 'out', [needs[r.key].at(-1)]),
				...(f.self
					? []
					: [
							line(
								`Management · ${Math.round(r.fee * 100)}%`,
								r.mgmt,
								'out',
								[needs[r.key][0]],
								true
							)
						]),
				line('Mortgage', f.mortgage, 'out', ['price', 'down', 'rate'])
			]
		}));
		const best = f.best;
		return {
			groups,
			totalNote: `per month as a ${best.name.toLowerCase()} rental`,
			ratios: [
				{
					label: `Cash-on-cash · ${best.name.toLowerCase()}`,
					value: best.coc,
					format: 'percent',
					up: best.cf >= 0
				},
				f.self
					? {
							label: 'Per hour of your time',
							value: best.cf / best.hours,
							format: 'money',
							up: best.cf >= 0
						}
					: { label: 'Cash to get started', value: best.cash, format: 'money', up: false }
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const others = f.rows
			.filter((r) => r !== f.best)
			.map((r) => `${r.name.toLowerCase()} ${money(r.cf)}`);
		const hours = f.self
			? ` Self-managing it takes about ${f.best.hours} hours a month, so that’s about ${money(f.best.cf / f.best.hours)} an hour of your time.`
			: '';
		const lead =
			f.best.cf >= 0
				? `As a ${f.best.name.toLowerCase()} rental this house would cash flow about ${money(f.best.cf)} a month, more than ${others.join(' or ')}.`
				: `None of the three cash flow at this price. As a ${f.best.name.toLowerCase()} rental it would lose the least, about ${money(-f.best.cf)} a month, against ${others.join(' or ')}.`;
		return `${lead}${hours} Check the city’s short-term rental rules before you buy.`;
	}
};

const stepFor = (key) => strategyCalculator.steps.find((s) => s.key === key);

function singleStrategy({ id, key, name, note, pitch, icon, money: moneyKeys, extra }) {
	const s = STRATEGIES.find((x) => x.key === key);
	const lower = s.name.toLowerCase();
	const opexHint = `Property tax, insurance, utilities, internet and supplies${key === 'str' ? ', plus cleaning and booking fees' : ''}. Leave out the mortgage, management, HOA and repairs: those have their own boxes.`;
	return {
		id,
		name,
		note,
		pitch,
		icon,
		title: `Your ${lower} rental`,
		source: `Monthly cash flow as a ${lower} rental, after expenses, ${Math.round(s.fee * 100)}% management and the mortgage`,
		steps: [
			termStep,
			stepFor('price'),
			stepFor('down'),
			stepFor('rate'),
			...moneyKeys.map((k) =>
				k === extra.out[0] ? { ...stepFor(k), hint: opexHint } : stepFor(k)
			),
			{
				...stepFor('manage'),
				hint: `Managers charge about ${Math.round(s.fee * 100)}% of the ${key === 'str' ? 'bookings' : 'rent'}. Self-managing also shows your hours.`
			}
		],
		fields: [
			{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
			{
				label: 'Money in',
				note: 'Per month',
				keys: moneyKeys.filter((k) => !extra.out.includes(k) && k !== extra.furnish)
			},
			{ label: 'Money out', note: 'Per month', keys: [...extra.out, 'manage'] },
			{ label: 'Furnishing', note: 'One time', keys: [extra.furnish] }
		],
		figures(values) {
			const f = strategyCalculator.figures(values);
			return { ...f, r: f.rows.find((row) => row.key === key) };
		},
		run(values) {
			const f = this.figures(values);
			const guessed = [
				f.downEstimated && '25% down',
				key === 'str' && f.occEstimated && '65% occupancy'
			].filter(Boolean);
			const time = f.self ? `About ${s.hours} hours a month of your time` : 'After management fees';
			return {
				label:
					f.r.cf >= 0 ? `Cash flow as a ${lower} rental` : `Cost each month as a ${lower} rental`,
				value: f.r.cf,
				format: 'money',
				per: '/mo',
				up: f.r.cf >= 0,
				note: guessed.length ? `${time} · we assumed ${guessed.join(' and ')}` : time,
				rows: [
					{ label: key === 'str' ? 'Bookings' : 'Rent', amount: f.r.gross, lead: true },
					{ label: 'Expenses', amount: f.r.opex },
					...(f.self ? [] : [{ label: 'Management', amount: f.r.mgmt }]),
					{ label: 'Mortgage', amount: f.mortgage }
				]
			};
		},
		receipt(values) {
			const f = this.figures(values);
			const r = f.r;
			return {
				groups: [
					{
						label: 'Money in',
						lines: [
							line(
								key === 'str' ? `Bookings · ${f.occ}% of nights` : 'Furnished rent',
								r.gross,
								'in',
								[moneyKeys[0]],
								key === 'str' && f.occEstimated
							)
						]
					},
					{
						label: 'Money out',
						lines: [
							line('Expenses', r.opex, 'out', extra.out),
							...(f.self
								? []
								: [
										line(
											`Management · ${Math.round(r.fee * 100)}%`,
											r.mgmt,
											'out',
											[moneyKeys[0]],
											true
										)
									]),
							line('Mortgage', f.mortgage, 'out', ['price', 'down', 'rate'])
						]
					}
				],
				totalNote: 'per month, after every bill',
				ratios: [
					{ label: 'Cash-on-cash', value: r.coc, format: 'percent', up: r.cf >= 0 },
					f.self
						? {
								label: 'Per hour of your time',
								value: r.cf / s.hours,
								format: 'money',
								up: r.cf >= 0
							}
						: { label: 'Cash to get started', value: r.cash, format: 'money', up: false }
				]
			};
		},
		plain(values) {
			const f = this.figures(values);
			const r = f.r;
			const flow =
				r.cf >= 0
					? `cash flow about ${money(r.cf)} a month`
					: `cost about ${money(-r.cf)} a month out of pocket`;
			const hours = f.self
				? ` Self-managing takes about ${s.hours} hours a month, about ${money(r.cf / s.hours)} an hour of your time.`
				: '';
			return `As a ${lower} rental this house would ${flow} after expenses, management and the mortgage. Getting started takes about ${money(r.cash)}, including ${money(r.furnish)} to furnish it.${hours}${key === 'str' ? ' Check the city’s short-term rental rules before you buy.' : ''}`;
		}
	};
}

const midTermCalculator = singleStrategy({
	id: 'mid-term',
	key: 'mtr',
	name: 'Mid-term rental',
	note: 'Furnished, 1 to 6 months',
	pitch:
		'Furnished stays of a month or more, for traveling nurses, insurance placements and corporate stays.',
	icon: 'briefcase',
	money: ['mtrRent', 'mtrOpex', 'mtrFurnish'],
	extra: { out: ['mtrOpex'], furnish: 'mtrFurnish' }
});

const shortTermCalculator = singleStrategy({
	id: 'short-term',
	key: 'str',
	name: 'Short-term rental',
	note: 'Rented by the night',
	pitch: 'Booked by the night like a vacation rental: nightly rate, occupancy, cleaning and all.',
	icon: 'calendar',
	money: ['adr', 'occ', 'strOpex', 'strFurnish'],
	extra: { out: ['strOpex'], furnish: 'strFurnish' }
});
const BTCF = {
	hold: 10,
	appreciation: 3.5,
	rentGrowth: 3.5,
	expenseGrowth: 3,
	landShare: 20,
	taxBracket: 24,
	sellCosts: 6
};

const PILLARS = [
	['buy', 'Buy equity', 'Bought below what it’s worth'],
	['forced', 'Forced equity', 'Value the rehab adds beyond its cost'],
	['natural', 'Appreciation', 'Your market’s growth or the national average, whichever is greater'],
	['cashFlow', 'Cash flow', 'Rent left after every bill, the mortgage and any mortgage insurance'],
	['forcedCash', 'Forced cash flow', 'Higher rent after improvements'],
	['rentGrowth', 'Rent growth', 'Rents rising faster than expenses'],
	['tax', 'Tax savings', 'Depreciation, straight-line over 27.5 years'],
	['paydown', 'Loan paydown', 'Your tenants paying down the loan']
];

const marketGuess = (rate, national) =>
	Number.isFinite(rate) ? Math.round(rate * 10) / 10 : national;

const btcfCalculator = {
	id: 'better-than-cash-flow',
	name: 'Better Than Cash Flow',
	note: 'Every way it pays',
	pitch:
		'Cash flow is only one way a rental makes you money. See all of them, added up over the years you hold it.',
	icon: 'growth',
	title: 'Your rental',
	source: 'Equity, cash flow, tax savings and loan paydown over the years you hold it',
	steps: [
		termStep,
		step(
			'price',
			'Purchase price',
			'The price you plan to offer.',
			'What’s the price?',
			'$',
			'',
			'400,000'
		),
		{
			...step(
				'asIs',
				'Worth today',
				'What it’s worth as it stands. Buying below it is buy equity. Leave blank and we use the price.',
				'What’s it worth today, as it stands?',
				'$',
				'',
				'420,000',
				true
			),
			guess: (v) => num(v.price)
		},
		step(
			'down',
			'Down payment',
			'Investment loans usually need 20 to 25%. Leave blank and we use 25%.',
			'How much are you putting down?',
			'',
			'%',
			'25',
			true
		),
		step(
			'rate',
			'Interest rate',
			'Your lender’s quote.',
			'What’s the loan’s interest rate?',
			'',
			'%',
			'7'
		),
		{
			...step(
				'rehab',
				'Rehab',
				'Leave blank if you won’t change anything.',
				'What will the rehab cost?',
				'$',
				'',
				'0',
				true
			),
			zeroOk: true,
			guess: () => 0
		},
		{
			...step(
				'arv',
				'Value after rehab',
				'What it’s worth once the work is done. The value added beyond the rehab cost is forced equity.',
				'What will it be worth after the rehab?',
				'$',
				'',
				'500,000',
				true
			),
			guess: (v) => (blank(v.asIs) ? num(v.price) : num(v.asIs)) + num(v.rehab)
		},
		step(
			'rent',
			'Rent today',
			'What it rents for now, or would as it stands.',
			'What does it rent for today?',
			'$',
			'/mo',
			'2,600'
		),
		step(
			'expenses',
			'Expenses today',
			'Tax, insurance, repairs, management, vacancy and big repairs saved up. Leave out the mortgage.',
			'Monthly expenses today?',
			'$',
			'/mo',
			'900'
		),
		{
			...step(
				'rentAfter',
				'Rent after improvements',
				'Leave blank if it stays the same.',
				'What will it rent for after improvements?',
				'$',
				'/mo',
				'3,200',
				true
			),
			guess: (v) => num(v.rent)
		},
		{
			...step(
				'expensesAfter',
				'Expenses after improvements',
				'Leave blank if they stay the same.',
				'Monthly expenses after improvements?',
				'$',
				'/mo',
				'1,000',
				true
			),
			guess: (v) => num(v.expenses)
		},
		{
			...step(
				'marketGrowth',
				'Your market’s yearly growth',
				'How fast home values rise where it is. We suggest your market’s long-run Zillow rate when we know the address. Leave blank and we use the 3.5% national average. We count whichever is greater.',
				'How fast do values grow in your market each year?',
				'',
				'%',
				'3.5',
				true
			),
			decimal: true,
			keep: true,
			guess: (v) => marketGuess(v.marketApp, BTCF.appreciation)
		},
		{
			...step(
				'rentGrowth',
				'Your market’s yearly rent growth',
				'How fast rents rise where it is. We suggest your market’s long-run Zillow rate when we know the address. Leave blank and we use the 3.5% national average. We count whichever is greater.',
				'How fast do rents grow in your market each year?',
				'',
				'%',
				'3.5',
				true
			),
			decimal: true,
			keep: true,
			guess: (v) => marketGuess(v.marketRent, BTCF.rentGrowth)
		},
		{
			...step(
				'taxBracket',
				'Your tax bracket',
				'Your federal income tax bracket, used for the depreciation savings. Leave blank and we use 24%.',
				'What’s your federal tax bracket?',
				'',
				'%',
				'24',
				true
			)
		},
		{
			...step(
				'hold',
				'Years you’ll hold it',
				'Leave blank and we use 10. The yearly return assumes you sell at the end.',
				'How many years will you hold it?',
				'',
				'years',
				'10',
				true
			),
			guess: () => BTCF.hold
		}
	],
	fields: [
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{ label: 'Value', note: 'What it’s worth', keys: ['asIs', 'rehab', 'arv'] },
		{
			label: 'Money in and out',
			note: 'Per month',
			keys: ['rent', 'expenses', 'rentAfter', 'expensesAfter']
		},
		{
			label: 'Growth, taxes and the hold',
			keys: ['marketGrowth', 'rentGrowth', 'taxBracket', 'hold']
		}
	],
	figures(values) {
		const price = num(values.price);
		const asIsEstimated = blank(values.asIs);
		const asIs = asIsEstimated ? price : num(values.asIs);
		const downEstimated = blank(values.down);
		const downPercent = downEstimated ? 25 : num(values.down);
		const rate = num(values.rate, 7);
		const years = termYears(values);
		const rehab = num(values.rehab);
		const arv = blank(values.arv) ? asIs + rehab : num(values.arv);
		const rentIn = num(values.rent);
		const opexIn = num(values.expenses);
		const rentPro = blank(values.rentAfter) ? rentIn : num(values.rentAfter);
		const opexPro = blank(values.expensesAfter) ? opexIn : num(values.expensesAfter);
		const holdEstimated = blank(values.hold);
		const t = Math.max(
			1,
			Math.min(30, Math.round(holdEstimated ? BTCF.hold : num(values.hold, BTCF.hold)))
		);
		const marketRate = blank(values.marketGrowth) ? 0 : num(values.marketGrowth);
		const appRate = Math.max(BTCF.appreciation, marketRate);
		const app = appRate / 100;
		const rentRate = Math.max(
			BTCF.rentGrowth,
			blank(values.rentGrowth) ? 0 : num(values.rentGrowth)
		);
		const gr = rentRate / 100;
		const ge = BTCF.expenseGrowth / 100;
		const bracketEstimated = blank(values.taxBracket);
		const tr = (bracketEstimated ? BTCF.taxBracket : num(values.taxBracket)) / 100;
		const loan = price * (1 - downPercent / 100);
		const closing = closingOn(loan, values);
		const P = mortgagePayment(loan, rate, years);
		const pmi = pmiOn(loan, downPercent, values);
		const owesPmi = (y) => balanceAfter(loan, rate, years, (y - 1) * 12) > price * PMI_ENDS_AT;
		const debt = (y) => (y <= years ? P * 12 + (owesPmi(y) ? pmi * 12 : 0) : 0);
		let debtOver = 0;
		for (let y = 1; y <= t; y++) debtOver += debt(y);
		const start = rehab > 0 ? arv : asIs;
		let rentGrowth = 0;
		for (let y = 1; y <= t; y++)
			rentGrowth +=
				12 * rentPro * (Math.pow(1 + gr, y - 1) - 1) - 12 * opexPro * (Math.pow(1 + ge, y - 1) - 1);
		const basis = (price + closing) * (1 - BTCF.landShare / 100) + rehab;
		const yearlyDep = basis / 27.5;
		const pillars = {
			buy: asIs - price,
			forced: rehab > 0 ? arv - asIs - rehab : 0,
			natural: start * (Math.pow(1 + app, t) - 1),
			cashFlow: 12 * (rentIn - opexIn) * t - debtOver,
			forcedCash: 12 * (rentPro - opexPro - (rentIn - opexIn)) * t,
			rentGrowth,
			tax: yearlyDep * Math.min(t, 27.5) * tr,
			paydown: loan - balanceAfter(loan, rate, years, t * 12)
		};
		const cash = price * (downPercent / 100) + closing + rehab;
		const total = Object.values(pillars).reduce((a, b) => a + b, 0);
		const flows = [-cash];
		let heldTax = 0;
		for (let y = 1; y <= t; y++) {
			let f =
				12 * (rentPro - opexPro) -
				debt(y) +
				12 * rentPro * (Math.pow(1 + gr, y - 1) - 1) -
				12 * opexPro * (Math.pow(1 + ge, y - 1) - 1);
			heldTax += yearlyDep * (y <= 27 ? 1 : y === 28 ? 0.5 : 0) * tr;
			if (y === t) {
				f += heldTax;
				f +=
					start * Math.pow(1 + app, t) * (1 - BTCF.sellCosts / 100) -
					balanceAfter(loan, rate, years, t * 12);
			}
			flows.push(f);
		}
		const yearly = irr(flows);
		return {
			t,
			pillars,
			cash,
			total,
			yearly,
			appRate,
			usesMarket: marketRate > BTCF.appreciation,
			rentRate,
			bracket: tr * 100,
			bracketEstimated,
			asIsEstimated,
			downEstimated,
			holdEstimated
		};
	},
	run(values) {
		const f = this.figures(values);
		const guessed = [
			f.asIsEstimated && 'it’s worth the price',
			f.downEstimated && '25% down',
			f.holdEstimated && 'a 10-year hold',
			f.bracketEstimated && 'a 24% tax bracket'
		].filter(Boolean);
		const yearly = Number.isFinite(f.yearly)
			? `About ${formatValue(f.yearly * 100, 'percent')} a year on your cash`
			: 'Not enough cash in to figure a yearly return';
		return {
			label: `Wealth built over ${f.t} years`,
			value: f.total,
			format: 'money',
			per: '',
			up: f.total >= 0,
			note: guessed.length ? `${yearly} · we assumed ${guessed.join(', ')}` : yearly,
			rows: [
				{ label: 'Total', amount: Math.max(0, f.total), lead: true },
				...PILLARS.filter(([k]) => f.pillars[k] !== 0).map(([k, name]) => ({
					label: name,
					amount: Math.max(0, f.pillars[k]),
					display: money(f.pillars[k])
				}))
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const pick = (keys, needs) =>
			PILLARS.filter(([k]) => keys.includes(k)).map(([k, name, why]) =>
				signed(
					`${name} · ${why.toLowerCase()}`,
					f.pillars[k],
					needs[k] ?? ['price'],
					k === 'natural' || k === 'rentGrowth' || k === 'tax'
				)
			);
		const needs = {
			buy: ['price', 'asIs'],
			forced: ['asIs', 'rehab', 'arv'],
			natural: ['asIs', 'arv', 'marketGrowth'],
			cashFlow: ['rent', 'expenses', 'price', 'down', 'rate', 'pmi'],
			forcedCash: ['rentAfter', 'expensesAfter'],
			rentGrowth: ['rentAfter', 'expensesAfter', 'rentGrowth'],
			tax: ['price', 'rehab', 'taxBracket'],
			paydown: ['price', 'down', 'rate']
		};
		return {
			groups: [
				{ label: 'Equity', lines: pick(['buy', 'forced', 'natural'], needs) },
				{ label: 'Cash flow', lines: pick(['cashFlow', 'forcedCash', 'rentGrowth'], needs) },
				{ label: 'Taxes and the loan', lines: pick(['tax', 'paydown'], needs) }
			],
			totalNote: `built over ${f.t} years`,
			ratios: [
				{ label: 'Cash you put in', value: f.cash, format: 'money', up: false },
				{
					label: 'Return a year',
					value: Number.isFinite(f.yearly) ? f.yearly * 100 : 0,
					format: 'percent',
					up: Number.isFinite(f.yearly) && f.yearly > 0
				}
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const cf = f.pillars.cashFlow;
		const share = f.total > 0 ? Math.round((Math.max(0, cf) / f.total) * 100) : 0;
		const flowLine =
			cf > 0
				? `Cash flow is only ${share}% of that; the rest comes from equity, appreciation, tax savings and the tenants paying down the loan.`
				: `Cash flow alone comes to ${money(cf)} over the hold, so the wealth comes from equity, appreciation, tax savings and the tenants paying down the loan.`;
		return `Held for ${f.t} years, this rental would build about ${money(f.total)} in wealth on ${money(f.cash)} of your cash. ${flowLine} We assumed ${f.appRate}% yearly appreciation (${f.usesMarket ? 'your market' : 'the national average'}), ${f.rentRate}% rent growth, ${BTCF.expenseGrowth}% expense growth and a ${f.bracket}% tax bracket. Not tax advice; ask your CPA how depreciation applies to you.`;
	}
};

export const moreCalculators = [
	midTermCalculator,
	shortTermCalculator,
	strategyCalculator,
	btcfCalculator
];
