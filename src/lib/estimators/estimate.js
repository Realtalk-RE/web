import { expenseDefaults } from '#lib/components/Calculator/cashFlow.js';
import { insGuess } from '#lib/calculators/costs.js';
import { rentFor } from '#lib/calculators/hudRent.js';
import { repairBid } from './repairs.js';

const SPREAD = 0.1;
const MOST_BEDS_WITH_VALUES = 5;

export const TYPES = [
	{
		id: 'rent',
		label: 'Rent',
		note: 'What it could rent for',
		title: 'What it could rent for',
		icon: 'key',
		unit: 'a month'
	},
	{
		id: 'expenses',
		label: 'Expenses',
		note: 'What it costs to run',
		title: 'What it costs to run',
		icon: 'receipt',
		unit: 'a month'
	},
	{
		id: 'value',
		label: 'Home value',
		note: 'What it’s worth',
		title: 'What it’s worth',
		icon: 'home',
		unit: 'today'
	},
	{
		id: 'repairs',
		label: 'Repairs',
		note: 'What the bid should be',
		title: 'What the bid should be',
		icon: 'wrench',
		unit: 'to fix up'
	}
];

export const typeFor = (id) => TYPES.find((type) => type.id === id);

export const KINDS = [
	{ id: 'house', label: 'House' },
	{ id: 'townhome', label: 'Townhome' },
	{ id: 'condo', label: 'Condo' },
	{ id: 'multi', label: 'Multi', name: 'multi-family home' }
];
export const BEDROOMS = [1, 2, 3, 4, 5, 6].map((beds) => ({ id: beds, label: String(beds) }));
export const SIZE = { min: 400, max: 5000, step: 50 };
export const STARTING_HOME = { kind: 'house', beds: 3, sqft: 1450 };

export const money = (amount) => `$${Math.round(amount).toLocaleString('en-US')}`;
const roundTo = (amount, step) => Math.round(amount / step) * step;

function around(amount, step, lines, change = null) {
	const rounded = roundTo(amount, step);
	const before = change === null ? null : rounded / (1 + change);
	return {
		amount: rounded,
		low: roundTo(amount * (1 - SPREAD), step),
		high: roundTo(amount * (1 + SPREAD), step),
		change: before === null ? null : { amount: roundTo(rounded - before, step), share: change },
		lines
	};
}

function rentEstimate(area, home, lookup) {
	const change = area?.change.rent ?? null;
	if (lookup?.rentEstimate)
		return around(
			lookup.rentEstimate,
			5,
			[{ label: 'Similar rentals near this address, from RentCast', amount: lookup.rentEstimate }],
			change
		);
	const rent = rentFor(area?.rents, home.beds);
	if (!rent) return null;
	return around(
		rent,
		5,
		[
			{
				label: `HUD ${area.rentYear} fair market rent for ${home.beds} bedrooms in ${area.label}`,
				amount: rent
			}
		],
		change
	);
}

function valueEstimate(area, home) {
	if (!area) return null;
	const bySize = area.perSqft * home.sqft;
	const byBeds = area.valueByBeds[Math.min(MOST_BEDS_WITH_VALUES, home.beds) - 1];
	const lines = [
		{
			label: `Homes for sale ask ${money(area.perSqft)} a square foot, times ${home.sqft.toLocaleString('en-US')} sq ft (Realtor.com, ${area.pricesAsOf})`,
			amount: bySize
		},
		{
			label: `Typical ${home.beds}-bedroom home (Zillow, ${area.valuesAsOf})`,
			amount: byBeds
		}
	].filter((line) => line.amount > 0);
	if (!lines.length) return null;
	const middle = lines.reduce((sum, line) => sum + line.amount, 0) / lines.length;
	return around(middle, 1000, lines, area.change.value);
}

function expensesEstimate(area, home, known) {
	const rent = known.rent ?? rentEstimate(area, home)?.amount;
	const value = known.value ?? valueEstimate(area, home)?.amount;
	if (!area || !rent || !value) return null;
	const share = (percent) => (rent * percent) / 100;
	const { vacancy, maintenance, capex } = expenseDefaults;
	const lines = [
		{
			label: `Property tax, ${area.taxRate}% a year of ${money(value)}`,
			amount: (value * area.taxRate) / 100 / 12
		},
		{
			label: 'Landlord insurance, from the state average',
			amount: insGuess({ price: value, taxState: area.state })
		},
		{ label: `Upkeep, ${maintenance}% of ${money(rent)} rent`, amount: share(maintenance) },
		{ label: `Big replacements, ${capex}% of rent`, amount: share(capex) },
		{ label: `Empty months, ${vacancy}% of rent`, amount: share(vacancy) }
	];
	return around(
		lines.reduce((sum, line) => sum + line.amount, 0),
		5,
		lines
	);
}

function repairsEstimate(area, home, jobs) {
	if (!jobs.length) return null;
	const bid = repairBid(jobs, home.sqft, area?.labor);
	const lines = [
		...bid.lines.map((line) => ({ label: line.name, amount: line.total })),
		...bid.allowances.map((item) => ({ label: item.name, amount: item.amount })),
		{ label: `Contractor overhead and profit, ${bid.overheadPercent}%`, amount: bid.overhead },
		{ label: `Extra for surprises, ${bid.contingencyPercent}%`, amount: bid.contingency }
	].filter((line) => line.amount > 0);
	return around(bid.total, 10, lines);
}

export function estimateFor(type, { area, home, known = {}, jobs = [], lookup = null }) {
	if (type === 'rent') return rentEstimate(area, home, lookup);
	if (type === 'value') return valueEstimate(area, home);
	if (type === 'expenses')
		return expensesEstimate(area, home, {
			rent: known.rent ?? lookup?.rentEstimate,
			value: known.value
		});
	return repairsEstimate(area, home, jobs);
}

export const NOTES = {
	rent: 'HUD’s number includes utilities and usually sits a little below the middle of the market. Kind of home doesn’t change it.',
	value:
		'The estimate is the middle of these numbers. Asking prices run above sale prices, and kind of home and condition don’t change it, so check recent sales nearby.',
	expenses:
		'The loan payment, HOA dues, a property manager and utilities you pay aren’t in here. Add HOA dues for a condo or townhome.',
	repairs:
		'Kitchens and bathrooms are mid-range. Materials are Home Depot prices and labor follows local pay. Doors, walls, wiring, pipes, decks, junk hauling and permits are RealTalk’s own estimates. Get real bids before you buy.'
};

export function verdictFor(estimates) {
	const amount = (id) => estimates[id]?.amount ?? 0;
	const [rent, expenses, value, repairs] = ['rent', 'expenses', 'value', 'repairs'].map(amount);
	if (rent && expenses) {
		const left = rent - expenses;
		return left >= 0
			? { tone: 'up', text: `Leaves about ${money(left)} a month before the loan payment.` }
			: {
					tone: 'down',
					text: `Costs about ${money(-left)} a month more than it rents for, before the loan payment.`
				};
	}
	if (rent) return { tone: 'quiet', text: 'Add expenses to see what’s left each month.' };
	if (expenses) return { tone: 'quiet', text: 'Add rent to see what’s left each month.' };
	if (value && repairs)
		return {
			tone: 'quiet',
			text: `Repairs cost about ${Math.round((repairs / value) * 100)}% of what it’s worth today.`
		};
	if (repairs) return { tone: 'quiet', text: 'Add home value to see if the repairs are worth it.' };
	return { tone: 'quiet', text: 'Add rent and expenses to see what’s left each month.' };
}
