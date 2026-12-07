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
 * - BRRRR: a BRRRR has to cash flow when it's done and should get all its money back on a 100%
 *   refinance (David, December 4, 2026). So it's the long-term rental score (60%) plus the
 *   refinance odds (40%): lots of homes that still need a rehab, and a big gap between what a
 *   cheap home costs and what a typical one is worth. Higher prices don't count. A market where
 *   rentals rarely cash flow, or where the gap is too small to refinance everything out, is
 *   capped at 4 (BRRRR below).
 * - Safety: violent and property crime. Not shown as its own meter; Find my market and
 *   RealTalk Recommends use it.
 *
 * Crime (David, December 4, 2026): violent crime scores 0 at 5.5 per 1,000 residents (about the
 * worst 5% of markets) and property crime at 25, so high-crime markets actually lose points.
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
			{
				key: 'violent_crime_per_1000',
				label: 'Violent crime',
				weak: 5.5,
				strong: 1.5,
				weight: 1.5
			},
			{
				key: 'property_crime_per_1000',
				label: 'Property crime',
				weak: 25,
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
			// Where wages are likely to rise next: higher-paying employers on the way.
			{
				key: 'higher_pay_jobs_per_1000',
				lift: true,
				label: 'Higher-paying jobs coming',
				weak: 0,
				strong: 5,
				weight: 0.5
			},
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
	// Big employers moving in count too (David, December 4, 2026): announced chip plants, data
	// centers, warehouses, factories and headquarters, per 1,000 residents, and the money behind
	// them. They only count where something was announced (`lift`).
	growth: {
		title: 'Growth',
		min: 2,
		factors: [
			{ key: 'job_growth_1y', label: 'Job growth', weak: -0.5, strong: 2.5, weight: 2 },
			{ key: 'population_growth_1y', label: 'Population growth', weak: -0.5, strong: 2, weight: 2 },
			{ key: 'migration_per_1000', label: 'People moving in', weak: -2, strong: 10, weight: 1.5 },
			{ key: 'rent_growth_1y', label: 'Rent growth', weak: -2, strong: 5, weight: 1 },
			{ key: 'price_growth_1y', label: 'Home value growth', weak: -3, strong: 6, weight: 1 },
			{
				key: 'new_jobs_per_1000',
				lift: true,
				label: 'Big employers moving in',
				weak: 0,
				strong: 6,
				weight: 2
			},
			{
				key: 'new_investment_per_resident',
				lift: true,
				label: 'Money being invested',
				weak: 0,
				strong: 30000,
				weight: 1
			}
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
			{ key: 'violent_crime_per_1000', label: 'Violent crime', weak: 5.5, strong: 1.5, weight: 6 },
			{
				key: 'property_crime_per_1000',
				label: 'Property crime',
				weak: 25,
				strong: 10,
				weight: 2
			},
			{ key: 'job_growth_1y', label: 'Job growth', weak: -0.5, strong: 2.5, weight: 5 },
			{ key: 'wage_growth_1y', label: 'Wage growth', weak: 0, strong: 5, weight: 5 }
		],
		labels: ['Weak', 'Fair', 'Good', 'Strong']
	},
	// The odds of a 100% refinance on a BRRRR (David, December 4, 2026): homes that still need a
	// rehab, and a big gap between buying cheap and the value after the rehab. Lenders lend about
	// 75% of the value after repairs, so buying in the cheapest third and putting in a rehab of
	// about a quarter of the price needs a typical home worth about 67% more than a cheap one.
	refi: {
		title: '100% refinance odds',
		required: 'value_gap',
		min: 2,
		factors: [
			{
				key: 'value_gap',
				label: 'Gap between a cheap home and a typical one',
				weak: 35,
				strong: 100,
				weight: 40
			},
			{
				key: 'median_home_age',
				label: 'Older homes that need work',
				weak: 25,
				strong: 60,
				weight: 25
			},
			{
				key: 'new_listings_per_1000',
				label: 'Homes coming up to buy',
				weak: 0.6,
				strong: 1.6,
				weight: 15
			},
			{
				key: 'pending_per_1000',
				label: 'Sales to back up the appraisal',
				weak: 0.6,
				strong: 2,
				weight: 10
			},
			{
				key: 'price_growth_1y',
				label: 'Values rising before the refinance',
				weak: -3,
				strong: 6,
				weight: 10
			}
		],
		labels: ['Weak', 'Fair', 'Good', 'Strong']
	},
	safety: {
		title: 'Safety',
		required: 'violent_crime_per_1000',
		min: 1,
		factors: [
			{ key: 'violent_crime_per_1000', label: 'Violent crime', weak: 5.5, strong: 1.5, weight: 3 },
			{ key: 'property_crime_per_1000', label: 'Property crime', weak: 25, strong: 10, weight: 1 }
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
	const points = (f) => clamp(((m[f.key] - f.weak) / (f.strong - f.weak)) * 10, 0, 10);
	const average = (list) =>
		list.reduce((n, f) => n + f.points * f.weight, 0) / list.reduce((n, f) => n + f.weight, 0);
	const base = def.factors
		.filter((f) => !f.lift && isNum(m[f.key]))
		.map((f) => ({ ...f, points: points(f) }));
	if (base.length < def.min) return null;
	// A `lift` factor (big employers moving in) only ever raises a score: it counts when the
	// market has some and it beats the market's other numbers. The list isn't complete, so
	// having none found, or a small one, mustn't count against a market.
	const lifts = def.factors
		.filter((f) => f.lift && isNum(m[f.key]) && m[f.key] > 0)
		.map((f) => ({ ...f, points: points(f) }))
		.filter((f) => f.points > average(base));
	const scored = [...base, ...lifts];
	const raw = average(scored);
	const value = Math.round(clamp(1 + (raw / 10) * 9, 1, 10) * 10) / 10;
	return {
		score: value,
		label: scoreLabel(kind, value),
		factors: scored.map((f) => ({ label: f.label, points: Math.round(f.points * 10) / 10 }))
	};
}

export const BRRRR = {
	// A BRRRR is still a long-term rental, so crime counts on its own too (David, December 4, 2026).
	rentalShare: 0.5,
	refiShare: 0.3,
	safetyShare: 0.2,
	/** Under this gap (in percent), even a home with no rehab can't refinance all the money out. */
	minValueGap: 33,
	/** Under this share of neighborhoods where rentals cash flow, the score is capped. */
	minCashFlowZips: 10,
	/** Where neighborhoods can't be counted: a typical rental losing more than this a month. */
	minTypicalCashFlow: -400,
	cap: 4,
	title: 'BRRRR',
	labels: ['Weak', 'Fair', 'Good', 'Strong']
};

/** The BRRRR score from the long-term rental and refinance scores, with the two checks. */
export function brrrrScore(rental, refi, metrics = {}, safety = null) {
	if (!rental || !refi) return null;
	const b = BRRRR;
	// Without crime numbers, the other two keep their proportions rather than guessing.
	const parts = [
		{ label: 'Long-term rental score', s: rental, share: b.rentalShare },
		{ label: '100% refinance odds', s: refi, share: b.refiShare },
		...(safety ? [{ label: 'Low crime', s: safety, share: b.safetyShare }] : [])
	];
	const total = parts.reduce((n, p) => n + p.share, 0);
	let value = parts.reduce((n, p) => n + p.s.score * p.share, 0) / total;
	const zips = metrics.cash_flow_zip_share;
	const typical = metrics.cash_flow_monthly;
	const noCashFlow = isNum(zips)
		? zips < b.minCashFlowZips
		: isNum(typical) && typical < b.minTypicalCashFlow;
	const noGap = isNum(metrics.value_gap) && metrics.value_gap < b.minValueGap;
	if (noCashFlow || noGap) value = Math.min(value, b.cap);
	value = Math.round(value * 10) / 10;
	const [low, fair, good, high] = b.labels;
	const notes = [];
	if (noCashFlow)
		notes.push(
			isNum(zips)
				? `only ${Math.round(zips)}% of neighborhoods have a typical rental that cash flows, and a BRRRR has to cash flow when it’s done`
				: 'a typical rental here loses money each month, and a BRRRR has to cash flow when it’s done'
		);
	if (noGap)
		notes.push(
			`a typical home is worth only ${Math.round(metrics.value_gap)}% more than a cheap one, too little to refinance all your money out`
		);
	return {
		score: value,
		label: value >= 7.5 ? high : value >= 5.5 ? good : value >= 3.5 ? fair : low,
		factors: [
			...parts.map((p) => ({
				label: `${p.label} (${Math.round((p.share / total) * 100)}%)`,
				points: p.s.score
			})),
			...refi.factors.map((f) => ({
				...f,
				label: `Refinance: ${f.label.charAt(0).toLowerCase()}${f.label.slice(1)}`
			}))
		],
		note: notes.length ? `Capped at ${b.cap}: ${notes.join('; and ')}.` : ''
	};
}

/**
 * Short-term rental rules only ever lower the STR score (David, December 4, 2026): open changes
 * nothing, a permit takes a little off, owner-occupied only, caps or minimum stays cap it at 6,
 * and a ban caps it at 3. `str_rules_level` is the most permissive researched place in the
 * market (0 banned … 3 open); unresearched markets keep their demand score.
 */
export const STR_RULES = {
	levels: ['banned', 'restricted', 'permit', 'open'],
	permit: { minus: 0.3 },
	restricted: { minus: 1, cap: 6 },
	banned: { cap: 3 }
};

export function strRulesApplied(str, metrics = {}) {
	if (!str || !isNum(metrics.str_rules_level)) return str;
	const level = STR_RULES.levels[metrics.str_rules_level];
	const rule = STR_RULES[level];
	if (!rule) return str;
	let value = str.score - (rule.minus ?? 0);
	if (isNum(rule.cap)) value = Math.min(value, rule.cap);
	value = Math.round(clamp(value, 1, 10) * 10) / 10;
	const why = {
		permit: 'Lowered a little: a short-term rental permit or registration is required.',
		restricted: `Lowered${value === rule.cap ? `, capped at ${rule.cap}` : ''}: even the most open part of this market limits short-term rentals (owner-occupied only, permit caps, zones or minimum stays).`,
		banned: `Capped at ${rule.cap}: short-term rentals of a whole home aren’t allowed in most of this market.`
	}[level];
	return { ...str, score: value, label: scoreLabel('str', value), note: why };
}

/** Every score for a market or neighborhood. */
export function scoresFor(metrics = {}) {
	const out = {
		cashflow: score('cashflow', metrics),
		growth: score('growth', metrics),
		str: strRulesApplied(score('str', metrics), metrics),
		flip: score('flip', metrics),
		refi: score('refi', metrics),
		safety: score('safety', metrics)
	};
	out.brrrr = brrrrScore(out.cashflow, out.refi, metrics, out.safety);
	return out;
}
