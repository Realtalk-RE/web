import { mortgagePayment } from '#lib/components/Calculator/calculators.js';
import { cashFlowSteps, hoaDues, setAsideShare } from '#lib/components/Calculator/cashFlow.js';
import { LENDER_MINIMUM } from './dealScore.js';
import { FLIP } from './flip.js';
import { LOAN_CLOSING, loanClosing } from './loan.js';

export const BRRRR = { months: 6, ltv: 75, upkeep: 0.25, refiRate: 7.25, refiClosing: 2, term: 30 };

const RENTAL_KEYS = ['rent', 'tax', 'ins', 'hoa', 'vacancy', 'maintenance', 'capex', 'management'];
const rentalSteps = RENTAL_KEYS.map((key) => cashFlowSteps.find((s) => s.key === key));

const num = (v, fallback = 0) =>
	v === '' || v == null || Number.isNaN(Number(v)) ? fallback : Number(v);
const blank = (v) => v === '' || v == null;

const step = (key, label, hint, question, prefix, suffix, placeholder, extra = {}) => ({
	key,
	label,
	hint,
	question,
	prefix,
	suffix,
	placeholder,
	...extra
});

const line = (label, amount, kind, needs, estimated = false) => ({
	label,
	amount,
	kind,
	needs,
	estimated
});

const refiLoan = (values) => num(values.arv) * (num(values.ltv, BRRRR.ltv) / 100);

