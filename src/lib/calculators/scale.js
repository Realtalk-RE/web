import { formatValue, mortgagePayment } from '#lib/components/Calculator/calculators.js';
import { LOAN_CLOSING, closingOn } from './loan.js';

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

function loanFromPayment(payment, rate, years) {
	const r = rate / 1200;
	const n = years * 12;
	if (payment <= 0) return 0;
	return r ? (payment * (1 - Math.pow(1 + r, -n))) / r : payment * n;
}

const SCALE = { years: 5, ltv: 75, rate: 7.5, cashflow: 200, buyClosing: 0.03, refiClosing: 0.02 };
const EXPENSE_SHARE = 0.5;

export const brrrrScaleCalculator = {
	id: 'brrrr-scale',
	name: 'Scale with BRRRR',
	note: 'The numbers each deal must hit',
	pitch:
		'Not one deal: your whole plan. Tell us your cash and how many doors you want, and we show what every deal has to hit so your money keeps coming back for the next one.',
	icon: 'repost',
	title: 'Your BRRRR targets',
	source:
		'Buy closing 3% of price, refinance closing 2% of the new loan, 30-year refinance loan, and the 50% rule for expenses other than the mortgage',
	steps: [
		step(
			'cash',
			'Cash to start',
			'Everything you can put toward deals today.',
			'How much cash do you have to start?',
			'$',
			'',
			'80,000'
		),
		step(
			'goal',
			'Doors you want',
			'Your goal, in houses or units.',
			'How many doors do you want?',
			'',
			'doors',
			'10'
		),
		step(
			'years',
			'Years to get there',
			`Leave blank and we use ${SCALE.years}.`,
			'How many years do you want it to take?',
			'',
			'years',
			String(SCALE.years),
			true
		),
		step(
			'price',
			'Typical purchase price',
			'What the houses you’re targeting usually cost before rehab.',
			'What do you usually pay for a house?',
			'$',
			'',
			'150,000'
		),
		step(
			'rehab',
			'Typical rehab',
			'Your usual repair budget per house.',
			'What’s a typical rehab budget?',
			'$',
			'',
			'40,000'
		),
		step(
			'ltv',
			'Refinance loan-to-value',
			`How much of the appraisal the lender will lend. Leave blank and we use ${SCALE.ltv}%.`,
			'What loan-to-value does your refinance lender offer?',
			'',
			'%',
			String(SCALE.ltv),
			true
		),
		step(
			'rate',
			'Refinance rate',
			`Leave blank and we use ${SCALE.rate}%.`,
			'What rate do you expect on the refinance?',
			'',
			'%',
			String(SCALE.rate),
			true
		),
		step(
			'cashflow',
			'Cash flow per door',
			`What each door should leave you every month. Leave blank and we use ${money(SCALE.cashflow)}.`,
			'How much cash flow do you want from each door?',
			'$',
			'/mo',
			String(SCALE.cashflow),
			true
		)
	],
	fields: [
		{ label: 'Your plan', keys: ['cash', 'goal', 'years', 'cashflow'] },
		{ label: 'A typical deal', keys: ['price', 'rehab'] },
		{ label: 'The refinance', keys: ['ltv', 'rate'] }
	],
	figures(values) {
		const cash = num(values.cash);
		const goal = Math.max(1, Math.round(num(values.goal, 1)));
		const yearsEstimated = blank(values.years);
		const years = yearsEstimated ? SCALE.years : Math.max(1, num(values.years));
		const price = num(values.price);
		const rehab = num(values.rehab);
		const ltvEstimated = blank(values.ltv);
		const ltv = ltvEstimated ? SCALE.ltv : num(values.ltv);
		const rateEstimated = blank(values.rate);
		const rate = rateEstimated ? SCALE.rate : num(values.rate);
		const cashflowEstimated = blank(values.cashflow);
		const cashflow = cashflowEstimated ? SCALE.cashflow : num(values.cashflow);
		const closing = price * SCALE.buyClosing;
		const allIn = price + rehab + closing;
		const coversFirst = cash >= allIn;
		const leaveIn = coversFirst
			? Math.min(allIn, goal > 1 ? (cash - allIn) / (goal - 1) : cash)
			: cash / goal;
		const loan = Math.max(0, (allIn - leaveIn) / (1 - SCALE.refiClosing));
		const arv = ltv > 0 ? loan / (ltv / 100) : 0;
		const payment = mortgagePayment(loan, rate, 30);
		const rent = (payment + cashflow) / EXPENSE_SHARE;
		const perYear = goal / years;
		return {
			cash,
			goal,
			years,
			yearsEstimated,
			price,
			rehab,
			closing,
			allIn,
			ltv,
			ltvEstimated,
			rate,
			rateEstimated,
			cashflow,
			cashflowEstimated,
			coversFirst,
			leaveIn,
			loan,
			arv,
			payment,
			rent,
			perYear,
			monthsApart: perYear ? 12 / perYear : 0,
			buyShare: arv ? (allIn / arv) * 100 : 0,
			rentShare: allIn ? (rent / allIn) * 100 : 0
		};
	},
	estimatedNote(f) {
		return guessedNote([
			f.yearsEstimated && `${SCALE.years} years`,
			f.ltvEstimated && `${SCALE.ltv}% loan-to-value`,
			f.rateEstimated && `a ${SCALE.rate}% rate`,
			f.cashflowEstimated && `${money(SCALE.cashflow)}/mo per door`
		]);
	},
	run(values) {
		const f = this.figures(values);
		return {
			label: f.loan > 0 ? 'Each house must appraise for at least' : 'You can pay cash, all in, for',
			value: f.loan > 0 ? f.arv : f.allIn,
			format: 'money',
			per: '',
			up: false,
			note: this.estimatedNote(f),
			rows: [
				{ label: 'All-in cost per deal', amount: f.allIn, lead: true },
				{ label: 'Cash you can leave in each deal', amount: Math.max(0, f.leaveIn) },
				{ label: 'Refinance loan', amount: f.loan },
				{ label: 'Rent each door needs', amount: f.rent },
				{ label: 'Cash flow at your goal', amount: f.cashflow * f.goal }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{
					label: 'A typical deal',
					lines: [
						line('Purchase price', f.price, 'plain', ['price']),
						line('Rehab', f.rehab, 'plain', ['rehab']),
						line('Closing · 3%', f.closing, 'plain', ['price']),
						line('All in', f.allIn, 'plain', ['price', 'rehab'])
					]
				},
				{
					label: 'The refinance',
					lines: [
						line(`Loan · ${pct(f.ltv)} of the appraisal`, f.loan, 'plain', ['ltv'], f.ltvEstimated),
						line('Cash back after 2% closing', f.loan * (1 - SCALE.refiClosing), 'plain', ['ltv']),
						line('Cash left in the deal', Math.max(0, f.leaveIn), 'plain', ['cash', 'goal']),
						line('Mortgage', f.payment, 'plain', ['rate'], f.rateEstimated)
					]
				},
				{
					label: `Your goal · ${f.goal} doors in ${f.years} years`,
					lines: [
						line(
							'Cash flow a month, all doors',
							f.cashflow * f.goal,
							'plain',
							['cashflow', 'goal'],
							f.cashflowEstimated
						)
					]
				}
			],
			totalNote: f.loan > 0 ? 'the appraisal each house needs' : 'per deal, with no refinance',
			ratios: [
				...(f.loan > 0
					? [
							{
								label: 'Buy and rehab for at most',
								value: f.buyShare,
								format: 'percent',
								up: false
							}
						]
					: []),
				{ label: 'Rent each door needs', value: f.rent, format: 'money', up: false },
				{ label: 'Rent to all-in cost', value: f.rentShare, format: 'percent', up: false }
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const pace = `${f.goal} doors in ${f.years} years is about ${f.perYear.toFixed(1)} deals a year, one every ${Math.round(f.monthsApart)} months.`;
		if (!(f.loan > 0))
			return `${pace} With ${money(f.cash)} to start, you can pay cash for ${f.goal === 1 ? 'it' : 'every one'} at about ${money(f.allIn)} all in, so you don’t need a refinance. For ${money(f.cashflow)} a month per door, each one needs to rent for about ${money(f.rent)}.`;
		const start = f.coversFirst
			? `With ${money(f.cash)} to start, you can leave about ${money(f.leaveIn)} in each deal and still have enough to buy the next one.`
			: `${money(f.cash)} won’t cover a ${money(f.allIn)} purchase and rehab, so this assumes a hard-money or private lender funds it and you leave about ${money(f.leaveIn)} in each deal.`;
		return `${pace} ${start} To get the rest back, each house has to appraise for about ${money(f.arv)} after the rehab, so your all-in cost is no more than ${pct(f.buyShare)} of that value. For ${money(f.cashflow)} a month per door, each one needs to rent for about ${money(f.rent)}.`;
	}
};

const COMMERCIAL = {
	vacancy: 7,
	expenses: 35,
	down: 25,
	rate: 7,
	amort: 25,
	dscr: 1.25
};

export const commercialCalculator = {
	id: 'commercial',
	name: 'Commercial property',
	note: 'NOI, cap rate and DSCR',
	pitch:
		'Retail, office, industrial or 5+ unit apartments: run the numbers the way a commercial lender and buyer will.',
	icon: 'perspective',
	title: 'Your commercial deal',
	source: `Vacancy ${COMMERCIAL.vacancy}% and expenses ${COMMERCIAL.expenses}% of collected rent if skipped, ${COMMERCIAL.down}% down, ${COMMERCIAL.amort}-year amortization, closing ${LOAN_CLOSING}% of the loan, and lenders’ usual 1.25 DSCR minimum`,
	steps: [
		step(
			'price',
			'Purchase price',
			'The asking price, or what you plan to offer.',
			'What’s the price?',
			'$',
			'',
			'2,500,000'
		),
		step(
			'rent',
			'Gross rent',
			'All tenants together, plus parking, storage and other income.',
			'How much rent does it bring in each month?',
			'$',
			'/mo',
			'25,000'
		),
		step(
			'vacancy',
			'Vacancy',
			`Leave blank and we use ${COMMERCIAL.vacancy}%.`,
			'How much rent do you expect to lose to vacancy?',
			'',
			'%',
			String(COMMERCIAL.vacancy),
			true
		),
		step(
			'opex',
			'Operating expenses',
			`Tax, insurance, management, repairs, utilities and common areas that you pay, not the tenants. Leave blank and we use ${COMMERCIAL.expenses}% of collected rent.`,
			'What are the operating expenses each month?',
			'$',
			'/mo',
			'7,500',
			true
		),
		step(
			'down',
			'Down payment',
			`Commercial loans usually need 25 to 35%. Leave blank and we use ${COMMERCIAL.down}%.`,
			'How much are you putting down?',
			'',
			'%',
			String(COMMERCIAL.down),
			true
		),
		step(
			'rate',
			'Interest rate',
			`Your lender’s quote. Leave blank and we use ${COMMERCIAL.rate}%.`,
			'What’s the interest rate?',
			'',
			'%',
			String(COMMERCIAL.rate),
			true
		),
		step(
			'amort',
			'Amortization',
			`Commercial loans are usually paid off over 20 to 25 years. Leave blank and we use ${COMMERCIAL.amort}.`,
			'Over how many years is the loan paid off?',
			'',
			'years',
			String(COMMERCIAL.amort),
			true
		)
	],
	fields: [
		{ label: 'Money in', note: 'Per month', keys: ['rent', 'vacancy'] },
		{ label: 'Money out', note: 'Per month', keys: ['opex'] },
		{ label: 'The loan', keys: ['price', 'down', 'rate', 'amort'] }
	],
	figures(values) {
		const price = num(values.price);
		const gross = num(values.rent) * 12;
		const vacancyEstimated = blank(values.vacancy);
		const vacancyRate = vacancyEstimated ? COMMERCIAL.vacancy : num(values.vacancy);
		const vacancy = gross * (vacancyRate / 100);
		const collected = gross - vacancy;
		const opexEstimated = blank(values.opex);
		const opex = opexEstimated ? collected * (COMMERCIAL.expenses / 100) : num(values.opex) * 12;
		const noi = collected - opex;
		const downEstimated = blank(values.down);
		const down = downEstimated ? COMMERCIAL.down : num(values.down);
		const rateEstimated = blank(values.rate);
		const rate = rateEstimated ? COMMERCIAL.rate : num(values.rate);
		const amortEstimated = blank(values.amort);
		const amort = amortEstimated ? COMMERCIAL.amort : Math.max(1, num(values.amort));
		const loan = price * (1 - down / 100);
		const debt = mortgagePayment(loan, rate, amort) * 12;
		const cashIn = price * (down / 100) + closingOn(loan, values);
		const cashFlow = noi - debt;
		const maxLoan = loanFromPayment(noi / COMMERCIAL.dscr / 12, rate, amort);
		return {
			price,
			gross,
			vacancyRate,
			vacancyEstimated,
			vacancy,
			collected,
			opex,
			opexEstimated,
			noi,
			down,
			downEstimated,
			rate,
			rateEstimated,
			amort,
			amortEstimated,
			loan,
			debt,
			cashIn,
			cashFlow,
			cap: price ? (noi / price) * 100 : 0,
			dscr: debt ? noi / debt : 0,
			coc: cashIn ? (cashFlow / cashIn) * 100 : 0,
			debtYield: loan ? (noi / loan) * 100 : 0,
			maxLoan
		};
	},
	run(values) {
		const f = this.figures(values);
		return {
			label: 'Cash flow',
			value: f.cashFlow,
			format: 'money',
			per: '/yr',
			up: f.cashFlow > 0,
			note: guessedNote([
				f.vacancyEstimated && `${COMMERCIAL.vacancy}% vacancy`,
				f.opexEstimated && `expenses at ${COMMERCIAL.expenses}% of rent`,
				f.downEstimated && `${COMMERCIAL.down}% down`,
				f.rateEstimated && `a ${COMMERCIAL.rate}% rate`,
				f.amortEstimated && `${COMMERCIAL.amort}-year amortization`
			]),
			rows: [
				{ label: 'Gross rent a year', amount: f.gross, lead: true },
				{ label: 'Vacancy', amount: f.vacancy, estimated: f.vacancyEstimated },
				{ label: 'Operating expenses', amount: f.opex, estimated: f.opexEstimated },
				{ label: 'Net operating income', amount: f.noi },
				{ label: 'Loan payments', amount: f.debt }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		return {
			groups: [
				{
					label: 'Money in',
					lines: [line('Gross rent', f.gross, 'in', ['rent'])]
				},
				{
					label: 'Money out',
					lines: [
						line(`Vacancy · ${pct(f.vacancyRate)}`, f.vacancy, 'out', ['rent'], f.vacancyEstimated),
						line('Operating expenses', f.opex, 'out', ['opex'], f.opexEstimated),
						line('Loan payments', f.debt, 'out', ['price', 'rate'])
					]
				}
			],
			totalNote: 'a year',
			yearly: f.cashFlow,
			ratios: [
				{ label: 'Net operating income', value: f.noi, format: 'money', up: f.noi > 0 },
				{ label: 'Cap rate', value: f.cap, format: 'percent', up: f.cap > 0 },
				{ label: 'DSCR', value: f.dscr, format: 'ratio', up: f.dscr >= COMMERCIAL.dscr },
				{ label: 'Cash-on-cash', value: f.coc, format: 'percent', up: f.coc > 0 },
				{ label: 'Debt yield', value: f.debtYield, format: 'percent', up: f.debtYield >= 10 }
			]
		};
	},
	plain(values) {
		const f = this.figures(values);
		const lender =
			f.dscr >= COMMERCIAL.dscr
				? `The rent covers the loan ${f.dscr.toFixed(2)} times, above the 1.25 most lenders want.`
				: `The rent covers the loan only ${f.dscr.toFixed(2)} times; most lenders want 1.25, which caps the loan near ${money(f.maxLoan)}. Expect to put more down or negotiate the price.`;
		return `After vacancy and expenses, it nets ${money(f.noi)} a year, a ${pct(f.cap)} cap rate on ${money(f.price)}. After loan payments you keep ${money(f.cashFlow)} a year, ${pct(f.coc)} on the ${money(f.cashIn)} you put in. ${lender}`;
	}
};
