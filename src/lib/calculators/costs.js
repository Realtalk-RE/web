export const TAX_RATES = {
	AL: 0.37,
	AK: 0.94,
	AZ: 0.48,
	AR: 0.56,
	CA: 0.7,
	CO: 0.5,
	CT: 1.54,
	DE: 0.54,
	DC: 0.6,
	FL: 0.78,
	GA: 0.79,
	HI: 0.29,
	ID: 0.5,
	IL: 1.88,
	IN: 0.76,
	IA: 1.33,
	KS: 1.21,
	KY: 0.74,
	LA: 0.55,
	ME: 0.98,
	MD: 0.92,
	MA: 1.0,
	MI: 1.19,
	MN: 1.0,
	MS: 0.58,
	MO: 0.89,
	MT: 0.61,
	NE: 1.44,
	NV: 0.5,
	NH: 1.5,
	NJ: 1.88,
	NM: 0.63,
	NY: 1.3,
	NC: 0.66,
	ND: 0.92,
	OH: 1.36,
	OK: 0.79,
	OR: 0.81,
	PA: 1.26,
	RI: 1.12,
	SC: 0.49,
	SD: 1.0,
	TN: 0.52,
	TX: 1.4,
	UT: 0.48,
	VT: 1.51,
	VA: 0.78,
	WA: 0.75,
	WV: 0.51,
	WI: 1.32,
	WY: 0.53
};
export const NATIONAL_TAX = 0.89;
export const INS_PREMIUMS = {
	AL: 3716,
	AK: 1492,
	AZ: 2397,
	AR: 3195,
	CA: 1653,
	CO: 5511,
	CT: 2132,
	DE: 1461,
	DC: 1558,
	FL: 8471,
	GA: 2301,
	HI: 738,
	ID: 2412,
	IL: 2802,
	IN: 2869,
	IA: 3148,
	KS: 5289,
	KY: 4471,
	LA: 5185,
	ME: 1299,
	MD: 2242,
	MA: 2112,
	MI: 3071,
	MN: 3333,
	MS: 2602,
	MO: 3783,
	MT: 3221,
	NE: 5513,
	NV: 1876,
	NH: 1324,
	NJ: 1449,
	NM: 3497,
	NY: 1844,
	NC: 3799,
	ND: 2846,
	OH: 2109,
	OK: 5378,
	OR: 1647,
	PA: 1434,
	RI: 2379,
	SC: 2870,
	SD: 3740,
	TN: 3198,
	TX: 4582,
	UT: 1771,
	VT: 1017,
	VA: 1939,
	WA: 1766,
	WV: 1961,
	WI: 1836,
	WY: 2075
};
export const NATIONAL_PREMIUM = 2872;
export const PREMIUM_COVERAGE = 300000;
export const LANDLORD_MARKUP = 1.25;
const SINCE_2022 = 1.38;
const PRICE_PULL = 0.5;
export const OWNER_LIVES_THERE = ['home-cost', 'rent-vs-buy', 'house-hack'];
export const PMI_BANDS = [
	{ below: 5, rate: 0.7 },
	{ below: 10, rate: 0.53 },
	{ below: 15, rate: 0.38 },
	{ below: 20, rate: 0.2 }
];
export const PMI_ENDS_AT = 0.8;
export const COST_SOURCES =
	'Property tax: Census 2020–2024 rates by ZIP code, or Tax Foundation 2024 effective rates by state. Insurance: U.S. Treasury average bills by ZIP code, raised to 2026, or Insurance.com 2026 state averages, plus 25% for a landlord policy. PMI: Arch MI 2026 rate card, 740–759 credit.';

const blank = (v) => v === '' || v == null;
const num = (v) => Number(v) || 0;

export function stateFrom(address) {
	const found = String(address ?? '').match(
		/\b([A-Z]{2})\s*,?\s*\d{5}(?:-\d{4})?\s*(?:,?\s*(?:USA|US))?\s*$/
	);
	const ending =
		found ?? String(address ?? '').match(/,\s*([A-Z]{2})\.?\s*(?:,?\s*(?:USA|US))?\s*$/);
	return ending && ending[1] in TAX_RATES ? ending[1] : '';
}

export const taxRateFor = (state) => TAX_RATES[state] ?? NATIONAL_TAX;

export const taxGuess = (values, base = 'price') =>
	(num(values[base]) * (num(values.zipTaxRate) || taxRateFor(values.taxState))) / 100 / 12;

export const insRateFor = (state, landlord = true) =>
	((INS_PREMIUMS[state] ?? NATIONAL_PREMIUM) / PREMIUM_COVERAGE) * (landlord ? LANDLORD_MARKUP : 1);

export const localInsurance = ({ bill, value }, price, landlord = true) =>
	(bill * SINCE_2022 * (landlord ? LANDLORD_MARKUP : 1) * (price / value) ** PRICE_PULL) / 12;

export const insGuess = (values, landlord = true, base = 'price') => {
	const price = num(values[base]);
	const bill = num(values.zipInsBill);
	const value = num(values.zipInsValue);
	return bill && value
		? localInsurance({ bill, value }, price, landlord)
		: (price * insRateFor(values.taxState, landlord)) / 12;
};

export function pmiRateFor(down) {
	if (!(down < 20)) return 0;
	return PMI_BANDS.find((b) => down < b.below)?.rate ?? 0;
}

export const pmiOn = (loan, down, values = {}) =>
	blank(values.pmi) ? (Math.max(0, loan) * pmiRateFor(down)) / 100 / 12 : num(values.pmi);

export function withCostsFilled(values = {}, landlord = true, base = 'price') {
	const price = num(values[base]);
	if (!price) return values;
	const out = { ...values };
	if (blank(values.tax)) out.tax = String(Math.round(taxGuess(values, base)));
	if (blank(values.ins)) out.ins = String(Math.round(insGuess(values, landlord, base)));
	return out;
}

const asks = (calculator, key) => calculator.steps.some((s) => s.key === key);
const VALUE_METHODS = ['run', 'figures', 'receipt', 'plain'];

export function withCosts(calculator) {
	const base = calculator.costBase ?? 'price';
	if (!asks(calculator, base) || !(asks(calculator, 'tax') || asks(calculator, 'ins'))) {
		return calculator;
	}
	const out = { ...calculator };
	const landlord = !OWNER_LIVES_THERE.includes(calculator.id);
	out.steps = calculator.steps.map((s) => {
		if (s.key === 'tax') {
			return {
				...s,
				placeholder: '',
				hint: 'We work it out from the price and the typical tax rate for the ZIP code in the address, or an average rate without one. Type the real bill to replace it.',
				guess: (values) => taxGuess(values, base)
			};
		}
		if (s.key === 'ins') {
			return {
				...s,
				placeholder: '',
				hint: landlord
					? 'We work it out from the price and the average bill for the ZIP code in the address, or the state’s average without one, plus 25% for a landlord policy. Type your quote to replace it.'
					: 'We work it out from the price and the average homeowners bill for the ZIP code in the address, or the state’s average without one. Type your quote to replace it.',
				guess: (values) => insGuess(values, landlord, base)
			};
		}
		return s;
	});
	for (const name of VALUE_METHODS) {
		if (typeof calculator[name] === 'function') {
			out[name] = function (values, ...rest) {
				return calculator[name].call(this, withCostsFilled(values, landlord, base), ...rest);
			};
		}
	}
	return out;
}
