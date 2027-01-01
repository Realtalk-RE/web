import {
	ADDED_UP,
	COLUMN_NAMES,
	LOAN_KEYS,
	PRIVATE,
	WORKED_OUT,
	columnFor,
	isHouseColumn
} from './columns.js';
import {
	NOT_APPLICABLE,
	PAID_OFF,
	SELF_MANAGED,
	TOTAL_ROW,
	cleanHeading,
	perYear,
	readCells,
	readLoanType,
	readMoney,
	readMonth,
	readPercent,
	readRate,
	readYesNo,
	saysYear
} from './read.js';
import { LOAN_TYPES, amountOf, blankDraft, newLoan } from './record.js';
import { readAsset } from './assets.js';
import { placeKey, splitPlace, stateCode } from './places.js';

const HEADING_ROWS = 15;
const LARGEST_PAYMENT = 15000;
const LARGEST_MONTHLY_BILL = 400;
const MONTHLY_SHARE_OF_VALUE = { tax: 0.0025, insurance: 0.0015 };
const COMPANY_NAME =
	/\b(co|company|llc|inc|corp|mgmt|management|propert(y|ies)|rentals?|realty|group|homes)\b/i;

const NO_COLUMNS =
	'We couldn’t find column names we know in this file. Check that the top row has names like Address, Rent and Loan balance.';
const NO_HOUSES = 'We couldn’t find any properties under the column names in this file.';

const middle = (numbers) =>
	numbers.length ? [...numbers].sort((a, b) => a - b)[numbers.length >> 1] : null;

function columnsFrom(head, below) {
	const taken = new Set();
	const looksMonthly = (i) => {
		const typical = middle(below.map((row) => readMoney(row[i] || '')).filter(Boolean));
		return typical !== null && typical < LARGEST_PAYMENT;
	};
	return head.map((heading, i) => {
		let key = columnFor(heading);
		const bareLoan = key === 'balance' && /^(mortgage|loan)$/.test(cleanHeading(heading));
		if (bareLoan && looksMonthly(i) && !head.some((other) => columnFor(other) === 'payment'))
			key = 'payment';
		if (!isHouseColumn(key) || ADDED_UP.includes(key)) return key;
		if (taken.has(key)) return '';
		taken.add(key);
		return key;
	});
}

export function openFile(text, file, houses = []) {
	const cells = readCells(text);
	let at = -1;
	let most = 0;
	cells.slice(0, HEADING_ROWS).forEach((row, i) => {
		const found = new Set(row.map(columnFor).filter(isHouseColumn)).size;
		if (found > most) {
			most = found;
			at = i;
		}
	});
	if (at < 0 || most < 2) return { error: NO_COLUMNS };
	const head = cells[at];
	const columns = columnsFrom(head, cells.slice(at + 1));
	const rows = cells
		.slice(at + 1)
		.map((row) => head.map((_, i) => (columns[i] === PRIVATE ? '' : row[i] || '')));
	const session = sortOut({ file, head, rows, columns, picks: {}, touched: false }, houses);
	return session.list.length ? { session } : { error: NO_HOUSES };
}

function billUnits({ head, rows, columns, picks }) {
	const units = {};
	const vague = [];
	const valueAt = columns.includes('value') ? columns.indexOf('value') : columns.indexOf('paid');
	for (const key of ['tax', 'insurance']) {
		const at = columns.indexOf(key);
		if (at < 0) continue;
		const heading = cleanHeading(head[at]);
		if (/month|\bmo\b/.test(heading)) units[key] = 'month';
		else if (saysYear(heading)) units[key] = 'year';
		else {
			vague.push(key);
			const share = middle(
				rows
					.filter((row) => valueAt >= 0 && /\d/.test(row[at]))
					.map((row) => [readMoney(row[at]), readMoney(row[valueAt])])
					.filter(([bill, value]) => bill && value)
					.map(([bill, value]) => bill / value)
			);
			const bill = middle(rows.map((row) => readMoney(row[at])).filter(Boolean));
			const small =
				share === null
					? bill !== null && bill < LARGEST_MONTHLY_BILL
					: share < MONTHLY_SHARE_OF_VALUE[key];
			units[key] = picks[key] || (small ? 'month' : 'year');
		}
	}
	return { units, vague };
}

