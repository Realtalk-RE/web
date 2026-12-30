import { LOAN_CLOSING, loanClosing } from './loan.js';

export const FLIP = {
	months: 6,
	agentFees: 6,
	titleEscrow: 1,
	sellClosing: 7,
	down: 10,
	rate: 11,
	points: 2,
	upkeep: 0.25
};

const num = (v, fallback = 0) =>
	v === '' || v == null || Number.isNaN(Number(v)) ? fallback : Number(v);
const blank = (v) => v === '' || v == null;
const pct = (n) => `${n}%`;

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

const sellGuess = (values) => (num(values.arv) * FLIP.sellClosing) / 100;
const sellBreakdown = (values) => [
	{ label: `Agent fees · ${FLIP.agentFees}%`, amount: (num(values.arv) * FLIP.agentFees) / 100 },
	{
		label: `Title and escrow · ${FLIP.titleEscrow}%`,
		amount: (num(values.arv) * FLIP.titleEscrow) / 100
	}
];

export const FLIP_FIX = {
	loanKeys: { down: 'flipDown', rate: 'flipRate' },
	interestOnly: true,
	pitch:
		'Sale price minus the purchase, rehab, closing on both ends, the loan and the months you hold it.',
	source: `Blank answers use ${pct(LOAN_CLOSING)} of the loan for closing costs, ${pct(FLIP.sellClosing)} of the sale price to sell, a hard money loan at ${pct(FLIP.down)} down, ${pct(FLIP.rate)} interest-only and ${FLIP.points} points, and ${pct(FLIP.upkeep)} of the price a month for taxes, insurance and utilities.`,
	steps: [
		step(
			'price',
			'Purchase price',
			'What you’re paying for it.',
			'What are you paying for it?',
			'$',
			'',
			'310,000'
		),
		step(
			'rehab',
			'Rehab',
			'Every contractor bid added up.',
			'What will the rehab cost?',
			'$',
			'',
			'60,000'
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
			`Hard money usually runs 10 to 13%, paid interest-only each month. Leave blank and we use ${FLIP.rate}%.`,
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
			'Sale price/ARV',
			'The after-repair value: what similar finished homes sold for.',
			'What will it sell for after the rehab?',
			'$',
			'',
			'465,000'
		),
		step(
			'months',
			'Months held',
			`From buying to selling. Leave blank and we assume ${FLIP.months}.`,
			'How many months will you hold it?',
			'',
			'months',
			String(FLIP.months),
			{ canSkip: true }
		),
		step(
			'sellClosing',
			'Costs to sell',
			`We suggest ${FLIP.agentFees}% of the sale price for the listing and buyer’s agents plus ${FLIP.titleEscrow}% for title and escrow. Use it if that’s right for your market, or type your own (add transfer taxes or seller credits if you expect them).`,
			'What will it cost to sell?',
			'$',
			'',
			'32,550',
			{ canSkip: true, guess: sellGuess, breakdown: sellBreakdown }
		)
	],
	fields: [
		{ label: 'Going in', note: 'What you spend', keys: ['price', 'rehab'] },
		{ label: 'The loan', note: 'On the purchase', keys: ['flipDown', 'flipRate', 'points'] },
		{ label: 'Coming out', note: 'When it sells', keys: ['arv', 'months', 'sellClosing'] }
	],
	figures(values) {
		const price = num(values.price);
		const rehab = num(values.rehab);
		const arv = num(values.arv);
		const monthsEstimated = blank(values.months);
		const months = monthsEstimated ? FLIP.months : num(values.months);
		const buyEstimated = blank(values.loanClosing);
		const sellEstimated = blank(values.sellClosing);
		const buyClosing = loanClosing(this, values);
		const sellClosing = sellEstimated ? sellGuess(values) : num(values.sellClosing);
		const loanEstimated = blank(values.flipDown) || blank(values.flipRate) || blank(values.points);
		const down = Math.min(100, Math.max(0, num(values.flipDown, FLIP.down)));
		const rate = num(values.flipRate, FLIP.rate);
		const points = blank(values.points) ? FLIP.points : num(values.points);
		const loan = price * (1 - down / 100);
		const pointsCost = loan * (points / 100);
		const interest = loan * (rate / 100 / 12) * months;
		const upkeep = price * (FLIP.upkeep / 100) * months;
		const closing = buyClosing + sellClosing;
		const holding = pointsCost + interest + upkeep;
		const profit = arv - price - rehab - closing - holding;
		const cashIn = price * (down / 100) + rehab + buyClosing + holding;
		return {
			price,
			rehab,
			arv,
			months,
			monthsEstimated,
			buyClosing,
			sellClosing,
			buyEstimated,
			sellEstimated,
			closing,
			down,
			rate,
			points,
			loan,
			loanEstimated,
			pointsCost,
			interest,
			upkeep,
			holding,
			cashIn,
			profit
		};
	},
	run(values) {
		const f = this.figures(values);
		const assumed = [
			f.monthsEstimated && `${FLIP.months} months`,
			f.loanEstimated && 'the loan terms',
			(f.buyEstimated || f.sellEstimated) && 'closing costs'
		].filter(Boolean);
		return {
			label: 'Profit after rehab and fees',
			value: f.profit,
			format: 'money',
			per: '',
			up: f.profit >= 0,
			note: assumed.length
				? `We assumed ${assumed.join(', ')}`
				: `${f.months} month${f.months === 1 ? '' : 's'} held`,
			rows: [
				{ label: 'Sale price/ARV', amount: f.arv, lead: true },
				{ label: 'Purchase', amount: f.price },
				{ label: 'Rehab', amount: f.rehab },
				{ label: 'Loan closing costs', amount: f.buyClosing, estimated: f.buyEstimated },
				{ label: 'Costs to sell', amount: f.sellClosing, estimated: f.sellEstimated },
				{
					label: 'Loan points and interest',
					amount: f.pointsCost + f.interest,
					estimated: f.loanEstimated
				},
				{ label: 'Taxes, insurance and utilities', amount: f.upkeep, estimated: true }
			]
		};
	},
	receipt(values) {
		const f = this.figures(values);
		const spent = f.price + f.rehab + f.closing + f.holding;
		const loanLines = f.loan
			? [
					line(
						`Loan points · ${f.points} on ${Math.round(f.loan).toLocaleString('en-US')}`,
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
				{ label: 'Money in', lines: [line('Sale price/ARV', f.arv, 'in', ['arv'])] },
				{
					label: 'Money out',
					lines: [
						line('Purchase', f.price, 'out', ['price']),
						line('Rehab', f.rehab, 'out', ['rehab']),
						line('Loan closing costs', f.buyClosing, 'out', ['price', 'flipDown'], f.buyEstimated),
						line(
							f.sellEstimated
								? `Costs to sell · ${FLIP.agentFees}% agents, ${FLIP.titleEscrow}% title and escrow`
								: 'Costs to sell',
							f.sellClosing,
							'out',
							['arv'],
							f.sellEstimated
						),
						...loanLines,
						line(
							`Taxes, insurance and utilities · ${f.months} months`,
							f.upkeep,
							'out',
							['price', 'months'],
							true
						)
					]
				}
			],
			totalNote: 'after rehab and every fee',
			ratios: [
				{
					label: 'Return on cost',
					value: spent ? (f.profit / spent) * 100 : 0,
					format: 'percent',
					up: f.profit >= 0
				},
				{ label: 'Cash you put in', value: f.cashIn, format: 'money', up: false },
				{ label: 'Total cost', value: spent, format: 'money', up: false }
			]
		};
	}
};
