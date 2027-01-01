import { costsOf, equityOf, isBlank, returnsOf, usd } from '#lib/doors/numbers.js';
import { assetOf } from '#lib/doors/assets.js';
import { monthNumber } from '#lib/doors/record.js';

const DATES = [
	['leaseEnds', 'Lease renews', 'Lease'],
	['insuranceEnds', 'Insurance renews', 'Insurance'],
	['managerEnds', 'Management agreement renews', 'PM agreement']
];
const SOON_MONTHS = 6;
const MOST_SOON = 4;

export function datesOf(house) {
	return DATES.filter(([key]) => monthNumber(house[key] ?? '') !== null)
		.map(([key, label, short]) => ({
			label,
			short: `${short} at ${house.address}`,
			date: house[key],
			at: monthNumber(house[key])
		}))
		.sort((a, b) => a.at - b.at);
}

export function comingUp(houses, today = new Date()) {
	const now = today.getFullYear() * 12 + today.getMonth();
	return houses
		.flatMap(datesOf)
		.filter(({ at }) => at >= now && at <= now + SOON_MONTHS)
		.sort((a, b) => a.at - b.at)
		.slice(0, MOST_SOON);
}

export function whatIsMissing(house) {
	if (house.rent === null) return { text: 'the rent', step: 'costs' };
	if (isBlank(house.costs.tax) || isBlank(house.costs.insurance))
		return { text: 'its costs', step: 'costs' };
	return { text: 'the loan details', step: 'loan' };
}

export function pointsOf(house) {
	const { cashFlow, onEquity, onInvestment } = returnsOf(house);
	return { cashFlow, equity: equityOf(house), onEquity, onInvestment };
}

export function openingLine(houses) {
	if (!houses.length)
		return 'Add rent, costs and loans to at least one property and we’ll review it.';
	const flows = houses.map((house) => [house, costsOf(house).cashFlow]);
	const livedIn = ([house]) => assetOf(house) === 'househack';
	const losing = flows.filter((entry) => entry[1] < 0 && !livedIn(entry));
	if (!losing.length && flows.some(([, flow]) => flow < 0))
		return 'None of your rentals is losing money. These options could help them make more.';
	if (!losing.length)
		return 'Every house we reviewed is making money. These options could help them make more.';
	const lost = -losing.reduce((sum, [, flow]) => sum + flow, 0);
	const made = flows.reduce((sum, [, flow]) => sum + Math.max(0, flow), 0);
	const who =
		losing.length === 1 ? `${losing[0][0].address} loses` : `${losing.length} of your houses lose`;
	return made
		? `${who} ${usd(lost)} a month. Your other houses make ${usd(made)}.`
		: `${who} ${usd(lost)} a month.`;
}

export function signsOf({ metro }) {
	const grew = (n, what) => (n > 0 ? `${what} grew ${n}%` : '');
	return {
		warnings: [
			`Home values fell ${Math.abs(metro.priceChange)}% in the last year`,
			`${metro.monthsOfSupply} months of homes for sale`,
			metro.priceCuts === null ? '' : `${metro.priceCuts}% of listings cut their price`
		].filter(Boolean),
		holding: [
			grew(metro.population, 'Population'),
			grew(metro.jobs, 'Jobs'),
			metro.tenYears > 0 ? `Values rose about ${metro.tenYears}% a year over 10 years` : ''
		].filter(Boolean)
	};
}

export function sizeOf({ city, size }) {
	const rooms = [size?.beds && `${size.beds} bd`, size?.baths && `${size.baths} ba`].filter(
		Boolean
	);
	const feet = size?.sqft ? `${size.sqft.toLocaleString('en-US')} sq ft` : '';
	return [city, [...rooms, feet].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
}
