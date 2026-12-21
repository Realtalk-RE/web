import { listListings } from '#lib/listings/data.js';
import { markets, toHomeCard } from '#lib/market/markets.js';

const isMultiFamily = (l) => l.propertyType === 'Multi-Family';

export const propertyTypes = [
	{
		id: 'single-family',
		name: 'Single-family',
		intro: 'One house, one tenant. The most common first rental.',
		forum: 'single-family',
		matches: (l) => ['Single Family', 'Townhouse', 'Condo', 'Manufactured'].includes(l.propertyType)
	},
	{
		id: 'multifamily',
		name: 'Multifamily',
		intro: 'Several units under one roof, so one empty unit doesn’t sink the month.',
		forum: 'multifamily',
		matches: isMultiFamily
	},
	{
		id: 'duplex',
		name: 'Duplexes',
		intro: 'Two units. Live in one and rent the other, or rent both.',
		forum: 'multifamily',
		matches: (l) => isMultiFamily(l) && l.units === 2
	},
	{
		id: 'short-term',
		name: 'Short-term rentals',
		intro: 'Furnished homes rented by the night. More income, more work, more rules.',
		forum: 'short-term',
		matches: null
	},
	{
		id: 'fixer',
		name: 'Fixers',
		intro: 'Homes that need work, bought below value and brought back up.',
		forum: 'fixers',
		matches: null
	},
	{
		id: 'land',
		name: 'Land',
		intro: 'Lots and acreage to hold, build on or split.',
		forum: 'land',
		matches: (l) => l.propertyType === 'Land'
	},
	{
		id: 'commercial',
		name: 'Commercial',
		intro: 'Retail, office and mixed-use buildings with business tenants.',
		forum: '',
		matches: null
	}
];

export function propertyTypeFor(id) {
	return propertyTypes.find((t) => t.id === id) ?? null;
}

const HOMES_PER_TYPE = 12;

export async function homesOfType(type) {
	if (!type.matches) return [];
	const perMarket = await Promise.all(
		markets.map(async (m) =>
			(await listListings(m.code))
				.filter(type.matches)
				.map((l) => ({ ...toHomeCard(l), cityLabel: m.code, cityHref: `/markets/${m.code}` }))
		)
	);
	return perMarket.flat().slice(0, HOMES_PER_TYPE);
}
