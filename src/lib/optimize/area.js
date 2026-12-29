import {
	BUILD_COST,
	MEDIUM_TERM,
	MONTHS_FILLED,
	NEW_SPACE_SHARE,
	SETUP_PER_BEDROOM,
	SHORT_TERM
} from './assumptions.js';
import { costsOf } from '#lib/doors/numbers.js';
import { townOf } from '#lib/doors/places.js';

const MOST_BEDROOMS = 5;
const CLOSE_TO_TYPICAL = 0.9;
const MOST_ADDED = 500;
const ADDED_RENT_SHARE = 0.6;
const FALLING_BELOW = -0.5;
const SLOW_ABOVE = 6;

export const copyHouse = (house) => ({
	...house,
	put: { ...house.put },
	costs: { ...house.costs },
	loans: house.loans.map((loan) => ({ ...loan }))
});

export const rentShareSpent = (house) =>
	(house.costs.management + house.costs.repairs + house.costs.vacancy) / 100;

export const isFalling = (area) =>
	area?.metro?.priceChange < FALLING_BELOW && area.metro.monthsOfSupply > SLOW_ABOVE;

function collegeName(text) {
	if (!text || /Community|Technical/.test(text)) return '';
	return text.replace(/ \(.*/, '').replace(/[ -]+(Campus Immersion|Main Campus)$/, '');
}

export function furnishedFor(house, area) {
	const rents = area?.furnished;
	const beds = house.size?.beds;
	if (!rents || !beds) return null;
	const [nightly, , strMid, strHigh, mtrLow, mtrMid, , realStr, realMtr] =
		rents.rows[Math.min(MOST_BEDROOMS, Math.max(1, Math.round(beds))) - 1];
	const college = collegeName(rents.college);
	return {
		place: rents.name,
		beds,
		nightly,
		short: [strMid, strHigh],
		medium: [mtrLow, mtrMid],
		measured: !!realStr && !!realMtr,
		setup: Math.min(MOST_BEDROOMS, beds) * SETUP_PER_BEDROOM,
		shortDemand: rents.shortDemand,
		mediumDemand: rents.mediumDemand,
		whyShort: rents.hotelJobs
			? `${rents.name} has ${rents.hotelJobs} hotel jobs for every 1,000 people. The middle U.S. market has ${rents.typicalHotelJobs}.`
			: '',
		whyMedium: [
			rents.hospitalBeds
				? `${rents.name} hospitals have about ${rents.hospitalBeds.toLocaleString('en-US')} beds, and traveling nurses need places to stay.`
				: '',
			college ? `${college} also brings people in.` : ''
		]
			.filter(Boolean)
			.join(' '),
		sources: rents.sources
	};
}

function furnishedWay(house, id, name, rent, plan, range) {
	const changed = copyHouse(house);
	changed.rent = Math.round(rent);
	changed.costs.management = plan.fee;
	changed.costs.utilities += plan.utilities;
	changed.costs.vacancy = 0;
	return {
		id,
		name,
		range,
		rent: changed.rent,
		fee: plan.fee,
		utilities: plan.utilities,
		cashFlow: costsOf(changed).cashFlow
	};
}

export function waysToRent(house, furnished) {
	return [
		{ id: 'long', name: 'Yearly lease', rent: house.rent, cashFlow: costsOf(house).cashFlow },
		furnishedWay(
			house,
			'medium',
			'Furnished, 1 to 6 months',
			furnished.medium[0] * MONTHS_FILLED,
			MEDIUM_TERM,
			furnished.medium
		),
		furnishedWay(
			house,
			'short',
			'Short-term, by the night',
			furnished.short[0],
			SHORT_TERM,
			furnished.short
		)
	];
}

export function roomToAdd(house, area) {
	const homes = area?.homes;
	const sqft = house.size?.sqft;
	if (!homes || !sqft || sqft >= homes.sqft * CLOSE_TO_TYPICAL) return null;
	const added = Math.min(MOST_ADDED, Math.round((homes.sqft - sqft) / 10) * 10);
	const perFoot = Math.min(house.value / sqft, homes.perSqft);
	const values = NEW_SPACE_SHARE.map(
		(share) => Math.round((added * perFoot * share) / 1000) * 1000
	);
	const cost = added * BUILD_COST;
	const rent = Math.round(((added * house.rent) / sqft) * ADDED_RENT_SHARE);
	return {
		town: townOf(house.city),
		typical: homes.sqft,
		sqft,
		added,
		perFoot,
		values,
		cost,
		rent,
		gain: Math.round(rent * (1 - rentShareSpent(house))),
		pays: values[1] > cost
	};
}
