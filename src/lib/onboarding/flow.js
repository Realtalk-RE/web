import { validateDraft } from '../portfolio/validate.js';

const STORAGE_KEY = 'rt-onboarding';
const OTHER_MARKET = 'OTHER';

export const DOOR_OPTIONS = [
	{ id: 'none', label: 'None yet, I’m looking' },
	{ id: 'one', label: '1 door' },
	{ id: 'few', label: '2 to 20 doors' },
	{ id: 'many', label: 'More than 20 doors' }
];

export const PAIN_OPTIONS = [
	{ id: 'profit', label: 'Knowing which property makes money' },
	{
		id: 'rent',
		label: 'Setting the right rent',
		link: { href: '/prices', label: 'See what members pay' }
	},
	{ id: 'repairs', label: 'Repairs and contractors' },
	{ id: 'screening', label: 'Screening tenants' },
	{ id: 'books', label: 'Books and taxes' },
	{
		id: 'managers',
		label: 'Property managers',
		link: { href: '/managers', label: 'Read manager reviews' }
	}
];

const FIRST_TIME_STEPS = ['doors', 'goal', 'market', 'beds'];
const LANDLORD_STEPS = ['doors', 'markets', 'pains', 'property', 'numbers', 'result'];

const STEP_FIELDS = {
	property: ['name', 'address', 'city', 'units'],
	numbers: ['monthly_rent', 'monthly_mortgage', 'monthly_expenses', 'purchase_price']
};

export const isLandlord = (doors) => doors !== 'none';

export const stepsFor = (doors) => (isLandlord(doors) ? LANDLORD_STEPS : FIRST_TIME_STEPS);

export const emptyProperty = () => ({
	name: '',
	address: '',
	city: '',
	market: OTHER_MARKET,
	type: 'single-family',
	units: '1',
	monthly_rent: '',
	monthly_mortgage: '',
	monthly_expenses: '',
	purchase_price: ''
});

const dollars = (value) => Math.round(Number(String(value).replace(/[^0-9.]/g, '')) || 0);

function fallbackName(property) {
	const kind = property.type === 'single-family' ? 'home' : property.type.replace('-', ' ');
	return `${property.city.trim()} ${kind}`.trim();
}

export function toPortfolioDraft(property) {
	return {
		current_value: '',
		loan_balance: '',
		purchased_on: '',
		...property,
		name: property.name.trim() || property.address.trim() || fallbackName(property),
		market: property.market === OTHER_MARKET ? '' : property.market
	};
}

export function stepErrors(step, property) {
	const all = validateDraft(toPortfolioDraft(property));
	if (step === 'numbers' && !String(property.monthly_rent).trim()) {
		all.monthly_rent = 'Rent is required.';
	}
	return Object.fromEntries(
		Object.entries(all).filter(([field]) => STEP_FIELDS[step]?.includes(field))
	);
}

export function cashFlowReceipt(property) {
	const rent = dollars(property.monthly_rent);
	const mortgage = dollars(property.monthly_mortgage);
	const costs = dollars(property.monthly_expenses);
	const flow = rent - mortgage - costs;
	const entered = (key) => String(property[key]).trim() !== '';
	const line = (label, amount, kind) => ({ label, amount, kind, needs: [], estimated: false });
	const out = [
		entered('monthly_mortgage') && line('Mortgage', mortgage, 'out'),
		entered('monthly_expenses') && line('Other costs', costs, 'out')
	].filter(Boolean);
	return {
		summary: {
			label: 'Cash flow',
			value: flow,
			format: 'money',
			up: flow > 0,
			note: 'From your numbers'
		},
		receipt: {
			groups: [
				{ label: 'Money in', lines: [line('Rent', rent, 'in')] },
				...(out.length ? [{ label: 'Money out', lines: out }] : [])
			],
			totalNote: entered('monthly_expenses')
				? 'per month, after what you entered'
				: 'per month, before other costs',
			yearly: flow * 12,
			ratios: []
		}
	};
}

export const linksFor = (pains) =>
	PAIN_OPTIONS.filter((option) => option.link && pains.includes(option.id)).map(
		(option) => option.link
	);

function readPending(storage) {
	try {
		return JSON.parse(storage.getItem(STORAGE_KEY) ?? 'null')?.property ?? null;
	} catch {
		return null;
	}
}

export function rememberForSave(storage, property) {
	storage.setItem(STORAGE_KEY, JSON.stringify({ property }));
}

export const pendingProperty = (storage) => readPending(storage);

export const forgetPending = (storage) => storage.removeItem(STORAGE_KEY);

function typeFromListing({ propertyType, units }) {
	if (propertyType === 'Multi-Family') return units === 2 ? 'duplex' : 'multifamily';
	if (propertyType === 'Land') return 'land';
	return 'single-family';
}

export const fromLookup = (property, found) => ({
	...property,
	name: found.title ?? '',
	address: found.address ?? '',
	city: found.city ?? '',
	market: found.market || OTHER_MARKET,
	type: typeFromListing(found),
	units: String(found.units || 1)
});

export const afterSignInPath = (storage) => (readPending(storage) ? '/start' : '/me/profile');

export async function savePendingProperty(storage, add) {
	const property = readPending(storage);
	if (!property) return false;
	storage.removeItem(STORAGE_KEY);
	try {
		await add(toPortfolioDraft(property));
	} catch (error) {
		rememberForSave(storage, property);
		throw error;
	}
	return true;
}
