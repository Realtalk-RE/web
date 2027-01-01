import { costsOf, isBlank, loanPayments } from './numbers.js';
import { splitPlace, townOf } from './places.js';
import { assetOf } from './assets.js';

export const LOAN_TYPES = ['30-yr fixed', '15-yr fixed', 'Adjustable', 'Seller loan', 'HELOC'];

const POSITIONS = ['First', 'Second', 'Third', 'Fourth'];

export const positionOf = (index) =>
	POSITIONS[index] ? `${POSITIONS[index]} position` : `Loan ${index + 1}`;

function loanKind(type, index) {
	if (type === 'HELOC') return 'HELOC';
	if (!index) return 'Mortgage';
	return index === 1 ? 'Second mortgage' : `Loan ${index + 1}`;
}

export const newLoan = (type = '') => ({
	kind: '',
	type,
	servicer: '',
	rate: '',
	balance: '',
	payment: '',
	escrow: ''
});

export const blankDraft = () => ({
	address: '',
	city: '',
	use: '',
	type: 'single-family',
	units: '1',
	value: '',
	paid: '',
	boughtOn: '',
	down: '',
	rehab: '',
	misc: '',
	credit: '',
	rent: '',
	tax: '',
	insurance: '',
	repairs: '',
	vacancy: '',
	hoa: '',
	utilities: '',
	other: '',
	management: '',
	hasLoan: '',
	loans: [],
	managedBy: '',
	company: '',
	managerName: '',
	managerPhone: '',
	managerEmail: '',
	leaseEnds: '',
	insuranceEnds: '',
	managerEnds: '',
	sqft: '',
	beds: '',
	baths: '',
	image: '',
	card: null
});

export function amountOf(text) {
	const typed = String(text ?? '').replace(/[$,%\s]/g, '');
	const n = Number(typed);
	return typed !== '' && Number.isFinite(n) && n >= 0 ? n : null;
}

function loanFrom(loan, index) {
	return {
		kind: loanKind(loan.type, index),
		type: loan.type || LOAN_TYPES[0],
		servicer: loan.servicer.trim(),
		rate: amountOf(loan.rate),
		balance: amountOf(loan.balance),
		payment: amountOf(loan.payment),
		escrow: loan.escrow === 'yes' ? true : loan.escrow === 'no' ? false : null
	};
}

const unknownLoan = () => ({
	kind: 'Mortgage',
	type: '',
	servicer: '',
	rate: null,
	balance: null,
	payment: null,
	escrow: null
});

function cityFrom(typed) {
	const { rest, state, zip } = splitPlace(typed);
	return zip ? [...rest, state].filter(Boolean).join(', ') : typed.trim();
}

export function houseFrom(draft, base = {}) {
	const n = (key) => amountOf(draft[key]);
	const managed = draft.managedBy === 'company';
	return {
		...base,
		address: draft.address.trim(),
		city: cityFrom(draft.city),
		use: draft.use || '',
		type: draft.type || 'single-family',
		units: Math.max(1, Math.round(n('units') || 1)),
		value: n('value') || 0,
		paid: n('paid') || 0,
		rent: n('rent'),
		boughtOn: draft.boughtOn || '',
		put: { down: n('down'), rehab: n('rehab'), misc: n('misc'), credit: n('credit') },
		leaseEnds: draft.leaseEnds || '',
		insuranceEnds: draft.insuranceEnds || '',
		managedBy: draft.managedBy,
		manager: managed
			? {
					company: draft.company.trim(),
					name: draft.managerName.trim(),
					phone: draft.managerPhone.trim(),
					email: draft.managerEmail.trim()
				}
			: null,
		managerEnds: managed ? draft.managerEnds || '' : '',
		costs: {
			tax: n('tax'),
			insurance: n('insurance'),
			management: managed ? n('management') || 0 : 0,
			repairs: n('repairs') || 0,
			vacancy: n('vacancy') || 0,
			hoa: n('hoa') || 0,
			utilities: n('utilities') || 0,
			other: n('other') || 0
		},
		loans:
			draft.hasLoan === 'no'
				? []
				: draft.hasLoan === '' || !draft.loans.length
					? [unknownLoan()]
					: draft.loans.map(loanFrom),
		size: { sqft: n('sqft'), beds: n('beds'), baths: n('baths') },
		image: draft.image || '',
		card: draft.card ?? base.card ?? null
	};
}

const text = (value) => (isBlank(value) ? '' : String(value));
const textUnlessZero = (value) => (value ? String(value) : '');

export function draftFrom(house) {
	const { costs, put, manager } = house;
	const unknown = house.loans.length === 1 && !house.loans[0].type;
	return {
		...blankDraft(),
		address: house.address,
		city: house.city,
		use: assetOf(house),
		type: house.type,
		units: String(house.units || 1),
		value: textUnlessZero(house.value),
		paid: textUnlessZero(house.paid),
		boughtOn: house.boughtOn,
		down: text(put.down),
		rehab: text(put.rehab),
		misc: text(put.misc),
		credit: text(put.credit),
		rent: text(house.rent),
		tax: text(costs.tax),
		insurance: text(costs.insurance),
		repairs: textUnlessZero(costs.repairs),
		vacancy: textUnlessZero(costs.vacancy),
		hoa: textUnlessZero(costs.hoa),
		utilities: textUnlessZero(costs.utilities),
		other: textUnlessZero(costs.other),
		management: textUnlessZero(costs.management),
		hasLoan: house.loans.length ? (unknown ? '' : 'yes') : 'no',
		loans: unknown
			? []
			: house.loans.map((loan) => ({
					kind: loan.kind,
					type: loan.type,
					servicer: loan.servicer,
					rate: text(loan.rate),
					balance: text(loan.balance),
					payment: text(loan.payment),
					escrow: loan.escrow === null ? '' : loan.escrow ? 'yes' : 'no'
				})),
		managedBy: house.managedBy,
		company: manager?.company ?? '',
		managerName: manager?.name ?? '',
		managerPhone: manager?.phone ?? '',
		managerEmail: manager?.email ?? '',
		leaseEnds: house.leaseEnds,
		insuranceEnds: house.insuranceEnds,
		managerEnds: house.managerEnds,
		sqft: text(house.size?.sqft),
		beds: text(house.size?.beds),
		baths: text(house.size?.baths),
		image: house.image,
		card: house.card
	};
}

