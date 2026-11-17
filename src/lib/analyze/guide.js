import { defaults } from '#lib/components/Calculator/calculators.js';

const REPAIRS_AND_VACANCY_PERCENT = 15;
const DSCR_TARGET = 1.25;

export const chooser = [
	{
		question: 'Is this a rental worth owning?',
		when: 'You would hold the home and rent it out.',
		pick: ['cash-flow', 'cap-rate', 'house-hack'],
		tip: 'Not sure where to start? Cash flow. It tells you whether the home pays you or costs you every month.'
	},
	{
		question: 'Will a lender say yes?',
		when: 'You are buying with a loan that looks at the rent, not your paycheck.',
		pick: ['dscr']
	},
	{
		question: 'Am I fixing it up?',
		when: 'You are buying a worn home to repair, then sell it or refinance it.',
		pick: ['brrrr', 'flip']
	}
];

export const checks = [
	{
		title: 'Rent',
		body: 'Use what similar homes nearby actually rent for, not what the listing hopes for.'
	},
	{
		title: 'Tax and insurance',
		body: `Get real quotes. Until you do, we guess $${defaults.tax} a month for tax and $${defaults.ins} for insurance.`
	},
	{
		title: 'Repairs and vacancy',
		body: `We hold back ${REPAIRS_AND_VACANCY_PERCENT}% of the rent for both. A home that only works at zero is not a deal.`
	},
	{
		title: 'Rehab',
		body: 'Get a contractor’s bid before you offer. Repairs almost always cost more than the first guess.'
	}
];

export const assumptions = [
	{ label: 'Property tax', value: `$${defaults.tax} a month` },
	{ label: 'Insurance', value: `$${defaults.ins} a month` },
	{ label: 'Repairs and vacancy', value: `${REPAIRS_AND_VACANCY_PERCENT}% of rent` },
	{ label: 'BRRRR refinance', value: `${defaults.ltv}% of value` },
	{ label: 'Flip months held', value: `${defaults.months} months` },
	{
		label: 'Flip closing costs',
		value: `${defaults.buyCosts}% to buy, ${defaults.sellCosts}% to sell`
	},
	{ label: 'Flip holding costs', value: `${defaults.holdingRate}% of price a month` },
	{ label: 'DSCR lenders want', value: `${DSCR_TARGET} or more` }
];

export const leftOut =
	'Cash flow counts the mortgage, tax, insurance, and repairs and vacancy. Management fees, HOA dues and utilities you pay are not in it, so take them off what is left.';
