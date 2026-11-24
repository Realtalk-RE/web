import { formatValue, mortgagePayment } from '#lib/components/Calculator/calculators.js';
import { termStep, termYears } from '#lib/components/Calculator/cashFlow.js';

const num = (v, fallback = 0) => (v === '' || v == null ? fallback : Number(v) || fallback);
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

const UA_SHARE = 0.12;

const section8Calculator = {
	id: 'section-8',
	name: 'Section 8 rent',
	note: 'Add a bedroom?',
	pitch: 'What the housing authority will pay, and whether adding a bedroom pays for itself.',
	icon: 'key',
	title: 'Your Section 8 rental',
	source:
		'Fair market rent × the payment standard, minus the utility allowance when the tenant pays utilities',
	steps: [
		step(
			'fmrNow',
			'Fair market rent now',
			'HUD’s Small Area Fair Market Rent for this ZIP code and the bedrooms it has today. Search “HUD SAFMR” and the ZIP.',
			'What’s HUD’s fair market rent for the bedrooms it has now?',
			'$',
			'/mo',
			'2,100'
		),
		step(
			'fmrNew',
			'With one more bedroom',
			'The same HUD table, one bedroom up.',
			'And with one more bedroom?',
			'$',
			'/mo',
			'2,550'
		),
		step(
			'ps',
			'Payment standard',
			'Housing authorities pay 90 to 110% of fair market rent. Leave blank and we use 100%.',
			'What’s the local payment standard?',
			'',
			'% of fair rent',
			'100',
			true
		),
		choice(
			'utilities',
			'Who pays utilities',
			'When the tenant pays, the housing authority subtracts a utility allowance from your rent.',
			'Who pays utilities?',
			[
				{ value: 'tenant', label: 'The tenant' },
				{ value: 'owner', label: 'I do' }
			],
			'tenant'
		),
		step(
			'uaNow',
			'Utility allowance now',
			'On your housing authority’s website. Skip it and we estimate about 12% of the fair market rent.',
			'What’s the utility allowance now?',
			'$',
			'/mo',
			'250',
			true
		),
		step(
			'uaNew',
			'Allowance with the extra bedroom',
			'The allowance usually rises a little with each bedroom.',
			'And the allowance with one more bedroom?',
			'$',
			'/mo',
			'290',
			true
		),
		step(
			'cost',
			'Cost to add a bedroom',
			'Egress window, heat, smoke detector, a closet if your city needs one, and permits.',
			'What would it cost to add a legal bedroom?',
			'$',
			'',
			'5,000'
		)
	],
	fields: [
		{ label: 'Fair market rent', note: 'From HUD, per month', keys: ['fmrNow', 'fmrNew', 'ps'] },
		{ label: 'Utilities', note: 'Per month', keys: ['utilities', 'uaNow', 'uaNew'] },
		{ label: 'The conversion', note: 'One time', keys: ['cost'] }
	],
	figures(values) {
		const psEstimated = blank(values.ps);
		const ps = (psEstimated ? 100 : num(values.ps)) / 100;
		const tenantPays = (values.utilities || 'tenant') === 'tenant';
		const uaEstimated = tenantPays && (blank(values.uaNow) || blank(values.uaNew));
		const uaNow = tenantPays
			? blank(values.uaNow)
				? num(values.fmrNow) * UA_SHARE
				: num(values.uaNow)
			: 0;
		const uaNew = tenantPays
			? blank(values.uaNew)
				? num(values.fmrNew) * UA_SHARE
				: num(values.uaNew)
			: 0;
		const payNow = num(values.fmrNow) * ps;
		const payNew = num(values.fmrNew) * ps;
		const now = payNow - uaNow;
		const next = payNew - uaNew;
		const lift = next - now;
		const cost = num(values.cost);
		const payback = lift > 0 ? cost / lift : Infinity;
		return {
			ps,
			psEstimated,
			uaEstimated,
			tenantPays,
			uaNow,
			uaNew,
			payNow,
			payNew,
			now,
			next,
			lift,
			cost,
			payback
		};
	},
	run(values) {
		const f = this.figures(values);
		const paysBack = Number.isFinite(f.payback)
			? `Pays back in ${f.payback < 10 ? f.payback.toFixed(1) : Math.round(f.payback)} months`
			: 'The extra bedroom doesn’t raise the rent here';
		return {
			label: f.lift > 0 ? 'More rent from one more bedroom' : 'Rent change from one more bedroom',
			value: f.lift,
			format: 'money',
			per: '/mo',
			up: f.lift > 0,
			note: (() => {
				const guessed = [
					f.psEstimated && 'a 100% payment standard',
					f.uaEstimated && 'the utility allowance'
				].filter(Boolean);
				return guessed.length ? `${paysBack} · we estimated ${guessed.join(' and ')}` : paysBack;
			})(),
			rows: [
				{ label: 'Rent with the extra bedroom', amount: Math.max(0, f.next), lead: true },
				{ label: 'Rent now', amount: Math.max(0, f.now) },
				{ label: 'More each month', amount: Math.max(0, f.lift), display: money(f.lift) }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const pct = Math.round(f.ps * 100);
		return {
			groups: [
				{
					label: 'With one more bedroom',
					lines: [
						line(
							`Housing authority pays · ${pct}%`,
							f.payNew,
							'in',
							['fmrNew', 'ps'],
							f.psEstimated
						),
						...(f.tenantPays
							? [line('Utility allowance', f.uaNew, 'out', ['uaNew'], f.uaEstimated)]
							: [])
					]
				},
				{
					label: 'Minus the rent today',
					lines: [line('Contract rent now', f.now, 'out', ['fmrNow', 'ps', 'uaNow'])]
				}
			],
			totalNote: 'more rent each month',
			ratios: [
				{ label: 'Added a year', value: f.lift * 12, format: 'money', up: f.lift > 0 },
				{
					label: 'Return on the conversion',
					value: f.cost ? ((f.lift * 12) / f.cost) * 100 : 0,
					format: 'percent',
					up: f.lift > 0
				}
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const rule = f.tenantPays
			? 'That’s the payment standard minus the utility allowance, since the tenant pays utilities.'
			: 'You pay utilities, so the full payment standard applies.';
		if (f.lift <= 0)
			return `Adding a bedroom wouldn’t raise what the housing authority pays here. Rent stays about ${money(f.now)} a month. ${rule} Check legal bedroom rules with your city before you build.`;
		return `Adding a bedroom would raise the Section 8 rent from about ${money(f.now)} to ${money(f.next)} a month, ${money(f.lift)} more. The ${money(f.cost)} conversion pays for itself in about ${Math.round(f.payback)} months. ${rule} Check legal bedroom rules with your city before you build.`;
	}
};

const STRATEGIES = [
	{ key: 'ltr', name: 'Long-term', fee: 0.08, hours: 2 },
	{ key: 'mtr', name: 'Mid-term', fee: 0.15, hours: 8 },
	{ key: 'str', name: 'Short-term', fee: 0.2, hours: 20 }
];
const CLOSING_SHARE = 0.03;
const DEFAULT_OCCUPANCY = 65;

const strategyCalculator = {
	id: 'rental-strategy',
	name: 'Short, mid or long',
	note: 'Which pays most',
	pitch: 'Same house, three ways to rent it. See which one pays you the most for your time.',
	icon: 'calendar',
	title: 'Your rental',
	source:
		'Monthly cash flow as a long-term, mid-term and short-term rental, after expenses, management and the mortgage',
	steps: [
		termStep,
		step(
			'price',
			'Purchase price',
			'Closing costs are estimated at 3% of the price.',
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
		const mortgage = mortgagePayment(
			price * (1 - downPercent / 100),
			num(values.rate, 7),
			termYears(values)
		);
		const self = values.manage === 'self';
		const startCash = price * (downPercent / 100) + price * CLOSING_SHARE;
		const inputs = {
			ltr: { gross: num(values.ltrRent), opex: num(values.ltrOpex), furnish: 0 },
			mtr: {
				gross: num(values.mtrRent),
				opex: num(values.mtrOpex),
				furnish: num(values.mtrFurnish)
			},
			str: {
				gross: num(values.adr) * 30.4 * (occ / 100),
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

const BTCF = {
	closing: 0.03,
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
	['natural', 'Appreciation', 'Values rising with the national average'],
	['market', 'Market appreciation', 'Your market beating the national average'],
	['cashFlow', 'Cash flow', 'Rent left after every bill and the mortgage'],
	['forcedCash', 'Forced cash flow', 'Higher rent after improvements'],
	['rentGrowth', 'Rent growth', 'Rents rising faster than expenses'],
	['tax', 'Tax savings', 'Depreciation, straight-line over 27.5 years'],
	['paydown', 'Loan paydown', 'Your tenants paying down the loan']
];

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
		step(
			'asIs',
			'Worth today',
			'What it’s worth as it stands. Buying below it is buy equity. Leave blank and we use the price.',
			'What’s it worth today, as it stands?',
			'$',
			'',
			'420,000',
			true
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
			'Your lender’s quote.',
			'What’s the loan’s interest rate?',
			'',
			'%',
			'7'
		),
		step(
			'rehab',
			'Rehab',
			'Leave blank if you won’t change anything.',
			'What will the rehab cost?',
			'$',
			'',
			'40,000',
			true
		),
		step(
			'arv',
			'Value after rehab',
			'What it’s worth once the work is done. The value added beyond the rehab cost is forced equity.',
			'What will it be worth after the rehab?',
			'$',
			'',
			'500,000',
			true
		),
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
		step(
			'rentAfter',
			'Rent after improvements',
			'Leave blank if it stays the same.',
			'What will it rent for after improvements?',
			'$',
			'/mo',
			'3,200',
			true
		),
		step(
			'expensesAfter',
			'Expenses after improvements',
			'Leave blank if they stay the same.',
			'Monthly expenses after improvements?',
			'$',
			'/mo',
			'1,000',
			true
		),
		step(
			'hold',
			'Years you’ll hold it',
			'Leave blank and we use 10. The yearly return assumes you sell at the end.',
			'How many years will you hold it?',
			'',
			'years',
			'10',
			true
		)
	],
	fields: [
		{ label: 'The loan', loan: true, keys: ['term', 'price', 'down', 'rate'] },
		{ label: 'Value', note: 'What it’s worth', keys: ['asIs', 'rehab', 'arv'] },
		{
			label: 'Money in and out',
			note: 'Per month',
			keys: ['rent', 'expenses', 'rentAfter', 'expensesAfter']
		},
		{ label: 'The hold', note: 'Years', keys: ['hold'] }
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
		const app = BTCF.appreciation / 100;
		const gr = BTCF.rentGrowth / 100;
		const ge = BTCF.expenseGrowth / 100;
		const tr = BTCF.taxBracket / 100;
		const closing = price * BTCF.closing;
		const loan = price * (1 - downPercent / 100);
		const P = mortgagePayment(loan, rate, years);
		const debt = (y) => (y <= years ? P * 12 : 0);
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
			market: 0,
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
		return { t, pillars, cash, total, yearly, asIsEstimated, downEstimated, holdEstimated };
	},
	run(values) {
		const f = this.figures(values);
		const guessed = [
			f.asIsEstimated && 'it’s worth the price',
			f.downEstimated && '25% down',
			f.holdEstimated && 'a 10-year hold'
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
			natural: ['asIs', 'arv'],
			cashFlow: ['rent', 'expenses', 'price', 'down', 'rate'],
			forcedCash: ['rentAfter', 'expensesAfter'],
			rentGrowth: ['rentAfter', 'expensesAfter'],
			tax: ['price', 'rehab'],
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
		return `Held for ${f.t} years, this rental would build about ${money(f.total)} in wealth on ${money(f.cash)} of your cash. ${flowLine} We assumed 3.5% yearly appreciation and rent growth, 3% expense growth and a 24% tax bracket. Not tax advice; ask your CPA how depreciation applies to you.`;
	}
};

export const moreCalculators = [section8Calculator, strategyCalculator, btcfCalculator];