const notAHouse = (first, given, count) =>
	!count ||
	TOTAL_ROW.test(first) ||
	(given.address && count === 1 && !/\d/.test(given.address[0])) ||
	(!given.address && count < 2) ||
	(given.address && columnFor(given.address[0]) === 'address' && !/\d/.test(given.address[0]));

function joinRepeat(first, again) {
	for (const [key, value] of Object.entries(again.draft))
		if (first.draft[key] === '' && value !== '') first.draft[key] = value;
	const before = first.draft.loans.length;
	first.draft.loans.push(...again.draft.loans);
	first.said = { ...again.said, ...first.said };
	first.blankOnPurpose.push(...again.blankOnPurpose);
	const [slot] = again.loanSlots;
	first.loanSlots.push({ a: slot.a + before, b: slot.b + before });
	first.rows.push(...again.rows);
}

export function sortOut(session, houses = []) {
	const { units, vague } = billUnits(session);
	const next = { ...session, units, vague, passed: 0 };
	const list = [];
	const byAddress = {};
	session.rows.forEach((row, index) => {
		const given = {};
		let count = 0;
		session.columns.forEach((key, i) => {
			if (!isHouseColumn(key) || !row[i]) return;
			(given[key] ??= []).push(row[i]);
			count += 1;
		});
		if (notAHouse(row.find(Boolean) || '', given, count)) {
			next.passed += 1;
			return;
		}
		const found = readHouse(given, next, index);
		const key = found.draft.address ? placeKey(`${found.draft.address} ${found.draft.city}`) : '';
		if (key && byAddress[key]) joinRepeat(byAddress[key], found);
		else {
			list.push(found);
			if (key) byAddress[key] = found;
		}
	});
	for (const found of list) {
		found.duplicate = houses.some((house) => sameHouse(house, found.draft));
		findGaps(found);
	}
	next.list = list;
	return next;
}

export function sameHouse(house, draft) {
	if (!draft.address) return false;
	const street = (text) => placeKey(text.split(',')[0]);
	if (street(house.address) !== street(draft.address)) return false;
	const mine = placeKey(splitPlace(house.city).rest.join(' '));
	const theirs = placeKey(splitPlace(draft.city).rest.join(' '));
	return !mine || !theirs || mine === theirs;
}

const asText = (n) => (n === null ? '' : String(n));

function readPlace(given, draft) {
	const first = (key) => given[key]?.[0] ?? '';
	const typed = first('address');
	const whole = splitPlace(typed);
	if (whole.state && whole.rest.length > 1) {
		draft.city = `${whole.rest.at(-1)}, ${whole.state}`;
		draft.address = whole.rest.slice(0, -1).join(', ');
	} else draft.address = typed;
	if (!first('city')) return;
	const place = splitPlace(first('city'));
	const state = stateCode(first('state')) || place.state;
	draft.city = place.rest.join(', ') + (state ? `, ${state}` : '');
}

function readManager(given, draft) {
	const first = (key) => given[key]?.[0] ?? '';
	const useful = (value) => (SELF_MANAGED.test(value) || NOT_APPLICABLE.test(value) ? '' : value);
	draft.managerName = useful(first('managerName'));
	draft.company = useful(first('company'));
	if (!draft.company && COMPANY_NAME.test(draft.managerName)) {
		draft.company = draft.managerName;
		draft.managerName = '';
	}
	for (const key of ['managerPhone', 'managerEmail']) draft[key] = useful(first(key));
	const named = draft.company || draft.managerName;
	const saysSelf = [first('company'), first('managerName')].some((v) => v && !useful(v));
	if (!named && (saysSelf || draft.management === '0')) draft.managedBy = 'me';
	else if (named || Number(draft.management) > 0 || draft.managerEnds) draft.managedBy = 'company';
}

