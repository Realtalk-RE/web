import { expenseDefaults } from '#lib/components/Calculator/cashFlow.js';
import { insGuess, taxGuess } from '#lib/calculators/costs.js';
import { FLIP } from '#lib/calculators/flip.js';
import { fetchLaborCost } from '#lib/calculators/laborCost.js';
import { LOAN_CLOSING } from '#lib/calculators/loan.js';
import { zillowEstimate, zipEstimate } from '#lib/calculators/salePrice.js';
import { fetchZipHome } from '#lib/calculators/zipHome.js';
import { areaEstimate, fetchAreaRent, sizeFrom } from './areaRent.js';
import { REPAIR_SIZE, bigRepairs } from './bigRepairs.js';
import { landlordInsurance, upkeepCost } from './upkeep.js';
import { NO_TRANSFER_TAX, transferTax } from './transferTax.js';
import { TYPICAL_ENERGY_SIZE, utilityBills } from './utilityBills.js';

const BEDS = ['1 bedroom', '2 bedrooms', '3 bedrooms', '4 bedrooms', '5 bedrooms'];
const MANAGERS = ['I’ll manage it', 'Manager, 8% of rent', 'Manager, 10% of rent'];
const MANAGER_FEES = [0, 8, 10];
const DOWN = ['Cash, no loan', '3.5% down', '5% down', '10% down', '20% down', '25% down'];
const DOWN_SHARE = [1, 0.035, 0.05, 0.1, 0.2, 0.25];
const TITLE_FEES = 2993;
const TAX_MONTHS_AHEAD = 3;
const OLDEST = 150;
const FIRST_YEAR = 1700;

export const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
const monthly = (n) => `${money(n)}/mo`;
const number = (text) => Number(String(text ?? '').replace(/[^0-9.]/g, '')) || 0;
const to = (n, step) => Math.round(n / step) * step;
const link = (path, values) =>
	`${path}${path.includes('?') ? '&' : '?'}${new URLSearchParams(
		Object.entries(values).map(([key, value]) => [
			key,
			typeof value === 'string' ? value : String(Math.round(value))
		])
	)}`;
