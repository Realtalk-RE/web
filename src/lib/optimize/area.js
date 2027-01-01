import {
	BUILD_COST,
	FACELIFT_PER_BEDROOM,
	MEDIUM_TERM,
	MONTHS_FILLED,
	NEW_SPACE_SHARE,
	SETUP_PER_BEDROOM,
	SHORT_TERM
} from './assumptions.js';
import { assetOf } from '#lib/doors/assets.js';
import { costsOf, usd } from '#lib/doors/numbers.js';
import { townOf } from '#lib/doors/places.js';

const MOST_BEDROOMS = 5;
const CLOSE_TO_TYPICAL = 0.9;
const NEAR_MARKET = 0.95;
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

export const isFurnished = (house) => ['str', 'mtr'].includes(assetOf(house));

export const canFurnish = (house) => ['', 'ltr', 'mtr', 'str'].includes(assetOf(house));

export function furnishedFor(house, area) {
	if (!canFurnish(house)) return null;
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
		setup: isFurnished(house) ? 0 : Math.min(MOST_BEDROOMS, beds) * SETUP_PER_BEDROOM,
		facelift: Math.min(MOST_BEDROOMS, beds) * FACELIFT_PER_BEDROOM,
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

export function marketGap(house, area) {
	if (!isFurnished(house)) return null;
	const market = furnishedFor(house, area);
	if (!market) return { known: false, behind: false, target: 0, gain: 0 };
	const nightly = assetOf(house) === 'str';
	const [typical, better] = nightly
		? market.short
		: market.medium.map((rent) => Math.round(rent * MONTHS_FILLED));
	const behind = house.rent < typical * NEAR_MARKET;
	const target = behind ? typical : house.rent < better * NEAR_MARKET ? better : 0;
	const home = `${market.beds}-bedroom`;
	return {
		known: true,
		behind,
		typical,
		target,
		cost: market.facelift,
		gain: target ? Math.round((target - house.rent) * (1 - rentShareSpent(house))) : 0,
		level: nightly ? (behind ? 'typical is' : 'busy ones get') : 'others could get',
		says: nightly
			? `A ${behind ? 'typical' : 'busy'} ${home} short-term rental in the ${market.place} area brings in about ${usd(target)}.`
			: `Furnished ${home} homes in the ${market.place} area ask about ${usd(market.medium[0])} to ${usd(market.medium[1])} a month. At the ${behind ? 'low' : 'high'} end, filled 90% of the year, that’s about ${usd(target)} a month.`
	};
}

function furnishedWay(house, id, name, rent, plan, range) {
	const changed = copyHouse(house);
	const utilities = isFurnished(house)
		? Math.max(0, plan.utilities - house.costs.utilities)
		: plan.utilities;
	changed.rent = Math.round(rent);
	changed.costs.management = plan.fee;
	changed.costs.utilities += utilities;
	changed.costs.vacancy = 0;
	return {
		id,
		name,
		range,
		rent: changed.rent,
		fee: plan.fee,
		utilities,
		cashFlow: costsOf(changed).cashFlow
	};
}

export function waysToRent(house, furnished) {
	const use = assetOf(house);
	const names = { mtr: 'Medium-term', str: 'Short-term' };
	return [
		{
			id: 'now',
			name: `${names[use] ?? 'Yearly lease'} (now)`,
			rent: house.rent,
			cashFlow: costsOf(house).cashFlow
		},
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
	].filter(({ id }) => !(id === 'medium' && use === 'mtr') && !(id === 'short' && use === 'str'));
}

export function roomToAdd(house, area) {
	const homes = area?.homes;
	const sqft = house.size?.sqft;
	if (['commercial', 'other'].includes(assetOf(house))) return null;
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
