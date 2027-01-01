const loan = (servicer, rate, balance, payment) => ({
	kind: 'Mortgage',
	type: '30-yr fixed',
	servicer,
	rate,
	balance,
	payment,
	escrow: false
});

const costs = (given) => ({
	tax: 0,
	insurance: 0,
	management: 0,
	repairs: 5,
	vacancy: 5,
	hoa: 0,
	utilities: 0,
	other: 0,
	...given
});

const DETAILS = {
	'demo-mesa-ranch': {
		use: 'ltr',
		rent: 2400,
		put: { down: 62000, rehab: 18000, misc: 6000, credit: 4000 },
		leaseEnds: '06/2027',
		insuranceEnds: '03/2027',
		managedBy: 'me',
		manager: null,
		managerEnds: '',
		costs: costs({ tax: 1560, insurance: 1380, hoa: 35 }),
		loans: [loan('Example Bank', 3.25, 240000, 1450)],
		size: { sqft: 1540, beds: 3, baths: 2 }
	},
	'demo-indy-duplex': {
		use: 'ltr',
		rent: 2300,
		put: { down: 37000, rehab: 9000, misc: 5200, credit: 0 },
		leaseEnds: '04/2027',
		insuranceEnds: '08/2027',
		managedBy: 'company',
		manager: {
			company: 'Demo Property Co.',
			name: 'Jordan Sample',
			phone: '(602) 555-0142',
			email: 'jordan@demoproperty.example'
		},
		managerEnds: '05/2027',
		costs: costs({ tax: 1512, insurance: 1200, management: 8 }),
		loans: [loan('Example Bank', 5.5, 140000, 1050)],
		size: { sqft: 1980, beds: 4, baths: 2 }
	},
	'demo-austin-fourplex': {
		use: 'ltr',
		rent: 6200,
		put: { down: 180000, rehab: 24000, misc: 14000, credit: 6000 },
		leaseEnds: '09/2027',
		insuranceEnds: '02/2027',
		managedBy: 'me',
		manager: null,
		managerEnds: '',
		costs: costs({ tax: 8160, insurance: 2400 }),
		loans: [loan('Sample Servicing', 5.25, 540000, 3400)],
		size: { sqft: 3400, beds: 8, baths: 4 }
	}
};

const CASH_FLOW_LAST_MONTH = {
	'demo-mesa-ranch': 395,
	'demo-indy-duplex': 610,
	'demo-austin-fourplex': 1265
};

export function demoTrack(now = Date.now()) {
	const date = new Date(now - 31 * 86_400_000).toISOString().slice(0, 10);
	const houses = Object.fromEntries(
		Object.entries(CASH_FLOW_LAST_MONTH).map(([id, cashFlow]) => [id, { cashFlow }])
	);
	return [{ date, houses }];
}

export const demoDetails = (id) =>
	DETAILS[id] ? { version: 1, image: '', card: null, ...DETAILS[id] } : null;
