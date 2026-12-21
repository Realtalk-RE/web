import { monthlyPayment } from '#lib/components/Calculator/cashFlow.js';

export const ASSUMPTIONS = {
	downPercent: 20,
	ratePercent: 7,
	years: 30,
	insuranceMonthly: 120,
	repairsShare: 0.08,
	vacancyFallback: 7
};

const MIN_HOODS_FOR_A_SHARE = 3;

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

export function typicalRental(m = {}, ratePercent = ASSUMPTIONS.ratePercent) {
	const price = m.median_price;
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

export function cashFlowShare(hoodMetrics = [], ratePercent = ASSUMPTIONS.ratePercent) {
	const checked = hoodMetrics.map((m) => typicalRental(m, ratePercent)).filter(Boolean);
	if (checked.length < MIN_HOODS_FOR_A_SHARE) return undefined;
	return Math.round((checked.filter((t) => t.cashFlow >= 0).length / checked.length) * 100);
}