const monthName = (month) =>
	new Date(`${month}-15T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

async function getJson(path) {
	const response = await fetch(path);
	if (response.ok) return response.json();
	if (response.status === 404) return null;
	throw new Error(path);
}

const priceError = (text) => (number(text) >= 1000 ? '' : 'Type the price, like 200,000.');
const sizeError = (text) =>
	!String(text).trim() || sizeFrom(text) ? '' : 'Type the size in square feet, like 1,400.';
const ageError = (text) => {
	const typed = String(text).trim();
	return !typed || (/^\d+$/.test(typed) && Number(typed) <= OLDEST) ? '' : 'Type the age in years.';
};

const place = { key: 'place', label: 'Address with ZIP, or just a ZIP code', wide: true };
const beds = { key: 'beds', label: 'Bedrooms', options: BEDS, start: BEDS[2] };
const size = (typical) => ({
	key: 'sqft',
	label: 'Square footage',
	placeholder: () => typical.toLocaleString('en-US'),
	check: sizeError
});
const price = (label) => ({ key: 'price', label, money: true, check: priceError });
const age = (key, label) => ({ key, label, check: ageError });
const yearError = (text) => {
	const typed = String(text).trim();
	const year = Number(typed);
	return !typed || (/^\d{4}$/.test(typed) && year >= FIRST_YEAR && year <= new Date().getFullYear())
		? ''
		: 'Type the year, like 1975.';
};

function taxAndInsurance(home, price, state) {
	const cost = { price, taxState: state };
	const rate = home?.tax_rate;
	const bills = home?.insurance;
	return {
		tax: Math.round(rate ? (price * rate) / 100 / 12 : taxGuess(cost)),
		ins: Math.round(bills ? landlordInsurance(bills, price) : insGuess(cost)),
		taxNote: rate
			? `Tax is ${rate}% of the price a year, typical for this ZIP code.`
			: 'Tax uses the state average.',
		insNote: bills?.local
			? 'Insurance starts from average bills in this ZIP code.'
			: 'Insurance starts from the state average.',
		taxSource: rate ? 'Census 2020–2024' : 'Tax Foundation 2024',
		insSource: bills ? 'U.S. Treasury 2022, raised to 2026' : 'Insurance.com 2026'
	};
}

const homeValue = {
	id: 'arv',
	name: 'ARV estimator',
	about: 'What a home could sell for once it’s fixed up.',
	button: 'Estimate ARV',
	fields: [
		place,
		beds,
		{
			...size(1400),
			placeholder: (area) => (area?.price?.medianSqft || 1400).toLocaleString('en-US')
		}
	],
	async load({ zip }) {
		const found = await getJson(`/api/v1/research/zip-price/${zip}`);
		return found?.price ? { price: found.price } : null;
	},
	missing: (zip) => `We don’t have home prices for ${zip} yet.`,
	estimate({ values, area, zip }) {
		const { price: found } = area;
		const bedrooms = BEDS.indexOf(values.beds) + 1;
		const sqft = sizeFrom(values.sqft) || found.medianSqft;
		const byFoot = zipEstimate(found, { sqft });
		const zillow = zillowEstimate(found, { beds: bedrooms });
		const value = byFoot?.value ?? zillow?.byBeds;
		if (!value) return null;
		return {
			label: `Area estimate${byFoot ? `, ${sqft.toLocaleString('en-US')} sq ft` : `, ${values.beds}`} in ${zip}`,
			value: money(value),
			figures: [
				byFoot && { label: 'Asking price a square foot', value: money(found.perSqft) },
				zillow?.byBeds && {
					label: `Typical ${bedrooms}-bedroom home`,
					value: money(zillow.byBeds)
				},
				zillow?.top && { label: 'Nicer homes (top third)', value: money(zillow.top) }
			],
			notes: [
				byFoot
					? 'Based on what homes in the ZIP code are listed for, in all conditions. Check it against remodeled homes that sold nearby.'
					: 'Based on typical home values in the ZIP code, in all conditions. The square footage doesn’t change it here.'
			],
			source: [
				byFoot && `Realtor.com, ${monthName(found.as_of)}`,
				zillow && `Zillow, ${monthName(zillow.as_of)}`
			],
			actions: [
				{
					label: `Use ${money(value)} in Fix and flip`,
					href: link('/analyze/cash-flow?method=flip', { arv: value })
				},
				{
					label: 'Use it in BRRRR',
					href: link('/analyze/cash-flow?method=brrrr', { arv: value })
				}
			]
		};
	}
};

const expenses = {
	id: 'expenses',
	name: 'Expenses estimator',
	about: 'What a rental costs to run each month, before the mortgage.',
	button: 'Estimate expenses',
	fields: [
		place,
		price('Purchase price'),
		{
			key: 'rent',
			label: 'Monthly rent',
			money: true,
			placeholder: (area) => {
				const typical = areaEstimate(area?.rents, 3);
				return typical ? typical.rent.toLocaleString('en-US') : '';
			},
			check: (text, area) =>
				number(text) >= 100 || (!String(text).trim() && areaEstimate(area?.rents, 3))
					? ''
					: 'Type the rent, like 1,500.'
		},
		size(REPAIR_SIZE),
		{
			key: 'built',
			label: 'Year built',
			placeholder: (area) => String(area?.home?.built ?? ''),
			check: yearError
		},
		{ key: 'manager', label: 'Who manages it', options: MANAGERS, start: MANAGERS[0] }
	],
	load: async ({ zip }) => {
		const [rents, home, labor] = await Promise.all([
			fetchAreaRent(zip).catch(() => null),
			fetchZipHome(zip),
			fetchLaborCost(zip).catch(() => null)
		]);
		return { rents, home, labor };
	},
	estimate({ values, area, state }) {
		const price = number(values.price);
		const typical = areaEstimate(area.rents, 3)?.rent;
		const rent = number(values.rent) || typical;
		const local = taxAndInsurance(area.home, price, state);
		const { tax, ins } = local;
		const sqft = sizeFrom(values.sqft) || REPAIR_SIZE;
		const built = Number(values.built) || area.home?.built || 0;
		const upkeep = upkeepCost({ sqft, built });
		const big = bigRepairs({ sqft, labor: area.labor?.index ?? 100 }).monthly;
		const shareOfRent = (amount) => ((amount / rent) * 100).toFixed(1);
		const guessed = [
			!sizeFrom(values.sqft) && `${REPAIR_SIZE.toLocaleString('en-US')} sq ft`,
			!Number(values.built) && built && `built in ${built}, typical for this ZIP code`
		].filter(Boolean);
		const share = (percent) => (rent * percent) / 100;
		const fee = MANAGER_FEES[MANAGERS.indexOf(values.manager)];
		const rows = [
			['Property tax', tax],
			['Landlord insurance', ins],
			['Repairs', upkeep],
			['Big replacements', big],
			[`Empty months, ${expenseDefaults.vacancy}% of rent`, share(expenseDefaults.vacancy)],
			fee && [`Property manager, ${fee}% of rent`, share(fee)]
		].filter(Boolean);
		const total = rows.reduce((sum, [, amount]) => sum + amount, 0);
		return {
			label: 'Monthly expenses',
			value: money(total),
			unit: '/mo',
			figures: [
				...rows.map(([label, amount]) => ({ label, value: monthly(amount) })),
				{ label: 'Share of the rent', value: `${Math.round((total / rent) * 100)}%` }
			],
			notes: [
				!number(values.rent) &&
					`Uses ${money(rent)} rent, typical for 3 bedrooms in this ZIP code.`,
				guessed.length && `Uses ${guessed.join(', ')}.`,
				local.taxNote,
				local.insNote,
				'Repairs are what owners spend on homes this size and age. Big replacements save up for the roof, heating, windows and other big items.',
				'HOA dues and utilities you pay are extra.'
			],
			source: [
				local.taxSource,
				local.insSource,
				'Census housing survey 2023',
				'Our Capex estimator'
			],
			actions: [
				{
					label: 'Use these in Cash flow',
					href: link('/analyze/cash-flow', {
						price,
						rent,
						tax,
						ins,
						maintenance: shareOfRent(upkeep),
						capex: shareOfRent(big),
						...(fee ? { management: fee } : {})
					})
				}
			]
		};
	}
};

const SIDES = ['Buying', 'Selling'];
const closing = {
	id: 'closing-costs',
	name: 'Closing costs estimator',
	about: 'What you’ll pay at closing when you buy or sell.',
	button: 'Estimate closing costs',
	fields: [
		place,
		{ key: 'side', label: 'Buying or selling', options: SIDES, start: SIDES[0] },
		price('Price'),
		{
			key: 'down',
			label: 'Down payment',
			options: DOWN,
			start: DOWN[4],
			when: (values) => values.side === SIDES[0]
		}
	],
	load: async ({ zip }) => ({ home: await fetchZipHome(zip) }),
	estimate({ values, area, state }) {
		const amount = number(values.price);
		const buying = values.side === SIDES[0];
		const deedTax = transferTax(state, amount, buying ? 'buyer' : 'seller');
		const local = taxAndInsurance(area.home, amount, state);
		const loan = amount * (1 - DOWN_SHARE[DOWN.indexOf(values.down)]);
		const rows = buying
			? [
					loan
						? ['Loan, title and closing fees', Math.max(TITLE_FEES, (loan * LOAN_CLOSING) / 100)]
						: ['Title and closing fees', TITLE_FEES],
					['First year of insurance', local.ins * 12],
					loan && [
						`Property tax set aside, ${TAX_MONTHS_AHEAD} months`,
						local.tax * TAX_MONTHS_AHEAD
					],
					deedTax && ['Transfer tax, buyer’s share', deedTax]
				]
			: [
					[`Agent fees, ${FLIP.agentFees}%`, (amount * FLIP.agentFees) / 100],
					[`Title and escrow, ${FLIP.titleEscrow}%`, (amount * FLIP.titleEscrow) / 100],
					deedTax && ['Transfer tax, seller’s share', deedTax]
				];
		const kept = rows.filter(Boolean);
		const total = to(
			kept.reduce((sum, [, cost]) => sum + cost, 0),
			100
		);
		return {
			label: buying ? 'Cash for closing costs' : 'Cost to sell',
			value: money(total),
			figures: [
				...kept.map(([label, cost]) => ({ label, value: money(cost) })),
				{ label: 'Share of the price', value: `${((total / amount) * 100).toFixed(1)}%` }
			],
			notes: [
				buying && loan ? 'Your down payment is extra.' : '',
				buying && loan ? local.taxNote : '',
				buying ? local.insNote : '',
				NO_TRANSFER_TAX.includes(state)
					? 'This state has no transfer tax.'
					: 'Some cities and counties add their own transfer tax, and who pays it can be negotiated.'
			],
			source: [
				buying && 'LodeStar 2025',
				buying && loan && local.taxSource,
				buying && local.insSource,
				'State transfer tax laws, December 2026'
			].filter(Boolean),
			actions: buying
				? []
				: [
						{
							label: `Use ${money(total)} in Fix and flip`,
							href: link('/analyze/cash-flow?method=flip', { arv: amount, sellClosing: total })
						}
					]
		};
	}
};

const repairs = {
	id: 'capex',
	name: 'Capex estimator',
	about: 'What to save each month for the big things that wear out.',
	button: 'Estimate savings',
	fields: [
		place,
		size(REPAIR_SIZE),
		age('roofAge', 'Roof age, years'),
		age('hvacAge', 'Heat and AC age'),
		age('heaterAge', 'Water heater age')
	],
	load: async ({ zip }) => ({ labor: await fetchLaborCost(zip) }),
	estimate({ values, area }) {
		const ages = Object.fromEntries(
			['roofAge', 'hvacAge', 'heaterAge']
				.filter((key) => values[key].trim())
				.map((key) => [key, Number(values[key])])
		);
		const found = bigRepairs({
			sqft: sizeFrom(values.sqft),
			labor: area.labor?.index ?? 100,
			ages
		});
		const soon = found.items.filter((item) => item.soon);
		return {
			label: 'Save each month',
			value: money(to(found.monthly, 5)),
			unit: '/mo',
			figures: found.items.map((item) => ({
				label: `${item.label}, ${money(to(item.cost, 100))} every ${item.lasts} years`,
				value: monthly(item.monthly)
			})),
			notes: [
				soon.length &&
					`Could be due within 5 years: ${soon.map((item) => item.label.toLowerCase()).join(', ')}.`,
				Object.keys(ages).length < 3 &&
					'Where the age is blank, we spread the cost over its whole life.'
			],
			source: ['Costs: our Rehab estimator', 'How long things last: InterNACHI'],
			actions: []
		};
	}
};

const HEAT = ['Yes', 'No, all electric'];
const utilities = {
	id: 'utilities',
	name: 'Utilities estimator',
	about: 'What the utilities could run each month if you pay them.',
	button: 'Estimate utilities',
	fields: [
		place,
		size(TYPICAL_ENERGY_SIZE),
		{ key: 'gas', label: 'Natural gas', options: HEAT, start: HEAT[0] }
	],
	load: async () => ({}),
	estimate({ values, state }) {
		const bills = utilityBills(state, sizeFrom(values.sqft), values.gas === HEAT[0]);
		if (!bills) return null;
		return {
			label: 'All utilities',
			value: money(to(bills.total, 5)),
			unit: '/mo',
			figures: [
				{ label: 'Electricity', value: monthly(bills.electricity) },
				bills.gas && { label: 'Natural gas', value: monthly(bills.gas) },
				{ label: 'Water and sewer', value: monthly(bills.water) },
				{ label: 'Trash', value: monthly(bills.trash) }
			],
			notes: [
				'A yearly average. Electricity and gas are for the state; water, sewer and trash are national.'
			],
			source: ['U.S. Energy Information Administration', 'doxo 2026', 'Move.org 2026'],
			actions: []
		};
	}
};

export const TOOLS = [homeValue, expenses, closing, repairs, utilities];
export const findTool = (id) => TOOLS.find((tool) => tool.id === id);
export const startValues = (tool) =>
	Object.fromEntries(tool.fields.map((field) => [field.key, field.start ?? '']));
