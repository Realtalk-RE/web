/**
 * The numbers a market or neighborhood page shows, in groups, with how to format each one.
 * Every value comes from the server (docs/server-todo.md, "Market research"); a metric the
 * server doesn't send is left off the page, never filled in.
 */

const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

export const fmt = {
	int: (n) => Math.round(n).toLocaleString('en-US'),
	money: (n) => `$${Math.round(n).toLocaleString('en-US')}`,
	rent: (n) => `$${Math.round(n).toLocaleString('en-US')}/mo`,
	pct: (n) => `${n.toFixed(1)}%`,
	signedPct: (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(1)}%`,
	signedInt: (n) =>
		`${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toLocaleString('en-US')}`,
	ratio: (n) => n.toFixed(1),
	years: (n) => `${Math.round(n)} years`,
	days: (n) => `${Math.round(n)} days`,
	months: (n) => `${n.toFixed(1)} months`,
	outOf10: (n) => `${n.toFixed(1)} / 10`,
	text: (s) => String(s)
};

const LEVEL = {
	very_low: 'Very low',
	low: 'Low',
	moderate: 'Moderate',
	high: 'High',
	very_high: 'Very high'
};
const LANDLORD = {
	friendly: 'Landlord-friendly',
	balanced: 'Balanced',
	tenant: 'Tenant-friendly'
};

/**
 * key: the field in `metrics`; up: true when a rising number is good for an investor (shown in
 * Up green when positive). help: one line on why it matters.
 */
export const GROUPS = [
	{
		id: 'jobs',
		title: 'Jobs and income',
		metrics: [
			{
				key: 'job_growth_1y',
				label: 'Job growth, 1 year',
				format: fmt.signedPct,
				up: true,
				help: 'New jobs bring new renters.'
			},
			{ key: 'unemployment_rate', label: 'Unemployment', format: fmt.pct },
			{
				key: 'wage_growth_1y',
				label: 'Wage growth, 1 year',
				format: fmt.signedPct,
				up: true,
				help: 'Average hourly pay (BLS). Rising pay lets rents rise.'
			},
			{ key: 'hourly_earnings', label: 'Average hourly pay', format: (n) => `$${n.toFixed(2)}` },
			{
				key: 'new_jobs_per_1000',
				label: 'Jobs announced by big employers moving in, per 1,000 residents',
				format: fmt.ratio,
				help: 'Chip plants, data centers, warehouses, factories and headquarters announced since 2023. Projects only announced count at 60%; paused or cancelled ones don’t count.'
			},
			{
				key: 'higher_pay_jobs_per_1000',
				label: 'Higher-paying jobs on the way, per 1,000 residents',
				format: fmt.ratio,
				help: 'The same, without warehouses. These are the jobs most likely to push local wages, and rents, up.'
			},
			{
				key: 'new_investment_per_resident',
				label: 'Money being invested per resident',
				format: fmt.money
			},
			{ key: 'median_household_income', label: 'Median household income', format: fmt.money },
			{
				key: 'top_industry_share',
				label: 'Jobs in the biggest industry',
				format: fmt.pct,
				help: 'Over about 25% means the market leans on one industry.'
			}
		]
	},
	{
		id: 'schools',
		title: 'Schools',
		metrics: [
			{
				key: 'school_rank',
				label: 'Public school test scores',
				format: (n) => `Better than ${n}% of the state`,
				help: 'Reading and math results on the state test at public schools here, ranked against every public school in the same state and weighted by students tested. 50% is the state middle. From federal EDFacts data for the school year shown; newer years are not yet in the free federal mirror.'
			},
			{ key: 'schools_counted', label: 'Public schools counted', format: fmt.int },
			{ key: 'school_year', label: 'School year of the test results', format: fmt.text }
		]
	},
	{
		id: 'people',
		title: 'People',
		metrics: [
			{ key: 'population', label: 'Population', format: fmt.int },
			{
				key: 'population_growth_1y',
				label: 'Population growth, 1 year',
				format: fmt.signedPct,
				up: true
			},
			{
				key: 'net_migration',
				label: 'People moving in, net per year',
				format: fmt.signedInt,
				up: true
			},
			{
				key: 'college_students_per_1000',
				label: 'College students per 1,000 residents',
				format: fmt.ratio,
				help: 'In-person students, not online-only (fall 2023). Colleges and military bases bring a steady stream of renters.'
			},
			{ key: 'biggest_college', label: 'Biggest college', format: fmt.text },
			{ key: 'armed_forces_share', label: 'Adults serving in the military', format: fmt.pct }
		]
	},
	{
		id: 'prices',
		title: 'Prices and rents',
		metrics: [
			{
				key: 'median_price',
				label: 'Median home value',
				format: fmt.money,
				help: 'Home value is what owners estimate their home is worth (Census).'
			},
			{
				key: 'median_rent',
				label: 'Median rent, with utilities',
				format: fmt.rent,
				help: 'Rent is what renters pay now, utilities included (Census), not today’s asking rents.'
			},
			{
				key: 'price_to_rent',
				label: 'Price-to-rent ratio',
				format: fmt.ratio,
				help: 'Price ÷ a year’s rent. Lower is better for rentals; under about 15 tends to cash flow.'
			},
			{ key: 'price_growth_1y', label: 'Home prices, 1 year', format: fmt.signedPct },
			{
				key: 'price_growth_10y',
				label: 'Home values, last 10 years, per year',
				format: fmt.signedPct,
				up: true
			},
			{
				key: 'home_value_history',
				label: 'Home values, long run',
				format: fmt.text,
				help: 'Zillow home values from the first year it has for this metro to now, as a yearly rate.'
			},
			{
				key: 'rent_history',
				label: 'Asking rents, long run',
				format: fmt.text,
				help: 'Zillow asking rents from the first year it has for this metro to now, as a yearly rate.'
			},
			{
				key: 'rent_growth_1y',
				label: 'Asking rents, last 12 months',
				format: fmt.signedPct,
				up: true
			},
			{
				key: 'rent_pace_6m',
				label: 'Asking rents, last 6 months at a yearly pace',
				format: fmt.signedPct,
				up: true,
				help: 'Where rents are heading lately: the last 6 months of Zillow asking rents, stretched to a year. It isn’t a forecast.'
			},
			{
				key: 'rent_forecast_1y',
				label: 'Rents, expected next 12 months',
				format: fmt.signedPct,
				up: true
			},
			{
				key: 'cap_rate',
				label: 'Typical cap rate',
				format: fmt.pct,
				help: 'A year’s rent at the median home, less vacancy, property tax, insurance and repairs, as a share of the price. Investors who buy below the median do better.'
			}
		]
	},
	{
		id: 'rentals',
		title: 'Rentals and leasing',
		metrics: [
			{
				key: 'rental_dom',
				label: 'Days to lease a rental',
				format: fmt.days,
				help: 'Median days a rental is listed before a tenant takes it.'
			},
			{ key: 'rental_dom_change_1y', label: 'Days to lease, vs a year ago', format: fmt.signedPct },
			{ key: 'rental_listings', label: 'Rentals listed now', format: fmt.int },
			{
				key: 'rental_listings_change_1y',
				label: 'Rentals listed, vs a year ago',
				format: fmt.signedPct
			},
			{ key: 'rentals_leased_30d', label: 'Rentals leased, last 30 days', format: fmt.int },
			{
				key: 'months_rental_supply',
				label: 'Months of rentals on the market',
				format: fmt.months,
				help: 'Rentals listed ÷ rentals leased a month. Under 1 is tight; over 2 is soft.'
			},
			{ key: 'asking_rent', label: 'Typical asking rent', format: fmt.rent },
			{
				key: 'asking_rent_change_1y',
				label: 'Asking rent, vs a year ago',
				format: fmt.signedPct,
				up: true
			},
			{ key: 'renter_units', label: 'Homes lived in by renters', format: fmt.int },
			{ key: 'vacant_for_rent', label: 'Empty homes for rent', format: fmt.int },
			{
				key: 'rented_not_occupied',
				label: 'Rented, not moved into yet',
				format: fmt.int
			},
			{ key: 'rental_vacancy_rate', label: 'Rental vacancy', format: fmt.pct },
			{ key: 'vacant_units', label: 'All vacant homes', format: fmt.int }
		]
	},
	{
		id: 'tenants',
		title: 'Tenants and holding costs',
		metrics: [
			{
				key: 'cash_flow_zip_share',
				label: 'Neighborhoods where a typical rental cash flows',
				format: (n) => `${Math.round(n)}%`,
				help: 'Each zip code’s typical home bought with 20% down at its typical rent. More means better odds of finding a rental that pays for itself.'
			},
			{
				key: 'cash_flow_monthly',
				label: 'Cash flow on a typical rental',
				format: (n) => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}/mo`,
				up: true
			},
			{
				key: 'renter_income',
				label: 'Renters’ median household income',
				format: fmt.money,
				help: 'Who rents here: higher incomes mean tenants who can pay and stay.'
			},
			{
				key: 'rent_burden',
				label: 'Rent as a share of renters’ income',
				format: fmt.pct,
				help: 'Over about 35% means tenants are stretched, so late payments and turnover are likelier.'
			},
			{ key: 'property_tax_annual', label: 'Typical property tax a year', format: fmt.money }
		]
	},
	{
		id: 'flipping',
		title: 'Buying and selling',
		metrics: [
			{
				key: 'value_gap',
				label: 'How much more a typical home is worth than a cheap one',
				format: (n) => `${Math.round(n)}%`,
				help: 'Zillow home values: the middle third against the cheapest third. A bigger gap means more room to buy low, rehab and refinance all your money out on a BRRRR (about 67% or more).'
			},
			{ key: 'entry_value', label: 'Typical value, cheapest third of homes', format: fmt.money },
			{ key: 'typical_value', label: 'Typical value, middle third of homes', format: fmt.money },
			{
				key: 'median_listing_price',
				label: 'Median listing price',
				format: fmt.money,
				help: 'Higher-priced homes that sell leave more room for a flipper’s margin.'
			},
			{
				key: 'pending_ratio',
				label: 'Under contract for every 100 listed',
				format: fmt.int,
				help: 'How fast listings get bought: more means a flip sells sooner.'
			},
			{
				key: 'new_listings_per_1000',
				label: 'New listings a month per 1,000 people',
				format: fmt.ratio
			},
			{
				key: 'pending_listings',
				label: 'Homes selling a month',
				format: fmt.int,
				up: true,
				help: 'Homes under contract in the latest month (Realtor.com). It counts contracts signed, not closings, so closed sales run a little behind.'
			},
			{ key: 'pending_per_1000', label: 'Sales a month per 1,000 people', format: fmt.ratio },
			{
				key: 'sale_to_list',
				label: 'Sale price as a share of asking',
				format: fmt.pct,
				help: 'Redfin, latest month. Under 100% means buyers are getting discounts.'
			},
			{
				key: 'sold_above_list_share',
				label: 'Homes sold over asking',
				format: fmt.pct
			},
			{
				key: 'all_cash_share',
				label: 'Homes bought with all cash',
				format: fmt.pct
			},
			{
				key: 'investor_share',
				label: 'Homes bought by investors',
				format: fmt.pct,
				help: 'Redfin’s count for the biggest metros: a high share means more competition from other investors.'
			},
			{
				key: 'mortgages_90_days_late',
				label: 'Mortgages 90+ days late',
				format: fmt.pct,
				help: 'Consumer Financial Protection Bureau. A rising share can mean more distressed sellers.'
			}
		]
	},
	{
		id: 'vacation',
		title: 'Vacation demand',
		metrics: [
			{
				key: 'seasonal_share',
				label: 'Homes that are vacation homes',
				format: fmt.pct,
				help: 'Homes held for seasonal or vacation use (Census). A high share means visitors come here and short-term rentals are common.'
			},
			{ key: 'seasonal_homes', label: 'Vacation homes', format: fmt.int },
			{
				key: 'lodging_jobs_per_1000',
				label: 'Lodging jobs per 1,000 residents',
				format: fmt.ratio,
				help: 'Hotel, motel and vacation lodging jobs (Census). More means more visitors to house.'
			},
			{ key: 'lodging_businesses', label: 'Lodging businesses', format: fmt.int }
		]
	},
	{
		id: 'supply',
		title: 'Supply and construction',
		metrics: [
			{ key: 'housing_starts_12m', label: 'Housing starts, last 12 months', format: fmt.int },
			{ key: 'permits_12m', label: 'Building permits, last 12 months', format: fmt.int },
			{
				key: 'permits_per_1000',
				label: 'Permits per 1,000 residents',
				format: fmt.ratio,
				help: 'A lot of new building can hold rents down.'
			},
			{
				key: 'months_of_supply',
				label: 'Months of homes for sale',
				format: fmt.months,
				help: 'Under about 4 is a seller’s market; over 6 favors buyers.'
			},
			{ key: 'days_on_market', label: 'Days on market (homes for sale)', format: fmt.days },
			{ key: 'listings_for_sale', label: 'Homes for sale', format: fmt.int },
			{
				key: 'listings_change_1y',
				label: 'Homes for sale, vs a year ago',
				format: fmt.signedPct,
				help: 'More homes for sale than last year gives buyers more room to negotiate.'
			},
			{
				key: 'price_reduced_share',
				label: 'Listings with a price cut',
				format: fmt.pct
			}
		]
	},
	{
		id: 'housing',
		title: 'Housing mix',
		metrics: [
			{
				key: 'renter_share',
				label: 'Homes that are rented',
				format: fmt.pct,
				help: 'The rest are lived in by their owners.'
			},
			{
				key: 'multifamily_share',
				label: 'Homes that are apartments',
				format: fmt.pct,
				help: 'The rest are single-family homes, townhomes and the like.'
			},
			{
				key: 'median_home_age',
				label: 'Median home age',
				format: fmt.years,
				help: 'Older homes mean bigger repair budgets. See Learn › Construction.'
			}
		]
	},
	{
		id: 'rules',
		title: 'Laws and costs',
		metrics: [
			{ key: 'landlord_laws', label: 'Landlord laws', format: (v) => LANDLORD[v] ?? v },
			{ key: 'eviction_days', label: 'Typical eviction timeline', format: fmt.days },
			{ key: 'rent_control', label: 'Rent control', format: fmt.text },
			{ key: 'str_rules', label: 'Short-term rentals', format: fmt.text },
			{ key: 'property_tax_rate', label: 'Property tax rate', format: fmt.pct },
			{ key: 'insurance_change_1y', label: 'Home insurance cost, 1 year', format: fmt.signedPct },
			{
				key: 'eviction_filing_rate',
				label: 'Eviction filings per 100 renter homes (2018)',
				format: fmt.ratio,
				help: 'Princeton Eviction Lab’s latest county estimates. High filing rates often mean quick, routine filings, not just bad tenants.'
			},
			{
				key: 'opportunity_zones',
				label: 'Opportunity Zone neighborhoods',
				format: fmt.int,
				help: 'Census tracts named Qualified Opportunity Zones from 2027. Investing gains in them can defer and cut capital gains tax; ask a tax advisor.'
			}
		]
	},
	{
		id: 'risk',
		title: 'Risk',
		metrics: [
			{
				key: 'violent_crime_per_1000',
				label: 'Violent crimes per 1,000 residents',
				format: fmt.ratio,
				help: 'Crimes reported to the FBI by local police and sheriffs over the last 12 months.'
			},
			{
				key: 'property_crime_per_1000',
				label: 'Property crimes per 1,000 residents',
				format: fmt.ratio
			},
			{
				key: 'crime_coverage',
				label: 'Residents covered by those reports',
				format: (n) => `${Math.round(n)}%`,
				help: 'Some police departments don’t report to the FBI; the rates cover only the ones that do.'
			},
			{ key: 'school_rating', label: 'School rating', format: fmt.outOf10 },
			{
				key: 'natural_hazard_risk',
				label: 'Natural disaster risk, overall',
				format: (v) => LEVEL[v] ?? v,
				help: 'FEMA’s expected yearly damage to buildings for every hazard, as a share of what the buildings are worth, compared with every U.S. county. It drives insurance costs.'
			},
			{ key: 'flood_risk', label: 'Flood risk', format: (v) => LEVEL[v] ?? v },
			{ key: 'hurricane_risk', label: 'Hurricane risk', format: (v) => LEVEL[v] ?? v },
			{ key: 'wildfire_risk', label: 'Wildfire risk', format: (v) => LEVEL[v] ?? v },
			{ key: 'tornado_risk', label: 'Tornado risk', format: (v) => LEVEL[v] ?? v },
			{ key: 'earthquake_risk', label: 'Earthquake risk', format: (v) => LEVEL[v] ?? v }
		]
	}
];

