import { toWholeDollars } from './api.js';

const STORAGE_KEY = 'rt-guest-doors';
const MODE_KEY = 'rt-portfolio-mode';
const HISTORY_WEEKS = 52;
const WEEK_DAYS = 7;
const YEARLY_GROWTH = 0.085;
const WEEKLY_SWING = 0.014;
const DEMO_PREFIX = 'demo-';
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

function seedOf(text) {
	let seed = 2166136261;
	for (const char of text) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619);
	return seed >>> 0;
}

function randomFrom(seed) {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function swingsOf(random) {
	const walk = [0];
	for (let week = 1; week <= HISTORY_WEEKS; week++) {
		const shock = (random() + random() + random() - 1.5) * 2;
		const jolt = random() < 0.12 ? (random() - 0.5) * 3 : 0;
		walk.push(walk[week - 1] + (shock + jolt) * WEEKLY_SWING);
	}
	const end = walk[HISTORY_WEEKS];
	return walk.map((step, week) => step - (week / HISTORY_WEEKS) * end);
}

function historyOf(value, now, seed) {
	if (value <= 0) return [];
	const random = randomFrom(seedOf(seed));
	const growth = Math.log(1 + YEARLY_GROWTH * (0.6 + random() * 0.9));
	const swings = swingsOf(random);
	const day = 86_400_000;
	return swings.map((swing, week) => {
		const weeksBack = HISTORY_WEEKS - week;
		const date = new Date(now.getTime() - weeksBack * WEEK_DAYS * day);
		return {
			date: date.toISOString().slice(0, 10),
			value: Math.round(value * Math.exp(-growth * (weeksBack / HISTORY_WEEKS) + swing))
		};
	});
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
		history: historyOf(value, now, input.name ?? input.id)
	};
}

export function listGuest() {
	return { properties: readInputs().map((input) => viewOf(input)) };
}

export function getPortfolioMode(fallback = 'demo') {
	try {
		const stored = localStorage.getItem(MODE_KEY);
		return stored === 'mine' || stored === 'demo' ? stored : fallback;
	} catch {
		return fallback;
	}
}

export function setPortfolioMode(mode) {
	try {
		localStorage.setItem(MODE_KEY, mode);
	} catch {
		return;
	}
}

export const isDemoId = (id) => String(id).startsWith(DEMO_PREFIX);

export function listDemo() {
	const now = new Date();
	const properties = SAMPLE_DRAFTS.map((draft) =>
		viewOf({
			...toInput(draft),
			id: `${DEMO_PREFIX}${draft.name.toLowerCase().replace(/\s+/g, '-')}`,
			updated_at: now.toISOString()
		})
	);
	return { properties };
}

export function guestCount() {
	return readInputs().length;
}

export function addGuest(draft) {
	const input = { ...toInput(draft), id: newId(), updated_at: new Date().toISOString() };
	writeInputs([...readInputs(), input]);
	return input;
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

let moving = null;

async function moveAll(add) {
	const inputs = readInputs();
	const failures = [];
	for (const input of inputs) {
		try {
			await add(
				Object.fromEntries(Object.entries(input).map(([key, value]) => [key, String(value ?? '')]))
			);
			removeGuest(input.id);
		} catch (error) {
			failures.push(error);
		}
	}
	if (failures.length) throw failures[0];
	return inputs.length;
}

export function moveGuestToAccount(add) {
	if (!moving) moving = moveAll(add).finally(() => (moving = null));
	return moving;
}