export const BRRRR_FIX = {
	costBase: 'arv',
	loanKeys: { down: 'flipDown', rate: 'flipRate' },
	interestOnly: true,
	pitch:
		'The refi loan minus everything the deal cost: purchase, rehab, the loan and the months until the refi.',
	source: `Blank answers use a ${BRRRR.refiRate}% ${BRRRR.term}-year refi with closing costs of ${BRRRR.refiClosing}% of the refi loan, tax and insurance from state averages on the value after rehab, 5% each of rent for vacancy, repairs and capex, a hard money loan at ${FLIP.down}% down, ${FLIP.rate}% interest-only and ${FLIP.points} points, closing costs of ${LOAN_CLOSING}% of the loan, ${BRRRR.months} months to the refi, a ${BRRRR.ltv}% refi, and ${BRRRR.upkeep}% of the price a month for taxes, insurance and utilities.`,
	steps: [
		step(
			'price',
			'Purchase price',
			'What you’re paying for it.',
			'What are you paying for it?',
			'$',
			'',
			'240,000'
		),
		step(
			'rehab',
			'Rehab',
			'Every contractor bid added up.',
			'What will the rehab cost?',
			'$',
			'',
			'45,000'
		),
		step(
			'flipDown',
			'Down payment',
			`Of the purchase price. Hard money lenders usually want 10 to 20%. Paying cash? Enter 100. Leave blank and we use ${FLIP.down}%.`,
			'How much are you putting down?',
			'',
			'%',
			String(FLIP.down),
			{ canSkip: true }
		),
		step(
			'flipRate',
			'Interest rate',
			`Hard money usually runs 10 to 13%, paid interest-only each month until the refi. Leave blank and we use ${FLIP.rate}%.`,
			'What’s the loan’s interest rate?',
			'',
			'%',
			String(FLIP.rate),
			{ canSkip: true }
		),
		step(
			'points',
			'Loan points',
			`Each point is 1% of the loan, paid at closing. Leave blank and we use ${FLIP.points}.`,
			'How many points does the lender charge?',
			'',
			'points',
			String(FLIP.points),
			{ canSkip: true, decimal: true }
		),
		step(
			'arv',
			'Value after rehab',
			'The after-repair value (ARV): what it will appraise for once it’s done.',
			'What will it be worth after the rehab?',
			'$',
			'',
			'340,000'
		),
		step(
			'months',
			'Months to the refi',
			`From buying to the new loan. Leave blank and we assume ${BRRRR.months}.`,
			'How many months until you refinance?',
			'',
			'months',
			String(BRRRR.months),
			{ canSkip: true }
		),
		step(
			'ltv',
			'Refi loan',
			`Leave blank and we assume ${BRRRR.ltv}% of the value.`,
			'How much will the lender refinance?',
			'',
			'% of value',
			String(BRRRR.ltv),
			{ canSkip: true }
		),
		step(
			'refiRate',
			'Refi rate',
			`The new ${BRRRR.term}-year loan that pays off the hard money. Investor loans usually run a bit above owner rates. Leave blank and we use ${BRRRR.refiRate}%.`,
			'What’s the rate on the refi loan?',
			'',
			'%',
			String(BRRRR.refiRate),
			{ canSkip: true, decimal: true }
		),
		step(
			'refiClosing',
			'Refi closing costs',
			`Lender, title and appraisal on the new loan. We work it out as ${BRRRR.refiClosing}% of the refi loan; type your own to replace it.`,
			'What are the closing costs on the refi?',
			'$',
			'',
			'',
			{
				canSkip: true,
				skipLabel: `Use ${BRRRR.refiClosing}% of the refi loan`,
				guess: (values) => refiLoan(values) * (BRRRR.refiClosing / 100)
			}
		),
		...rentalSteps
	],
	fields: [
		{ label: 'Going in', note: 'What you spend', keys: ['price', 'rehab'] },
		{ label: 'The loan', note: 'On the purchase', keys: ['flipDown', 'flipRate', 'points'] },
		{
			label: 'The refi',
			note: 'After the rehab',
			keys: ['arv', 'months', 'ltv', 'refiRate', 'refiClosing']
		},
		{ label: 'Money in', note: 'Per month', keys: ['rent'] },
		{ label: 'Bills', note: 'Per month', keys: ['tax', 'ins', 'hoa'] },
		{
			label: 'Set aside',
			note: 'Share of rent',
			keys: ['vacancy', 'maintenance', 'capex', 'management']
		}
	],
	figures(values) {
		const price = num(values.price);
		const rehab = num(values.rehab);
		const arv = num(values.arv);
		const ltvEstimated = blank(values.ltv);
		const ltv = ltvEstimated ? BRRRR.ltv : num(values.ltv);
		const monthsEstimated = blank(values.months);
		const months = monthsEstimated ? BRRRR.months : num(values.months);
		const loanEstimated = blank(values.flipDown) || blank(values.flipRate) || blank(values.points);
		const down = Math.min(100, Math.max(0, num(values.flipDown, FLIP.down)));
		const rate = num(values.flipRate, FLIP.rate);
		const points = blank(values.points) ? FLIP.points : num(values.points);
		const purchaseLoan = price * (1 - down / 100);
		const closingEstimated = blank(values.loanClosing);
		const buyCosts = loanClosing(this, values);
		const pointsCost = purchaseLoan * (points / 100);
		const interest = purchaseLoan * (rate / 1200) * months;
		const upkeep = price * (BRRRR.upkeep / 100) * months;
		const cost = price + rehab + buyCosts + pointsCost + interest + upkeep;
		const cashIn = cost - purchaseLoan;
		const loan = arv * (ltv / 100);
		const refiRateEstimated = blank(values.refiRate);
		const refiRate = refiRateEstimated ? BRRRR.refiRate : num(values.refiRate);
		const refiClosingEstimated = blank(values.refiClosing);
		const refiClosing = refiClosingEstimated
			? loan * (BRRRR.refiClosing / 100)
			: num(values.refiClosing);
		const payment = loan > 0 ? mortgagePayment(loan, refiRate, BRRRR.term) : 0;
		const rent = num(values.rent);
		const taxEstimated = blank(values.tax);
		const insEstimated = blank(values.ins);
		const tax = num(values.tax);
		const ins = num(values.ins);
		const hoa = hoaDues(values);
		const reserves = rent * setAsideShare(values);
		const noi = rent - tax - ins - hoa - reserves;
		const cashFlow = noi - payment;
		const dscr = payment > 0 ? rent / (payment + tax + ins + hoa) : 0;
		const back = loan - refiClosing - cost;
		return {
			refiRate,
			refiRateEstimated,
			refiClosing,
			refiClosingEstimated,
			payment,
			rent,
			tax,
			ins,
			hoa,
			taxEstimated,
			insEstimated,
			reserves,
			noi,
			cashFlow,
			dscr,
			price,
			rehab,
			arv,
			ltv,
			ltvEstimated,
			months,
			monthsEstimated,
			down,
			rate,
			points,
			loanEstimated,
			purchaseLoan,
			buyCosts,
			closingEstimated,
			pointsCost,
			interest,
			upkeep,
			cost,
			cashIn,
			loan,
			back
		};
	},
	run(values) {
		const f = this.figures(values);
		const assumed = [
			f.ltvEstimated && `a ${BRRRR.ltv}% refi`,
			f.monthsEstimated && `${BRRRR.months} months`,
			f.loanEstimated && 'the loan terms'
		].filter(Boolean);
		return {
			label: f.back >= 0 ? 'Cash back after the refi' : 'Cash left in the deal',
			value: f.back >= 0 ? f.back : -f.back,
			format: 'money',
			per: '',
			up: f.back >= 0,
			note: assumed.length ? `We assumed ${assumed.join(', ')}` : `${f.ltv}% refi`,
			rows: [
				{ label: 'Refi loan', amount: f.loan, lead: true, estimated: f.ltvEstimated },
				{ label: 'Purchase', amount: f.price },
				{ label: 'Rehab', amount: f.rehab },
				{ label: 'Loan closing costs', amount: f.buyCosts, estimated: f.closingEstimated },
				{ label: 'Refi closing costs', amount: f.refiClosing, estimated: f.refiClosingEstimated },
				{
					label: 'Loan points and interest',
					amount: f.pointsCost + f.interest,
					estimated: f.loanEstimated
				},
				{ label: 'Taxes, insurance and utilities', amount: f.upkeep, estimated: true },
				f.rent > 0 && {
					label: 'Cash flow after the refi',
					amount: f.cashFlow,
					display: `${f.cashFlow < 0 ? '−' : ''}$${Math.round(Math.abs(f.cashFlow)).toLocaleString('en-US')}/mo`
				}
			].filter(Boolean)
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const loanLines = f.purchaseLoan
			? [
					line(
						`Loan points · ${f.points}`,
						f.pointsCost,
						'out',
						['price', 'flipDown', 'points'],
						f.loanEstimated
					),
					line(
						`Interest · ${f.rate}% for ${f.months} months`,
						f.interest,
						'out',
						['price', 'flipDown', 'flipRate', 'months'],
						f.loanEstimated
					)
				]
			: [];
		return {
			groups: [
				{
					label: 'Money in',
					lines: [
						line(`Refi loan · ${f.ltv}% of value`, f.loan, 'in', ['arv', 'ltv'], f.ltvEstimated)
					]
				},
				{
					label: 'Money out',
					lines: [
						line('Purchase', f.price, 'out', ['price']),
						line('Rehab', f.rehab, 'out', ['rehab']),
						line(
							'Loan closing costs',
							f.buyCosts,
							'out',
							['price', 'flipDown'],
							f.closingEstimated
						),
						...loanLines,
						line(
							'Refi closing costs',
							f.refiClosing,
							'out',
							['arv', 'ltv', 'refiClosing'],
							f.refiClosingEstimated
						),
						line(
							`Taxes, insurance and utilities · ${f.months} months`,
							f.upkeep,
							'out',
							['price', 'months'],
							true
						)
					]
				},
				{
					label: 'Each month after the refi',
					lines: [
						line('Rent', f.rent, 'in', ['rent']),
						line(
							`Refi payment · ${f.refiRate}% · ${BRRRR.term} yr`,
							f.payment,
							'out',
							['arv', 'ltv', 'refiRate'],
							f.refiRateEstimated
						),
						line('Property tax', f.tax, 'out', ['tax'], f.taxEstimated),
						line('Insurance', f.ins, 'out', ['ins'], f.insEstimated),
						f.hoa > 0 && line('HOA', f.hoa, 'out', ['hoa']),
						line(
							`Vacancy, repairs, capex and management · ${Math.round(setAsideShare(values) * 100)}% of rent`,
							f.reserves,
							'out',
							['rent', 'vacancy', 'maintenance', 'capex', 'management']
						)
					].filter(Boolean)
				}
			],
			totalNote: f.back >= 0 ? 'back in your pocket' : 'still tied up in the deal',
			ratios: [
				{
					label: 'Cash flow after the refi',
					value: f.cashFlow,
					format: 'money',
					up: f.cashFlow >= 0
				},
				{
					label: 'DSCR after the refi',
					value: f.dscr,
					format: 'ratio',
					up: f.dscr >= LENDER_MINIMUM
				},
				{ label: 'Cash you put in', value: f.cashIn, format: 'money', up: false }
			]
		};
	}
};