const present = (v) => isNum(v) || (typeof v === 'string' && v !== '');

/** The groups with at least one number, each as FigureList rows. */
export function figureGroups(metrics = {}) {
	return GROUPS.map((g) => ({
		...g,
		figures: g.metrics
			.filter((m) => present(metrics[m.key]))
			.map((m) => ({
				label: m.label,
				value: m.format(metrics[m.key]),
				up: !!m.up && isNum(metrics[m.key]) && metrics[m.key] > 0
			})),
		help: g.metrics.filter((m) => m.help && present(metrics[m.key])).map((m) => m.help)
	})).filter((g) => g.figures.length);
}

/** The few numbers on a market's card or row. */
export function cardStats(metrics = {}) {
	return [
		['median_price', 'Median value', fmt.money],
		['median_rent', 'Median rent', fmt.rent],
		['price_to_rent', 'Price to rent', fmt.ratio],
		['job_growth_1y', 'Job growth', fmt.signedPct]
	]
		.filter(([k]) => isNum(metrics[k]))
		.map(([k, label, f]) => ({ label, value: f(metrics[k]) }));
}

/** "Rents are up 3.2% over the last year, and expected to rise 2.1% in the next 12 months." */
export function rentOutlook(metrics = {}) {
	const past = metrics.rent_growth_1y;
	const next = metrics.rent_forecast_1y;
	const way = (n, up, down) => (n > 0.25 ? up : n < -0.25 ? down : null);
	const parts = [];
	if (isNum(past)) {
		const w = way(past, 'up', 'down');
		parts.push(
			w
				? `Rents are ${w} ${Math.abs(past).toFixed(1)}% over the last year`
				: 'Rents are flat over the last year'
		);
	}
	if (isNum(next)) {
		const w = way(next, 'rise', 'fall');
		parts.push(
			w
				? `${parts.length ? 'and' : 'Rents are'} expected to ${w} ${Math.abs(next).toFixed(1)}% in the next 12 months`
				: `${parts.length ? 'and' : 'Rents are'} expected to stay about flat in the next 12 months`
		);
	}
	return parts.length ? `${parts.join(', ')}.` : '';
}

