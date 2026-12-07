import { calculators as designCalculators } from '#lib/components/Calculator/calculators.js';
import { moreCalculators } from './more.js';
import { planningCalculators } from './planning.js';
import { brrrrScaleCalculator, commercialCalculator } from './scale.js';
import { withFixes } from './fixes.js';
import { homeCostCalculator } from './home.js';
import { section8CashFlowCalculator } from './section8.js';
import { taxCalculator } from './taxes.js';
import { goalCalculators } from './goals.js';
import { zipFrom } from './hudRent.js';

const designIds = new Set(designCalculators.map((c) => c.id));

export const calculators = [
	...designCalculators.map(withFixes),
	...[
		...moreCalculators,
		...planningCalculators,
		brrrrScaleCalculator,
		commercialCalculator,
		homeCostCalculator,
		section8CashFlowCalculator,
		taxCalculator,
		...goalCalculators
	].filter((c) => !designIds.has(c.id))
];

export const pages = [
	{
		id: 'build-a-portfolio',
		name: 'The Sneaky Rental',
		note: 'House hack your way to a portfolio',
		icon: 'grid',
		steps: []
	}
];

export function findCalculator(id) {
	return calculators.find((c) => c.id === id) ?? null;
}

// The tabs across the top of /analyze. Each group below names the tab it sits in.
// "Deals" holds the property form and the goal cards; Plan and Taxes list their
// groups' calculators under headings; Look up finds numbers by ZIP and the store prices the
// rehab uses; Saved lists the properties a member has saved.
export const analyzeTabs = [
	{ id: 'deal', label: 'Deals' },
	{ id: 'plan', label: 'Plan' },
	{ id: 'taxes', label: 'Taxes' },
	{ id: 'lookup', label: 'Look up' },
	{ id: 'saved', label: 'Saved' }
];

// The /analyze page shows these goals. On "Deals" they are cards that fold open in place.
// `prefill` lists the calculators that take a saved property's numbers; leave it
// out to prefill every one. Calculators not about one house aren't listed.
export const calculatorGroups = [
	{
		id: 'rent',
		tab: 'deal',
		title: 'Rentals',
		icon: 'home',
		intro: 'Long-term, mid-term, short-term, Section 8 and small multifamily, or compare them all.',
		ids: [
			'cash-flow',
			'mid-term',
			'short-term',
			'section-8-cash-flow',
			'small-multifamily',
			'rental-strategy'
		],
		tiles: {
			'cash-flow': { name: 'Cash Flow (long term)', note: 'Traditional, 12-month lease' }
		}
	},
	{
		id: 'fix',
		tab: 'deal',
		title: 'Fixer-uppers',
		icon: 'wrench',
		intro: 'Budget the rehab, then refinance and keep it, or sell it.',
		ids: ['rehab', 'brrrr', 'flip']
	},
	{
		id: 'deal',
		tab: 'deal',
		title: 'Make a deal',
		icon: 'tag',
		intro:
			'What to offer, what it earns, whether a lender says yes, and when to refinance or sell.',
		ids: ['max-offer', 'cap-rate', 'dscr', 'refinance', 'sell-or-keep', 'commercial']
	},
	{
		id: 'home',
		tab: 'plan',
		title: 'Your home',
		icon: 'key',
		intro: 'How much house fits your budget, renting vs. buying, and house hacking.',
		ids: ['when-can-i-buy', 'afford', 'rent-vs-buy', 'house-hack', 'home-cost'],
		prefill: ['when-can-i-buy', 'house-hack', 'home-cost']
	},
	{
		id: 'grow',
		tab: 'taxes',
		title: 'Taxes and wealth',
		icon: 'growth',
		intro: 'How your income is taxed, and every way real estate builds wealth.',
		ids: ['taxes', 'better-than-cash-flow'],
		prefill: ['better-than-cash-flow']
	},
	{
		id: 'portfolio',
		tab: 'plan',
		title: 'Build a portfolio',
		icon: 'layers',
		intro: 'Step-by-step ways to grow from one house to many.',
		ids: ['freedom-number', 'build-a-portfolio', 'brrrr-scale'],
		prefill: []
	}
];

const findTile = (id) => findCalculator(id) ?? pages.find((p) => p.id === id) ?? null;

export function groupedCalculators() {
	const placed = new Set(calculatorGroups.flatMap((g) => g.ids));
	const groups = calculatorGroups.map((g) => ({
		...g,
		calculators: g.ids
			.map(findTile)
			.filter(Boolean)
			.map((c) => ({ ...c, ...(g.tiles?.[c.id] ?? {}) }))
	}));
	const rest = calculators.filter((c) => !placed.has(c.id));
	if (rest.length)
		groups.push({
			id: 'more',
			tab: 'deal',
			title: 'More calculators',
			icon: 'grid',
			intro: '',
			calculators: rest
		});
	return groups;
}

export const ALIASES = {
	'rental-strategy': { ltrRent: 'rent' },
	'house-hack': { rent: null, down: null },
	'rent-vs-buy': { down: null },
	'home-cost': { down: null },
	'section-8-cash-flow': { marketRent: 'rent' },
	refinance: { rate: null },
	'brrrr-scale': { rate: null }
};

export function prefillHref(calculator, property) {
	const href = `/analyze/${calculator.id}`;
	if (!property) return href;
	const aliases = ALIASES[calculator.id] ?? {};
	const source = {
		...property,
		zip: zipFrom(property.address),
		beds: property.details?.bedrooms ?? ''
	};
	const pairs = calculator.steps
		.map((s) => {
			const from = s.key in aliases ? aliases[s.key] : s.key;
			const value = from ? source[from] : '';
			return [s.key, value == null ? '' : String(value)];
		})
		.filter(([, value]) => value !== '');
	return pairs.length ? `${href}?${new URLSearchParams([...pairs, ['from', 'property']])}` : href;
}
