export const OVERHEAD_PCT = 43;

export const COOLED_SQFT_PER_TON = 500;
const SMALLEST_SYSTEM_TONS = 1.5;
const BIGGEST_SYSTEM_TONS = 5;

export function hvacSize(sqft) {
	const needed = Math.max(SMALLEST_SYSTEM_TONS, sqft / COOLED_SQFT_PER_TON);
	const systems = Math.ceil(needed / BIGGEST_SYSTEM_TONS);
	const each = Math.max(SMALLEST_SYSTEM_TONS, Math.round((needed / systems) * 2) / 2);
	return { systems, each, tons: systems * each };
}

export const SQFT_PER_WINDOW = 160;
export const windowsFor = (sqft) => Math.max(1, Math.round(sqft / SQFT_PER_WINDOW));

export const SEWER_FEET = 50;

export const BIG_PARTS = {
	windows: { each: 800, share: 0.3 },
	siding: { perWallSqft: 17950 / 1250, share: 0.5 },
	waterHeater: { each: 1700, share: 0.4 },
	panel: { each: 2400, share: 0.5 },
	sewer: { perFoot: 90, share: 0.7 },
	foundation: { each: 5200, share: 0.7 }
};

export const WALL_PER_FLOOR_SQFT = 0.9;

export const PERMITS = {
	kitchen: 500,
	baths: 300,
	basement: 300,
	roof: 250,
	hvac: 250,
	windows: 200,
	siding: 200,
	waterHeater: 100,
	panel: 200,
	sewer: 300,
	foundation: 300,
	wiring: 200,
	pipes: 200,
	deck: 300
};
export const FULL_GUT_PERMITS = 2000;
export const NO_PERMIT_WHEN_COSMETIC = ['kitchen', 'baths', 'basement'];

export function permitTotal(parts) {
	return Math.min(
		FULL_GUT_PERMITS,
		parts.reduce((sum, id) => sum + (PERMITS[id] ?? 0), 0)
	);
}

const ESTIMATE = 'RealTalk’s own estimate, set Dec 2026';

export const REHAB_SOURCES = [
	{
		what: 'Materials, fixtures and appliances',
		from: 'Home Depot, Scottsdale, AZ, Nov 25–26, 2026'
	},
	{
		what: 'Local contractor pay',
		from: 'Bureau of Labor Statistics, May 2025',
		href: 'https://www.bls.gov/oes/tables.htm'
	},
	{
		what: 'Contractor overhead and profit',
		from: 'National Association of Home Builders, 2024 figures, published Apr 2026. Remodelers kept 29.9% of what they charged, which is 43% on top of their costs',
		href: 'https://eyeonhousing.org/2026/04/remodelers-saw-profit-margin-gains-in-2024/'
	},
	{
		what: 'Heating and cooling size',
		from: 'Carrier’s rule of 20 to 30 BTU a square foot, Sep 2026. We use 24, and count two systems when one isn’t enough',
		href: 'https://www.carrier.com/us/en/residential/hvac-resources/heat-pumps/size.html'
	},
	{
		what: 'Siding',
		from: 'Cost vs. Value Report, 2025: $17,950 for 1,250 sq ft of vinyl',
		href: 'https://www.jlconline.com/cost-vs-value/2025/national/'
	},
	{
		what: 'New windows',
		from: 'Inch Calculator, Sep 2023: $400 to $800 each for vinyl. We use $800',
		href: 'https://www.inchcalculator.com/window-replacement-cost/'
	},
	{
		what: 'Water heater',
		from: 'Inch Calculator, Sep 2023: $1,700 on average',
		href: 'https://www.inchcalculator.com/water-heater-cost-guide/'
	},
	{
		what: 'Electrical panel',
		from: 'Inch Calculator, Aug 2023: $1,800 to $3,000 for a new 200 amp panel. We use $2,400',
		href: 'https://www.inchcalculator.com/electrical-panel-upgrade-cost-guide/'
	},
	{
		what: 'Foundation repair',
		from: 'Fixr, Jan 2026: $5,200 on average, usually $2,200 to $8,200',
		href: 'https://www.fixr.com/costs/repair-foundation'
	},
	{ what: 'Labor cost of each job, before local pay', from: ESTIMATE },
	{ what: 'Sewer line, $90 a foot', from: ESTIMATE },
	{ what: 'Permits and dumpsters', from: `${ESTIMATE}. Your city sets the real fee` },
	{ what: 'Turning a space into living space', from: ESTIMATE }
];
