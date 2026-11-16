
export const cashFlowSteps = [
	{
		key: 'price',
		label: 'Purchase price',
		hint: 'The listed price. A counter offer changes everything below.',
		question: 'What’s the price?',
		prefix: '$',
		suffix: '',
		placeholder: '412,500'
	},
	{
		key: 'down',
		label: 'Down payment',
		hint: 'Most lenders want 20 to 25% on a rental.',
		question: 'How much are you putting down?',
		prefix: '',
		suffix: '%',
		placeholder: '25'
	},
	{
		key: 'rate',
		label: 'Interest rate',
		hint: 'Your quote, or today’s 30-year average for investors.',
		question: 'What’s your interest rate?',
		prefix: '',
		suffix: '%',
		placeholder: '6.75'
	},
	{
		key: 'rent',
		label: 'Rent',
		hint: 'What similar homes nearby rent for.',
		question: 'What will it rent for each month?',
		prefix: '$',
		suffix: '/mo',
		placeholder: '2,450'
	},
	{
		key: 'tax',
		label: 'Property tax',
		hint: 'Leave blank and we estimate it.',
		question: 'Property tax each month?',
		prefix: '$',
		suffix: '/mo',
		placeholder: '150',
		canSkip: true
	},
	{
		key: 'ins',
		label: 'Insurance',
		hint: 'Leave blank and we estimate it.',
		question: 'Insurance each month?',
		prefix: '$',
		suffix: '/mo',
		placeholder: '120',
		canSkip: true
	}
];

export const estimates = { tax: 150, ins: 120 };

export function cleanNumber(text) {
	return String(text)
		.replace(/[^0-9.]/g, '')
		.slice(0, 9);
}

export function money(n) {
	return (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US');
}

export function cashFlow(values, price) {
	const cost = price || Number(values.price) || 0;
	const down = (values.down === '' || values.down == null ? 25 : Number(values.down) || 0) / 100;
	const rate = (Number(values.rate) || 6.75) / 1200;
	const rent = Number(values.rent) || 0;
	const loan = cost * (1 - down);
	const mortgage = rate ? (loan * rate) / (1 - Math.pow(1 + rate, -360)) : loan / 360;
	const taxEstimated = values.tax === '';
	const insEstimated = values.ins === '';
	const tax = taxEstimated ? estimates.tax : Number(values.tax);
	const ins = insEstimated ? estimates.ins : Number(values.ins);
	const reserves = rent * 0.15;
	return {
		rent,
		mortgage,
		tax,
		ins,
		reserves,
		cashFlow: rent - mortgage - tax - ins - reserves,
		taxEstimated,
		insEstimated
	};
}

export function cashFlowRows(result) {
	return [
		{ label: 'Rent', amount: result.rent, lead: true },
		{ label: 'Mortgage', amount: result.mortgage },
		{ label: 'Property tax', amount: result.tax, estimated: result.taxEstimated },
		{ label: 'Insurance', amount: result.ins, estimated: result.insEstimated },
		{ label: 'Repairs and vacancy', amount: result.reserves }
	];
}

export function estimateNote(result) {
	const guessed = [result.taxEstimated && 'tax', result.insEstimated && 'insurance'].filter(
		Boolean
	);
	return guessed.length ? `We estimated ${guessed.join(' and ')}` : 'No estimates';
}

export const nextStepQuestions = [
	{ key: 'first', question: 'Is this your first rental?', answers: ['Yes', 'No'] },
	{
		key: 'ins',
		question: 'Do you have an insurance quote?',
		input: true,
		placeholder: '$ per month',
		answers: ['I don’t know'],
		estimate: 'We used $120/mo, the median of 42 member quotes in Mesa.'
	},
	{
		key: 'hold',
		question: 'How long could you hold it if it stays negative?',
		answers: ['Under 1 year', '1–3 years', '3+ years', 'Not sure'],
		estimate: 'Most members with one door hold 5+ years, so we planned for 5.'
	},
	{
		key: 'gap',
		question: 'What’s the most you could add each month?',
		input: true,
		placeholder: '$ per month',
		answers: ['Not sure'],
		estimate: 'We assumed $200 a month. Change it anytime.'
	}
];

export function isUnsure(answer) {
	return /know|Not sure/.test(answer);
}

export function nextStepPlan(values, answers, counterOffer = 395000) {
	const result = cashFlow(values);
	const gap = answers[3]?.answer ?? '';
	const room = gap.includes('$') ? Number(gap.replace(/[^0-9]/g, '')) : 200;
	const verdict =
		result.cashFlow >= 0
			? 'It pays for itself. Here’s how to keep it that way.'
			: room >= -result.cashFlow
				? 'You can carry it, but only just.'
				: 'The gap is bigger than you can cover.';
	const countered = cashFlow(values, counterOffer);
	return {
		verdict,
		steps: [
			answers[1]?.estimated
				? 'Get a real insurance quote. $120 is our biggest guess in these numbers.'
				: 'Your insurance quote is in. Lock it before you close.',
			`Counter at ${money(counterOffer)}. That moves cash flow to about ${money(countered.cashFlow)} a month.`,
			'Ask the seller for 12 months of utility bills and the last two water heater invoices.'
		]
	};
}