export const monthYear = (iso) => {
	const match = String(iso ?? '').match(/^(\d{4})-(\d{2})/);
	return match ? `${match[2]}/${match[1]}` : '';
};

export const isoMonth = (month) => {
	const match = String(month ?? '').match(/^(\d{2})\/(\d{4})$/);
	return match ? `${match[2]}-${match[1]}-01` : '';
};

export const monthNumber = (month) => {
	const match = String(month ?? '').match(/^(\d{2})\/(\d{4})$/);
	return match ? Number(match[2]) * 12 + Number(match[1]) - 1 : null;
};

export function basicsFrom(house, markets = []) {
	const costs = costsOf(house);
	const loans = Math.round(loanPayments(house));
	const town = townOf(house.city).toLowerCase();
	const market = markets.find((m) => m.name.toLowerCase() === town)?.code;
	const sameMonth = monthYear(house.purchasedOn) === house.boughtOn;
	return {
		name: (house.name && house.name !== house.savedAddress ? house.name : house.address).slice(
			0,
			80
		),
		address: house.address.slice(0, 200),
		city: house.city.slice(0, 80),
		market: market ?? house.market ?? '',
		type: house.type,
		units: String(house.units),
		purchase_price: String(Math.round(house.paid)),
		current_value: String(Math.round(house.value)),
		loan_balance: String(Math.round(house.loans.reduce((sum, l) => sum + (l.balance || 0), 0))),
		monthly_rent: String(Math.round(house.rent || 0)),
		monthly_mortgage: String(loans),
		monthly_expenses: String(Math.max(0, costs.total - loans)),
		purchased_on: sameMonth ? house.purchasedOn : isoMonth(house.boughtOn)
	};
}

const DETAIL_KEYS = [
	'use',
	'unitRent',
	'rent',
	'put',
	'leaseEnds',
	'insuranceEnds',
	'managedBy',
	'manager',
	'managerEnds',
	'costs',
	'loans',
	'size',
	'image',
	'card'
];

export const detailsFrom = (house) => ({
	version: 1,
	...Object.fromEntries(DETAIL_KEYS.map((key) => [key, house[key]]))
});

function fromBasics(property) {
	const balance = property.loan_balance || 0;
	const payment = property.monthly_mortgage || 0;
	const expenses = property.monthly_expenses || 0;
	return {
		rent: property.monthly_rent || null,
		costs: {
			tax: expenses ? 0 : null,
			insurance: expenses ? 0 : null,
			management: 0,
			repairs: 0,
			vacancy: 0,
			hoa: 0,
			utilities: 0,
			other: expenses
		},
		loans:
			balance || payment
				? [
						{
							...unknownLoan(),
							type: LOAN_TYPES[0],
							balance: balance || null,
							payment: payment || null
						}
					]
				: []
	};
}

const SAME_WITHIN = 2;

function agrees(property, details) {
	const costs = costsOf({ rent: details.rent, costs: details.costs, loans: details.loans });
	const balance = details.loans.reduce((sum, l) => sum + (l.balance || 0), 0);
	const saved = (property.monthly_mortgage || 0) + (property.monthly_expenses || 0);
	return (
		Math.abs((details.rent || 0) - (property.monthly_rent || 0)) <= SAME_WITHIN &&
		Math.abs(balance - (property.loan_balance || 0)) <= SAME_WITHIN &&
		Math.abs(costs.total - saved) <= SAME_WITHIN
	);
}

export function houseFromProperty(property, details = property.details ?? null) {
	const usable = details?.version === 1 ? details : null;
	const kept = usable
		? Object.fromEntries(DETAIL_KEYS.map((key) => [key, usable[key] ?? null]))
		: {};
	const numbers =
		usable && agrees(property, usable)
			? { rent: usable.rent, costs: usable.costs, loans: usable.loans }
			: fromBasics(property);
	return {
		id: property.id,
		name: property.name,
		savedAddress: property.address,
		market: property.market,
		purchasedOn: property.purchased_on ?? '',
		address: property.address || property.name,
		city: property.city ?? '',
		use: kept.use ?? '',
		unitRent: kept.unitRent ?? null,
		type: property.type || 'single-family',
		units: property.units || 1,
		value: property.current_value || property.value || 0,
		paid: property.purchase_price || 0,
		boughtOn: monthYear(property.purchased_on),
		put: kept.put ?? { down: null, rehab: null, misc: null, credit: null },
		leaseEnds: kept.leaseEnds ?? '',
		insuranceEnds: kept.insuranceEnds ?? '',
		managedBy: kept.managedBy ?? '',
		manager: kept.manager ?? null,
		managerEnds: kept.managerEnds ?? '',
		size: kept.size ?? { sqft: null, beds: null, baths: null },
		image: kept.image ?? '',
		card: kept.card ?? null,
		...numbers
	};
}
