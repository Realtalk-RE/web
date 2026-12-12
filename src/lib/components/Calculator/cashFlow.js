
export const MORTGAGE_TERMS = [10, 15, 20, 30, 40, 50];
export const DEFAULT_TERM = 30;

export const termStep = {
	key: 'term',
	label: 'Loan term',
	short: 'Term',
	hint: 'Longer terms lower the payment and cost more interest.',
	question: 'How long is the loan?',
	prefix: '',
	suffix: '',
	placeholder: '',
	default: String(DEFAULT_TERM),
	options: MORTGAGE_TERMS.map((years) => ({ value: String(years), label: `${years} years` }))
};

export const cashFlowSteps = [
	{
		key: 'price',
		label: 'Purchase price',
		short: 'Price',
		hint: 'The listed price. A counter offer changes everything below.',
		question: 'What’s the price?',
		prefix: '$',
		suffix: '',
		placeholder: '412,500'
	},
	{
		key: 'down',
		label: 'Down payment',
		short: 'Down',
		hint: 'Most lenders want 20 to 25% on a rental.',
		question: 'How much are you putting down?',
		prefix: '',
		suffix: '%',
		placeholder: '25'
	},
	{
		key: 'rate',
		label: 'Interest rate',
		short: 'Rate',
		hint: 'Your quote, or today’s 30-year average for investors.',
		question: 'What’s your interest rate?',
		prefix: '',
		suffix: '%',
		placeholder: '6.75'
	},
	termStep,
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
		short: 'Tax',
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
	},
	{
		key: 'hoa',
		label: 'HOA',
		hint: 'Condo or HOA dues. Leave blank if there are none.',
		question: 'HOA dues each month?',
		prefix: '$',
		suffix: '/mo',
		placeholder: '0',
		canSkip: true
	},
	{
		key: 'vacancy',
		label: 'Vacancy',
		hint: 'Share of rent lost between tenants. 5% is about 2½ weeks a year.',
		question: 'How much rent do you lose to vacancy?',
		prefix: '',
		suffix: '%',
		placeholder: '5',
		canSkip: true
	},
	{
		key: 'maintenance',
		label: 'Maintenance',
		short: 'Repairs',
		hint: 'Share of rent for everyday repairs. Older homes need more.',
		question: 'How much rent goes to repairs?',
		prefix: '',
		suffix: '%',
		placeholder: '5',
		canSkip: true
	},
	{
		key: 'capex',
		label: 'Capital expenditures',
		short: 'CapEx',
		hint: 'Share of rent saved for big replacements like the roof, HVAC and water heater.',
		question: 'How much rent do you save for big replacements?',
		prefix: '',
		suffix: '%',
		placeholder: '5',
		canSkip: true
	},
	{
		key: 'management',
		label: 'Property management',
		short: 'Manager',
		hint: 'Managers charge 8 to 10% of rent. Leave blank if you manage it yourself.',
		question: 'What does the property manager charge?',
		prefix: '',
		suffix: '%',
		placeholder: '0',
		canSkip: true
	}
];

export const estimates = { tax: 150, ins: 120 };

export const expenseDefaults = { hoa: 0, vacancy: 5, maintenance: 5, capex: 5, management: 0 };

export const isBlank = (value) => value === '' || value == null;

const blankOr = (value, fallback) => (isBlank(value) ? fallback : Number(value) || 0);

export function setAsideShare(values) {
	return (
		(blankOr(values?.vacancy, expenseDefaults.vacancy) +
			blankOr(values?.maintenance, expenseDefaults.maintenance) +
			blankOr(values?.capex, expenseDefaults.capex) +
			blankOr(values?.management, expenseDefaults.management)) /
		100
	);
}

export function hoaDues(values) {
	return blankOr(values?.hoa, expenseDefaults.hoa);
}

export function cleanNumber(text) {
	return String(text)
		.replace(/[^0-9.]/g, '')
		.slice(0, 9);
}

export function money(n) {
	return (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US');
}

export function termYears(values) {
	const years = Number(values?.term);
	return MORTGAGE_TERMS.includes(years) ? years : DEFAULT_TERM;
}

export function monthlyPayment(loan, annualRatePercent, years = DEFAULT_TERM) {
	const months = years * 12;
	const monthlyRate = annualRatePercent / 1200;
	return monthlyRate
		? (loan * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months))
		: loan / months;
}

export function cashFlow(values, price) {
	const cost = price || Number(values.price) || 0;
	const down = (values.down === '' || values.down == null ? 25 : Number(values.down) || 0) / 100;
	const rate = Number(values.rate) || 6.75;
	const rent = Number(values.rent) || 0;
	const loan = cost * (1 - down);
	const mortgage = monthlyPayment(loan, rate, termYears(values));
	const taxEstimated = values.tax === '';
	const insEstimated = values.ins === '';
	const tax = taxEstimated ? estimates.tax : Number(values.tax);
	const ins = insEstimated ? estimates.ins : Number(values.ins);
	const hoa = hoaDues(values);
	const vacancy = (rent * blankOr(values.vacancy, expenseDefaults.vacancy)) / 100;
	const maintenance = (rent * blankOr(values.maintenance, expenseDefaults.maintenance)) / 100;
	const capex = (rent * blankOr(values.capex, expenseDefaults.capex)) / 100;
	const management = (rent * blankOr(values.management, expenseDefaults.management)) / 100;
	const reserves = vacancy + maintenance + capex + management;
	return {
		rent,
		mortgage,
		tax,
		ins,
		hoa,
		vacancy,
		maintenance,
		capex,
		management,
		reserves,
		cashFlow: rent - mortgage - tax - ins - hoa - reserves,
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
		result.hoa > 0 && { label: 'HOA', amount: result.hoa },
		{ label: 'Vacancy', amount: result.vacancy },
		{ label: 'Maintenance', amount: result.maintenance },
		{ label: 'Capital expenditures', amount: result.capex },
		result.management > 0 && { label: 'Property management', amount: result.management }
	].filter(Boolean);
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
		estimate: 'We used a $120/mo placeholder. A real quote replaces it.'
	},
	{
		key: 'hold',
		question: 'How long could you hold it if it stays negative?',
		answers: ['Under 1 year', '1–3 years', '3+ years', 'Not sure'],
		estimate: 'We planned for 5 years.'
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

const COUNTER_SHARE = 0.95;

export function nextStepPlan(values, answers) {
	const counterOffer = Math.round(((Number(values.price) || 0) * COUNTER_SHARE) / 1000) * 1000;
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
				? 'Get a real insurance quote. $120 is a placeholder in these numbers.'
				: 'Your insurance quote is in. Lock it before you close.',
			`Counter at ${money(counterOffer)}. That moves cash flow to about ${money(countered.cashFlow)} a month.`,
			'Ask the seller for 12 months of utility bills and the last two water heater invoices.'
		]
	};
}