function readHouse(given, session, index) {
	const draft = blankDraft();
	const said = {};
	const blankOnPurpose = [];
	const loans = [newLoan(), newLoan('HELOC')];
	const first = (key) => given[key]?.[0] ?? '';
	const headingFor = (key) => cleanHeading(session.head[session.columns.indexOf(key)] ?? '');
	const pull = (key, read, target = draft, field = key) => {
		const typed = first(key);
		if (!typed) return;
		if (NOT_APPLICABLE.test(typed)) {
			blankOnPurpose.push(key);
			return;
		}
		const value = read(typed);
		if (value === null) said[key] = typed;
		else target[field] = asText(value);
	};
	const addUp = (key, read, tidy = (n) => n) => {
		if (!given[key]) return;
		const typed = given[key].filter((value) => !NOT_APPLICABLE.test(value));
		const values = typed.map(read);
		if (values.includes(null)) said[key] = typed.join(', ');
		else if (values.length) draft[key] = asText(tidy(values.reduce((a, b) => a + b, 0)));
		else blankOnPurpose.push(key);
	};

	readPlace(given, draft);
	pull('use', (text) => readAsset(text) || null);
	for (const key of ['value', 'paid', 'rent', 'credit', 'rehab', 'hoa']) pull(key, readMoney);
	for (const key of ['boughtOn', 'leaseEnds', 'insuranceEnds', 'managerEnds']) pull(key, readMonth);
	for (const key of ['misc', 'utilities', 'other']) addUp(key, readMoney);
	for (const key of ['rent', 'hoa'])
		if (draft[key] && saysYear(headingFor(key)))
			draft[key] = asText(Math.round(Number(draft[key]) / 12));
	for (const key of ['tax', 'insurance']) pull(key, (text) => perYear(text, session.units[key]));
	pull('down', (text) => {
		if (!/%$/.test(text)) return readMoney(text);
		const share = parseFloat(text);
		return draft.paid && share >= 0 && share <= 100
			? Math.round((Number(draft.paid) * share) / 100)
			: null;
	});
	const readShare = (text) => readPercent(text, Number(draft.rent));
	pull('management', readShare);
	pull('vacancy', readShare);
	addUp('repairs', readShare, (n) => Math.round(n * 10) / 10);

	let paidOff = false;
	loans.forEach((loan, i) => {
		for (const [field, read] of [
			['balance', readMoney],
			['payment', readMoney],
			['rate', readRate],
			['servicer', (text) => text]
		]) {
			const key = i ? `${field}2` : field;
			if (PAID_OFF.test(first(key))) paidOff ||= !i;
			else pull(key, read, loan, field);
		}
	});
	const [main, second] = loans;
	if (first('loanType')) {
		main.type = readLoanType(first('loanType'));
		if (!main.type) said.loanType = first('loanType');
	}
	const escrow = readYesNo(first('escrow'));
	const paymentHeading = headingFor('payment');
	if (escrow !== null) main.escrow = escrow ? 'yes' : 'no';
	else if (/piti|includ/.test(paymentHeading)) main.escrow = 'yes';
	else if (/p ?& ?i\b|principal/.test(paymentHeading)) main.escrow = 'no';
	second.escrow = 'no';
	const isReal = (loan) =>
		Number(loan.balance) > 0 ||
		Number(loan.payment) > 0 ||
		Number(loan.rate) > 0 ||
		!!loan.servicer;
	draft.loans = loans.filter(isReal);
	const saysNone = ['balance', 'payment'].some(
		(key) => main[key] === '0' || blankOnPurpose.includes(key)
	);
	if (draft.loans.length) draft.hasLoan = 'yes';
	else if (paidOff || saysNone) draft.hasLoan = 'no';
	const slotOf = (loan, whenMissing) => {
		const at = draft.loans.indexOf(loan);
		return at < 0 ? whenMissing : at;
	};
	const loanSlots = [
		draft.loans.length ? { a: slotOf(main, 9), b: slotOf(second, 9) } : { a: 0, b: 1 }
	];
	readManager(given, draft);
	return { draft, said, blankOnPurpose, loanSlots, rows: [index], done: false };
}

