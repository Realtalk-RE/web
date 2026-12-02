import { toWholeDollars } from './api.js';

const STORAGE_KEY = 'rt-guest-doors';
const HISTORY_MONTHS = 12;
const MONTHLY_GROWTH = 0.004;
const NUMBER_FIELDS = [
	'units',
	'purchase_price',
	'current_value',
	'loan_balance',
	'monthly_rent',
	'monthly_mortgage',
	'monthly_expenses'
];

export const SAMPLE_DRAFTS = [
	{
		name: 'Mesa ranch',
		address: '',
		city: 'Mesa',
		market: 'PHX',
		type: 'single-family',
		units: '1',
		purchase_price: '310000',
		current_value: '395000',
		loan_balance: '240000',
		monthly_rent: '2400',
		monthly_mortgage: '1450',
		monthly_expenses: '520',
		purchased_on: '2021-06-01'
	},
	{
		name: 'Indy duplex',
		address: '',
		city: 'Indianapolis',
		market: 'IND',
		type: 'duplex',
		units: '2',
		purchase_price: '185000',
		current_value: '240000',
		loan_balance: '140000',
		monthly_rent: '2300',
		monthly_mortgage: '1050',
		monthly_expenses: '640',
		purchased_on: '2022-03-15'
	},
	{
		name: 'Austin fourplex',
		address: '',
		city: 'Austin',
		market: 'AUS',
		type: 'multifamily',
		units: '4',
		purchase_price: '720000',
		current_value: '810000',
		loan_balance: '540000',
		monthly_rent: '6200',
		monthly_mortgage: '3400',
		monthly_expenses: '1500',
		purchased_on: '2023-01-10'
	}
];

function readInputs() {
	try {
		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
		return Array.isArray(stored) ? stored : [];
	} catch {
		return [];
	}
}

const writeInputs = (inputs) => localStorage.setItem(STORAGE_KEY, JSON.stringify(inputs));

const newId = () => `guest-${crypto.randomUUID()}`;

function toInput(draft) {
	const input = { ...draft };
	for (const field of NUMBER_FIELDS) input[field] = toWholeDollars(draft[field]);
	if (input.units < 1) input.units = 1;
	return input;
}

function monthsAgo(count, now) {
	const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - count, 1));
	return date.toISOString().slice(0, 10);
}

function historyOf(value, now) {
	if (value <= 0) return [];
	const months = Array.from({ length: HISTORY_MONTHS }, (_, i) => HISTORY_MONTHS - i);
	const past = months.map((count) => ({
		date: monthsAgo(count, now),
		value: Math.round(value / (1 + MONTHLY_GROWTH) ** count)
	}));
	return [...past, { date: now.toISOString().slice(0, 10), value }];
}

function viewOf(input, now = new Date()) {
	const value = input.current_value > 0 ? input.current_value : input.purchase_price;
	return {
		...input,
		monthly_cash_flow: input.monthly_rent - input.monthly_mortgage - input.monthly_expenses,
		value,
		equity: value - input.loan_balance,
		updated_at: input.updated_at ?? now.toISOString(),
		value_as_of: now.toISOString().slice(0, 10),
		value_source: 'simulated',
		history: historyOf(value, now)
	};
}

export function listGuest() {
	return { properties: readInputs().map((input) => viewOf(input)) };
}

export function guestCount() {
	return readInputs().length;
}

export function addGuest(draft) {
	const input = { ...toInput(draft), id: newId(), updated_at: new Date().toISOString() };
	writeInputs([...readInputs(), input]);
}

export function editGuest(id, draft) {
	writeInputs(
		readInputs().map((input) =>
			input.id === id ? { ...toInput(draft), id, updated_at: new Date().toISOString() } : input
		)
	);
}

export function removeGuest(id) {
	writeInputs(readInputs().filter((input) => input.id !== id));
}

export function addSampleGuest() {
	for (const draft of SAMPLE_DRAFTS) addGuest(draft);
}

let moving = null;

async function moveAll(add) {
	const inputs = readInputs();
	let moved = 0;
	try {
		for (const input of inputs) {
			await add(
				Object.fromEntries(Object.entries(input).map(([key, value]) => [key, String(value ?? '')]))
			);
			moved += 1;
		}
	} finally {
		writeInputs(inputs.slice(moved));
	}
	return moved;
}

export function moveGuestToAccount(add) {
	if (!moving) moving = moveAll(add).finally(() => (moving = null));
	return moving;
}
