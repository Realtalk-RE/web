/**
 * The market scores, each 1–10 and worked out from the market's own numbers so anyone can see
 * why it scored what it did:
 *
 * - Cash flow (long-term rentals): the likelihood of finding a cash-flowing rental (the share of
 *   neighborhoods where a typical rental cash flows, and the market's typical cash flow), low
 *   crime, and rents and values rising; then jobs, industry diversity, wages and population.
 * - Growth: jobs, people moving in, population, and rent and home value growth.
 * - Short-term rental: only the likelihood of finding a cash-flowing short-term rental and the
 *   risk of regulations shutting it down (David, December 4, 2026). Not safety, not long-term
 *   rent. Until real short-term rental income is available (paid, docs/paid-services.md), it
 *   stands in with vacation demand (vacation homes, lodging jobs per 1,000 residents) against
 *   home prices, so it shows demand, not income. Regulations come in once the list exists.
 * - Flip: in David's order (December 4, 2026): homes sell fast; higher-priced homes that are
 *   selling (more margin); enough inventory and sales to buy and sell; older homes (more that
 *   need updating); low crime (the buyer is a homeowner). Then jobs, wages and, once there's a
 *   source, school scores.
 * - Safety: violent and property crime. Not shown as its own meter; Find my market and
 *   RealTalk Recommends use it.
 *
 * Each factor scores 0–10 between a weak and a strong value, then the factors are averaged by
 * weight. A factor counts only when the number exists; a score needs its `required` factor and
 * at least `min` factors, otherwise it's null instead of a guess. The cut-offs are a starting
 * point to tune with David.
 */
const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/** People moving in, net, per 1,000 residents (worked out from the server's numbers). */
export const migrationRate = (m = {}) =>
	isNum(m.net_migration) && m.population > 0 ? (m.net_migration / m.population) * 1000 : undefined;

