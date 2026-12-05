/**
 * Rental demand: how fast rentals are filling, and which way that's heading. The server sends
 * this month's numbers and the same numbers from 12 months ago (docs/server-todo.md §11);
 * everything else is worked out here so anyone can see why a market got its pattern.
 *
 * It compares with 12 months ago, not last month: rentals are seasonal (more listings and
 * faster leasing in summer), so only a year-over-year change is a real trend.
 */
import { typicalRental } from './cashflow.js';

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
const change = (now, before) =>
	isNum(now) && isNum(before) && before > 0 ? ((now - before) / before) * 100 : undefined;
const round1 = (n) => Math.round(n * 10) / 10;

/** The numbers worked out from what the server sent, added to a market's metrics. */
export function derivedMetrics(m = {}, ratePercent) {
	const out = {};
	const typical = typicalRental(m, ratePercent);
	if (typical) out.cash_flow_monthly = typical.cashFlow;
	if (isNum(m.rental_listings) && isNum(m.rentals_leased_30d) && m.rentals_leased_30d > 0)
		out.months_rental_supply = round1(m.rental_listings / m.rentals_leased_30d);
	const pairs = {
		rental_dom_change_1y: [m.rental_dom, m.rental_dom_12m_ago],
		rental_listings_change_1y: [m.rental_listings, m.rental_listings_12m_ago],
		asking_rent_change_1y: [m.asking_rent, m.asking_rent_12m_ago]
	};
	for (const [key, [now, before]] of Object.entries(pairs)) {
		const c = change(now, before);
		if (isNum(c)) out[key] = round1(c);
	}
	return out;
}

/** How big a year-over-year change has to be to count as a trend. */
const MOVE = { dom: 10, listings: 10, rent: 1.5 };
/** Permits per 1,000 residents that count as a lot of new building. */
const HEAVY_BUILDING = 6;

export const PATTERNS = {
	tightening: {
		label: 'Tightening',
		note: 'Renters are outpacing the rentals on offer. Units fill faster and landlords have more room on rent.'
	},
	steady: {
		label: 'Steady',
		note: 'No strong move either way. Plan on the market’s usual time to lease.'
	},
	loosening: {
		label: 'Loosening',
		note: 'Renters have more choices. Plan for longer vacancies and less room to raise rent.'
	},
	oversupply: {
		label: 'Oversupply warning',
		note: 'Rentals are sitting longer while a lot of new building is still coming. Be careful with rent and vacancy assumptions.'
	}
};

/**
 * { pattern, label, note, signals: [text], monthsSupply } or null when there are fewer than
 * two year-over-year trends to go on.
 */
export function rentalDemand(m = {}) {
	const d = { ...m, ...derivedMetrics(m) };
	const signals = [];
	let score = 0;
	let counted = 0;

	if (isNum(d.rental_dom_change_1y)) {
		counted++;
		const c = d.rental_dom_change_1y;
		const days = Math.abs(Math.round(d.rental_dom - d.rental_dom_12m_ago));
		if (c <= -MOVE.dom) score++;
		if (c >= MOVE.dom) score--;
		signals.push(
			Math.abs(c) < MOVE.dom
				? `Rentals lease in about ${Math.round(d.rental_dom)} days, about the same as a year ago.`
				: `Rentals lease in about ${Math.round(d.rental_dom)} days, ${days} ${days === 1 ? 'day' : 'days'} ${c < 0 ? 'faster' : 'slower'} than a year ago.`
		);
	}
	if (isNum(d.rental_listings_change_1y)) {
		counted++;
		const c = d.rental_listings_change_1y;
		if (c <= -MOVE.listings) score++;
		if (c >= MOVE.listings) score--;
		signals.push(
			Math.abs(c) < MOVE.listings
				? 'About as many rentals listed as a year ago.'
				: `${Math.abs(Math.round(c))}% ${c < 0 ? 'fewer' : 'more'} rentals listed than a year ago.`
		);
	}
	if (isNum(d.asking_rent_change_1y)) {
		counted++;
		const c = d.asking_rent_change_1y;
		if (c >= MOVE.rent) score++;
		if (c <= -MOVE.rent) score--;
		signals.push(
			Math.abs(c) < MOVE.rent
				? 'Asking rents are about flat over the year.'
				: `Asking rents are ${c > 0 ? 'up' : 'down'} ${Math.abs(c).toFixed(1)}% over the year.`
		);
	}
	if (counted < 2) return null;

	let pattern = 'steady';
	if (score >= 2) pattern = 'tightening';
	if (score <= -2)
		pattern =
			isNum(d.permits_per_1000) && d.permits_per_1000 >= HEAVY_BUILDING
				? 'oversupply'
				: 'loosening';
	if (pattern === 'oversupply')
		signals.push(`${d.permits_per_1000.toFixed(1)} building permits per 1,000 residents.`);

	return {
		pattern,
		...PATTERNS[pattern],
		signals,
		monthsSupply: d.months_rental_supply
	};
}

/** "1.4 months of rentals on the market at today's leasing pace. Under 1 is tight; over 2 is soft." */
export function supplyLine(months) {
	if (!isNum(months)) return '';
	const read = months < 1 ? 'tight' : months > 2 ? 'soft' : 'balanced';
	return `${months.toFixed(1)} months of rentals on the market at today’s leasing pace (${read}: under 1 is tight, over 2 is soft).`;
}