const ALWAYS = ['rent', 'tax', 'insurance', 'hasLoan', 'managedBy'];
const UNLESS_SKIPPED = [
	'boughtOn',
	'down',
	'rehab',
	'misc',
	'repairs',
	'vacancy',
	'leaseEnds',
	'insuranceEnds'
];

function findGaps(found) {
	const { draft, said, blankOnPurpose } = found;
	const skipped = (key) => blankOnPurpose.includes(key);
	const ask = [];
	for (const key of ['address', 'city', 'value', 'paid'])
		if (!draft[key] || ((key === 'value' || key === 'paid') && !Number(draft[key]))) ask.push(key);
	if (draft.city && !splitPlace(draft.city).state) {
		ask.push('city');
		said.city = draft.city;
	}
	for (const key of UNLESS_SKIPPED) if (draft[key] === '' && !skipped(key)) ask.push(key);
	for (const key of ALWAYS) if (draft[key] === '') ask.push(key);
	const managed = draft.managedBy === 'company';
	if (managed)
		for (const key of ['company', 'management', 'managerEnds'])
			if (draft[key] === '' && !skipped(key)) ask.push(key);
	found.loanAsk = draft.loans.map((loan) =>
		LOAN_KEYS.filter((key) => loan[key === 'loanType' ? 'type' : key] === '')
	);
	for (const loan of draft.loans) loan.type ||= LOAN_TYPES[0];
	found.ask = ask;
	found.extra = [
		'use',
		'credit',
		...(managed ? ['managerName', 'managerPhone', 'managerEmail'] : [])
	].filter((key) => draft[key] === '' && !skipped(key));
}

const SHORT_NAMES = {
	hasLoan: 'loan details',
	managedBy: 'who manages it',
	servicer: 'loan servicer',
	loanType: 'loan type',
	escrow: 'what the loan payment covers',
	management: 'manager’s fee',
	company: 'management company',
	managerEnds: 'PM renewal',
	misc: 'misc'
};
const ASK_FIRST = [
	'address',
	'city',
	'value',
	'paid',
	'rent',
	'hasLoan',
	'payment',
	'balance',
	'rate',
	'escrow',
	'tax',
	'insurance'
];
const askOrder = (key) => (ASK_FIRST.includes(key) ? ASK_FIRST.indexOf(key) : ASK_FIRST.length);

export const missingFrom = (found) =>
	[...found.ask, ...found.loanAsk.flat()]
		.sort((a, b) => askOrder(a) - askOrder(b))
		.map((key) => SHORT_NAMES[key] ?? COLUMN_NAMES[key].toLowerCase());

export const isReady = (found) => found.done || !missingFrom(found).length;

export const hasBasics = ({ draft }) =>
	!!draft.address.trim() &&
	!!draft.city.trim() &&
	amountOf(draft.value) > 0 &&
	amountOf(draft.paid) > 0;

export function moveColumn(session, at, key, houses) {
	const columns = [...session.columns];
	if (key && !ADDED_UP.includes(key)) {
		const other = columns.indexOf(key);
		if (other >= 0) columns[other] = '';
	}
	columns[at] = key;
	const next = sortOut({ ...session, columns }, houses);
	return next.list.length ? next : session;
}

export const pickUnit = (session, key, unit, houses) =>
	sortOut({ ...session, picks: { ...session.picks, [key]: unit } }, houses);

export function columnUse(key) {
	if (key === PRIVATE) return 'Skipped, private';
	if (key === WORKED_OUT) return 'We work this out';
	return COLUMN_NAMES[key] ?? 'Not used';
}
