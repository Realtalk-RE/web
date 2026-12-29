export const ELECTRIC_BILL_YEAR = 2024;
export const ELECTRIC_BILLS = {
	AL: 174,
	AK: 144,
	AZ: 160,
	AR: 129,
	CA: 161,
	CO: 101,
	CT: 200,
	DE: 151,
	DC: 113,
	FL: 156,
	GA: 151,
	HI: 212,
	ID: 109,
	IL: 110,
	IN: 133,
	IA: 112,
	KS: 124,
	KY: 134,
	LA: 141,
	ME: 134,
	MD: 166,
	MA: 167,
	MI: 119,
	MN: 110,
	MS: 155,
	MO: 129,
	MT: 108,
	NE: 110,
	NV: 139,
	NH: 145,
	NJ: 128,
	NM: 93,
	NY: 140,
	NC: 143,
	ND: 118,
	OH: 135,
	OK: 132,
	OR: 130,
	PA: 145,
	RI: 162,
	SC: 150,
	SD: 128,
	TN: 143,
	TX: 164,
	UT: 95,
	VT: 126,
	VA: 149,
	WA: 114,
	WV: 155,
	WI: 111,
	WY: 108
};
export const GAS_SPENDING_2020 = {
	AL: 550,
	AK: 1393,
	AZ: 438,
	AR: 695,
	CA: 506,
	CO: 467,
	CT: 864,
	DE: 666,
	DC: 475,
	FL: 371,
	GA: 769,
	HI: 625,
	ID: 492,
	IL: 678,
	IN: 664,
	IA: 505,
	KS: 633,
	KY: 620,
	LA: 438,
	ME: 723,
	MD: 726,
	MA: 876,
	MI: 703,
	MN: 613,
	MS: 500,
	MO: 720,
	MT: 536,
	NE: 544,
	NV: 523,
	NH: 820,
	NJ: 735,
	NM: 434,
	NY: 924,
	NC: 577,
	ND: 460,
	OH: 706,
	OK: 537,
	OR: 569,
	PA: 801,
	RI: 1108,
	SC: 457,
	SD: 465,
	TN: 506,
	TX: 433,
	UT: 663,
	VT: 820,
	VA: 714,
	WA: 675,
	WV: 660,
	WI: 542,
	WY: 690
};
const GAS_PRICE_RISE = 15.23 / 10.78;
const NO_GAS_ELECTRIC = 1574 / 1380;
export const TYPICAL_ENERGY_SIZE = 1650;
const SIZE_PULL = 0.42;
const SMALLEST = 500;
const BIGGEST = 5000;
export const WATER_SEWER = 1065 / 12;
export const TRASH = 62.5;

export function utilityBills(state, sqft, gas) {
	if (!ELECTRIC_BILLS[state]) return null;
	const size = Math.min(BIGGEST, Math.max(SMALLEST, sqft || TYPICAL_ENERGY_SIZE));
	const factor = (size / TYPICAL_ENERGY_SIZE) ** SIZE_PULL;
	const bills = {
		electricity: ELECTRIC_BILLS[state] * factor * (gas ? 1 : NO_GAS_ELECTRIC),
		gas: gas ? (GAS_SPENDING_2020[state] / 12) * GAS_PRICE_RISE * factor : 0,
		water: WATER_SEWER,
		trash: TRASH
	};
	return { ...bills, total: Object.values(bills).reduce((sum, bill) => sum + bill, 0) };
}
