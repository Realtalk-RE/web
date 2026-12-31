const TOP = Infinity;
const flat = (rate) => [[TOP, rate]];

const HAWAII_INVESTOR = [
	[600000, 0.15],
	[1000000, 0.25],
	[2000000, 0.4],
	[4000000, 0.6],
	[6000000, 0.85],
	[10000000, 1.1],
	[TOP, 1.25]
];
const DC_EACH = [
	[400000, 1.1],
	[TOP, 1.45]
];
const JERSEY_LOWER = [
	[150000, 0.4],
	[200000, 0.67],
	[TOP, 0.78]
];
const JERSEY_HIGHER = [
	[150000, 0.58],
	[200000, 0.85],
	[550000, 0.96],
	[850000, 1.06],
	[1000000, 1.16],
	[TOP, 1.21]
];
const JERSEY_OVER_A_MILLION = [
	[1000000.01, 0],
	[2000000.01, 1],
	[2500000.01, 2],
	[3000000.01, 2.5],
	[3500000.01, 3],
	[TOP, 3.5]
];

export const NO_TRANSFER_TAX = 'AK AZ ID IN KS LA MS MO MT NM ND OR TX UT WY'.split(' ');

const RULES = {
	AL: { buyer: flat(0.1) },
	AR: { seller: flat(0.165), buyer: flat(0.165) },
	CA: { seller: flat(0.11) },
	CO: { buyer: flat(0.01) },
	CT: {
		seller: [
			[800000, 1],
			[2500000, 1.5],
			[TOP, 2.5]
		]
	},
	DE: { seller: flat(2), buyer: flat(2) },
	DC: { whole: true, seller: DC_EACH, buyer: DC_EACH },
	FL: { seller: flat(0.7) },
	GA: { seller: flat(0.1) },
	HI: { whole: true, seller: HAWAII_INVESTOR },
	IL: { seller: flat(0.15) },
	IA: { seller: flat(0.16) },
	KY: { seller: flat(0.1) },
	ME: {
		seller: [
			[1000000, 0.22],
			[TOP, 0.6]
		],
		buyer: [
			[1000000, 0.22],
			[TOP, 0.6]
		]
	},
	MD: { seller: flat(0.25), buyer: flat(0.25) },
	MA: { seller: flat(0.456) },
	MI: { seller: flat(0.86) },
	MN: { seller: flat(0.33) },
	NE: { seller: flat(0.332) },
	NV: { seller: flat(0.51) },
	NH: { seller: flat(0.75), buyer: flat(0.75) },
	NC: { seller: flat(0.2) },
	OH: { seller: flat(0.4) },
	OK: { seller: flat(0.15) },
	PA: { seller: flat(1), buyer: flat(1) },
	RI: {
		seller: [
			[824000, 0.75],
			[TOP, 1.5]
		]
	},
	SC: { seller: flat(0.37) },
	SD: { seller: flat(0.1) },
	TN: { buyer: flat(0.37) },
	VT: { buyer: flat(1.47) },
	VA: { seller: flat(0.1), buyer: flat(0.25) },
	WA: {
		seller: [
			[551000, 1.1],
			[1551000, 1.28],
			[3051000, 2.75],
			[TOP, 3]
		]
	},
	WV: { seller: flat(0.33) },
	WI: { seller: flat(0.3) }
};

function bySlice(price, bands) {
	let below = 0;
	let tax = 0;
	for (const [upTo, rate] of bands) {
		if (price <= below) break;
		tax += ((Math.min(price, upTo) - below) * rate) / 100;
		below = upTo;
	}
	return tax;
}

const onWhole = (price, bands) => (price * bands.find(([upTo]) => price < upTo)[1]) / 100;

export function transferTax(state, price, side) {
	if (!(price > 0)) return 0;
	if (state === 'NJ') {
		if (side === 'buyer') return 0;
		return (
			bySlice(price, price > 350000 ? JERSEY_HIGHER : JERSEY_LOWER) +
			onWhole(price, JERSEY_OVER_A_MILLION)
		);
	}
	if (state === 'NY')
		return side === 'seller' ? price * 0.004 : price >= 1000000 ? price * 0.01 : 0;
	const rule = RULES[state];
	const bands = rule?.[side];
	if (!bands) return 0;
	return rule.whole ? onWhole(price, bands) : bySlice(price, bands);
}
