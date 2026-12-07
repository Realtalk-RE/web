/**
 * Cash flow on a typical long-term rental in a market: buy at the median home value, rent at
 * today's asking rent, and pay the market's own property tax and vacancy. The assumptions are
 * David's (20% down, December 4, 2026) and the rental calculator's defaults otherwise, so a
 * market's number and the calculator agree. Change them here only.
 */
import { monthlyPayment } from '#lib/components/Calculator/cashFlow.js';

export const ASSUMPTIONS = {
	downPercent: 20,
	// 7% (David, December 4, 2026) until The One Brokerage's daily investment-property rate is
	// live; then the research server passes that rate in each day (rateNow in serve.js).
	ratePercent: 7,
	years: 30,
	insuranceMonthly: 120, // the calculator's default estimate
	repairsShare: 0.08, // of rent; vacancy is the market's own rate on top
	vacancyFallback: 7 // percent, when a market has no rental vacancy figure
};

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

/**
 * { price, rent, vacancy, mortgage, tax, insurance, repairs, cashFlow } per month, or null when
 * the market lacks a price or a rent.
 */
export function typicalRental(m = {}, ratePercent = ASSUMPTIONS.ratePercent) {
	const price = m.median_price;
	// Today's asking rent (Zillow) is what a new tenant pays; Census rent includes utilities and
	// older leases, so it's the fallback.
	const rent = isNum(m.asking_rent) ? m.asking_rent : m.median_rent;
	if (!isNum(price) || !isNum(rent)) return null;
	const a = ASSUMPTIONS;
	const vacancyPct = isNum(m.rental_vacancy_rate) ? m.rental_vacancy_rate : a.vacancyFallback;
	const vacancy = rent * (vacancyPct / 100);
	const mortgage = monthlyPayment(price * (1 - a.downPercent / 100), ratePercent, a.years);
	const tax = isNum(m.property_tax_rate) ? (price * (m.property_tax_rate / 100)) / 12 : 0;
	const insurance = a.insuranceMonthly;
	const repairs = rent * a.repairsShare;
	const cashFlow = rent - vacancy - mortgage - tax - insurance - repairs;
	const round = (n) => Math.round(n);
	return {
		price: round(price),
		rent: round(rent),
		rentSource: isNum(m.asking_rent) ? 'asking' : 'census',
		vacancyPct,
		vacancy: round(vacancy),
		mortgage: round(mortgage),
		tax: round(tax),
		insurance,
		repairs: round(repairs),
		cashFlow: round(cashFlow),
		cashIn: round(price * (a.downPercent / 100))
	};
}

/**
 * The share (0–100) of neighborhoods where a typical rental cash flows at this rate, or undefined
 * with fewer than 3 neighborhoods to check: the likelihood of finding a cash-flowing rental.
 */
export function cashFlowShare(hoodMetrics = [], ratePercent = ASSUMPTIONS.ratePercent) {
	const checked = hoodMetrics.map((m) => typicalRental(m, ratePercent)).filter(Boolean);
	if (checked.length < 3) return undefined;
	return Math.round((checked.filter((t) => t.cashFlow >= 0).length / checked.length) * 100);
}