export const SCORES = {
	// Long-term rentals (David, December 4, 2026): the likelihood of finding a cash-flowing
	// property that doesn't have a lot of crime and is likely to get better over time. Secondary:
	// employment, industry diversity, wage growth and population growth.
	cashflow: {
		title: 'Cash flow',
		required: 'cash_flow_monthly',
		min: 3,
		factors: [
			// Primary: finding a property that cash flows
			{
				key: 'cash_flow_zip_share',
				label: 'Neighborhoods where rentals cash flow',
				weak: 0,
				strong: 30,
				weight: 3
			},
			{
				key: 'cash_flow_monthly',
				label: 'Cash flow on a typical rental',
				weak: -800,
				strong: 300,
				weight: 1.5
			},
			// Primary: not a lot of crime
			{ key: 'violent_crime_per_1000', label: 'Violent crime', weak: 8, strong: 1.5, weight: 1.5 },
			{
				key: 'property_crime_per_1000',
				label: 'Property crime',
				weak: 35,
				strong: 10,
				weight: 0.5
			},
			// Primary: getting better over time
			{ key: 'rent_growth_1y', label: 'Rents rising', weak: -2, strong: 5, weight: 1 },
			{ key: 'price_growth_1y', label: 'Home values rising', weak: -3, strong: 6, weight: 0.75 },
			// Secondary
			{ key: 'job_growth_1y', label: 'Job growth', weak: -0.5, strong: 2.5, weight: 0.5 },
			{ key: 'unemployment_rate', label: 'Unemployment', weak: 7, strong: 3, weight: 0.25 },
			{
				key: 'top_industry_share',
				label: 'Industry diversity',
				weak: 35,
				strong: 15,
				weight: 0.5
			},
			{ key: 'wage_growth_1y', label: 'Wage growth', weak: 0, strong: 5, weight: 0.5 },
			{
				key: 'population_growth_1y',
				label: 'Population growth',
				weak: -0.5,
				strong: 2,
				weight: 0.5
			}
		],
		labels: ['Weak', 'Fair', 'Good', 'Strong']
	},
	growth: {
		title: 'Growth',
		min: 2,
		factors: [
			{ key: 'job_growth_1y', label: 'Job growth', weak: -0.5, strong: 2.5, weight: 2 },
			{ key: 'population_growth_1y', label: 'Population growth', weak: -0.5, strong: 2, weight: 2 },
			{ key: 'migration_per_1000', label: 'People moving in', weak: -2, strong: 10, weight: 1.5 },
			{ key: 'rent_growth_1y', label: 'Rent growth', weak: -2, strong: 5, weight: 1 },
			{ key: 'price_growth_1y', label: 'Home value growth', weak: -3, strong: 6, weight: 1 }
		],
		labels: ['Shrinking', 'Slow', 'Steady', 'Fast']
	},
	str: {
		title: 'Short-term rental',
		required: 'seasonal_share',
		min: 3,
		factors: [
			{ key: 'seasonal_share', label: 'Vacation homes', weak: 1, strong: 20, weight: 2 },
			{ key: 'lodging_jobs_per_1000', label: 'Lodging jobs', weak: 3, strong: 40, weight: 2 },
			{ key: 'median_price', label: 'Home prices', weak: 700000, strong: 200000, weight: 1.5 }
		],
		labels: ['Low', 'Fair', 'Good', 'Strong']
	},
	// Weights are percentages of the whole (David, December 4, 2026): days on market 30,
	// higher-priced homes that sell 22, inventory and sales 18, older homes 12, low crime 8,
	// jobs and wages 10. Until crime numbers arrive, the rest share its 8%.
	flip: {
		title: 'Flip',
		required: 'days_on_market',
		min: 4,
		factors: [
			{ key: 'days_on_market', label: 'Days on market', weak: 90, strong: 40, weight: 30 },
			{
				key: 'median_listing_price',
				label: 'Listing prices',
				weak: 200000,
				strong: 600000,
				weight: 11
			},
			{
				key: 'pending_ratio',
				label: 'Homes going under contract',
				weak: 15,
				strong: 60,
				weight: 11
			},
			{
				key: 'new_listings_per_1000',
				label: 'Homes coming up to buy',
				weak: 0.6,
				strong: 1.6,
				weight: 9
			},
			{ key: 'pending_per_1000', label: 'Homes selling', weak: 0.6, strong: 2, weight: 9 },
			{ key: 'median_home_age', label: 'Older homes', weak: 25, strong: 60, weight: 12 },
			{ key: 'violent_crime_per_1000', label: 'Violent crime', weak: 8, strong: 1.5, weight: 6 },
			{
				key: 'property_crime_per_1000',
				label: 'Property crime',
				weak: 35,
				strong: 10,
				weight: 2
			},
			{ key: 'job_growth_1y', label: 'Job growth', weak: -0.5, strong: 2.5, weight: 5 },
			{ key: 'wage_growth_1y', label: 'Wage growth', weak: 0, strong: 5, weight: 5 }
		],
		labels: ['Weak', 'Fair', 'Good', 'Strong']
	},
	safety: {
		title: 'Safety',
		required: 'violent_crime_per_1000',
		min: 1,
		factors: [
			{ key: 'violent_crime_per_1000', label: 'Violent crime', weak: 8, strong: 1.5, weight: 3 },
			{ key: 'property_crime_per_1000', label: 'Property crime', weak: 35, strong: 10, weight: 1 }
		],
		labels: ['Low', 'Fair', 'Good', 'High']
	}
};

/** Weak / Fair / Good / Strong (or the score's own words) for a 1–10 score. */
export function scoreLabel(kind, score) {
	const [low, fair, good, high] = SCORES[kind].labels;
	if (score >= 7.5) return high;
	if (score >= 5.5) return good;
	if (score >= 3.5) return fair;
	return low;
}

/** { score: 1–10 with one decimal, label, factors: [{ label, points }] } or null. */
export function score(kind, metrics = {}) {
	const def = SCORES[kind];
	const m = { ...metrics, migration_per_1000: migrationRate(metrics) };
	if (def.required && !isNum(m[def.required])) return null;
	const scored = def.factors
		.filter((f) => isNum(m[f.key]))
		.map((f) => ({
			...f,
			points: clamp(((m[f.key] - f.weak) / (f.strong - f.weak)) * 10, 0, 10)
		}));
	if (scored.length < def.min) return null;
	const weight = scored.reduce((n, f) => n + f.weight, 0);
	const raw = scored.reduce((n, f) => n + f.points * f.weight, 0) / weight;
	const value = Math.round(clamp(1 + (raw / 10) * 9, 1, 10) * 10) / 10;
	return {
		score: value,
		label: scoreLabel(kind, value),
		factors: scored.map((f) => ({ label: f.label, points: Math.round(f.points * 10) / 10 }))
	};
}

/** All three scores for a market or neighborhood. */
export const scoresFor = (metrics = {}) => ({
	cashflow: score('cashflow', metrics),
	growth: score('growth', metrics),
	str: score('str', metrics),
	flip: score('flip', metrics),
	safety: score('safety', metrics)
});