export const TIERS = {
	primary: {
		label: 'Major metro',
		plural: 'Major metros',
		note: 'Every metro area of 500,000 people or more. Deep job markets and the most competition from other buyers.'
	},
	secondary: {
		label: 'Secondary market',
		plural: 'Secondary markets',
		note: 'Smaller metros of 100,000 to 500,000 people, near a major metro. Often better prices with real job growth.'
	},
	tertiary: {
		label: 'Tertiary market',
		plural: 'Tertiary markets',
		note: 'Small cities and towns under 100,000 people. The cheapest entry and highest yields, with fewer jobs and buyers.'
	}
};

/** Which way is better for an investor, for metrics where that's clear. */
const BETTER = {
	job_growth_1y: 'high',
	unemployment_rate: 'low',
	median_household_income: 'high',
	top_industry_share: 'low',
	population_growth_1y: 'high',
	net_migration: 'high',
	price_to_rent: 'low',
	rent_growth_1y: 'high',
	rent_forecast_1y: 'high',
	cap_rate: 'high',
	permits_per_1000: 'low',
	rental_dom: 'low',
	rental_dom_change_1y: 'low',
	rental_listings_change_1y: 'low',
	months_rental_supply: 'low',
	asking_rent_change_1y: 'high',
	seasonal_share: 'high',
	pending_ratio: 'high',
	value_gap: 'high',
	new_listings_per_1000: 'high',
	pending_per_1000: 'high',
	pending_listings: 'high',
	cash_flow_monthly: 'high',
	cash_flow_zip_share: 'high',
	wage_growth_1y: 'high',
	new_jobs_per_1000: 'high',
	higher_pay_jobs_per_1000: 'high',
	new_investment_per_resident: 'high',
	renter_income: 'high',
	rent_burden: 'low',
	lodging_jobs_per_1000: 'high',
	days_on_market: 'low',
	price_reduced_share: 'low',
	rental_vacancy_rate: 'low',
	eviction_days: 'low',
	property_tax_rate: 'low',
	insurance_change_1y: 'low',
	violent_crime_per_1000: 'low',
	property_crime_per_1000: 'low',
	school_rating: 'high'
};

/**
 * Side-by-side rows for the compare page: each group's metrics that at least one market has,
 * with each market's formatted value and which one is best (when it's clear which way is
 * better and two or more markets have the number).
 */
export function compareGroups(markets) {
	return GROUPS.map((g) => ({
		id: g.id,
		title: g.title,
		rows: g.metrics
			.filter((m) => markets.some((mk) => present(mk.metrics?.[m.key])))
			.map((m) => {
				const raw = markets.map((mk) => mk.metrics?.[m.key]);
				const nums = raw.filter(isNum);
				const dir = BETTER[m.key];
				const best =
					dir && nums.length > 1 && new Set(nums).size > 1
						? dir === 'high'
							? Math.max(...nums)
							: Math.min(...nums)
						: undefined;
				return {
					key: m.key,
					label: m.label,
					cells: raw.map((v) => ({
						value: present(v) ? m.format(v) : '—',
						best: best !== undefined && v === best
					}))
				};
			})
	})).filter((g) => g.rows.length);
}
