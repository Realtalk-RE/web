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
import { withHouse } from './house.js';
import { withLoan, withPmiRows } from './loan.js';
import { withCosts } from './costs.js';
import { withCashOnCash } from './cashOnCash.js';
import { withExpenseGroups, withExtraCosts } from './extraCosts.js';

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
]
	.map(withExtraCosts)
	.map(withHouse)
	.map(withLoan)
	.map(withPmiRows)
	.map(withCosts)
	.map(withCashOnCash)
	.map(withExpenseGroups);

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
		beds: property.details?.bedrooms ?? '',
		homeBaths: property.details?.bathrooms ?? '',
		sqft: property.details?.squareFeet ?? ''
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
