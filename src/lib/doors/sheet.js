import {
	ADDED_UP,
	DATE_KEYS,
	LOAN_KEYS,
	MANAGER_KEYS,
	PERCENT_KEYS,
	PRIVATE,
	WORKED_OUT,
	baseKey,
	isSecondLoan
} from './columns.js';
import {
	NOT_APPLICABLE,
	PAID_OFF,
	SELF_MANAGED,
	TOTAL_ROW,
	cleanHeading,
	perYear,
	readLoanType,
	readMoney,
	readMonth,
	readYesNo,
	saysYear
} from './read.js';
import { debtOf } from './numbers.js';
import { assetShort, readAsset } from './assets.js';
import { splitPlace, stateCode, townOf } from './places.js';
import { LOAN_TYPES } from './record.js';

const PUT_KEYS = ['down', 'rehab', 'misc', 'credit'];
const TEXT_KEYS = ['address', 'city', 'state', 'zip', 'servicer', ...Object.keys(MANAGER_KEYS)];
const HIGHEST_RATE = 30;
const FRACTION_LIMIT = 0.25;
const BARE_NUMBER = /^[\d.,]+$/;

const isBill = (key) => key === 'tax' || key === 'insurance';
const isLoanKey = (key) => LOAN_KEYS.includes(baseKey(key));
const sumOf = (numbers) => numbers.reduce((total, n) => total + n, 0);

function styleOf(values) {
	const given = values.filter(Boolean);
	return {
		dollars: given.some((v) => /^\s*\$/.test(v)),
		percent: given.some((v) => /%/.test(v)),
		fraction:
			given.length > 0 && given.every((v) => !/%/.test(v) && parseFloat(v) < FRACTION_LIMIT),
		commas: given.some((v) => /\d,\d{3}/.test(v)),
		bare: given.length > 0 && given.every((v) => !/[$,%]/.test(v))
	};
}

export function keepSheet(session) {
	const kept = session.head.flatMap((name, i) => {
		if (session.columns[i] === PRIVATE) return [];
		const besidePrivate = !name && session.columns[i - 1] === PRIVATE;
		const used = !!name || session.rows.some((row) => row[i]);
		return used && !besidePrivate ? [i] : [];
	});
	const rows = session.rows.map((row) => kept.map((i) => row[i]));
	return {
		name: session.file,
		head: kept.map((i) => session.head[i]),
		keys: kept.map((i) => session.columns[i]),
		units: { ...session.units },
		rows,
		was: rows.map((row) => [...row]),
		styles: kept.map((_, c) => styleOf(rows.map((row) => row[c]))),
		hidPrivate: session.columns.includes(PRIVATE),
		owners: {}
	};
}

export function linkRows(sheet, found, houseId) {
	const owners = { ...sheet.owners };
	found.rows.forEach((row, i) => (owners[row] = { id: houseId, ...found.loanSlots[i] }));
	return { ...sheet, owners };
}

export function unlinkHouse(sheet, houseId) {
	const owners = Object.fromEntries(
		Object.entries(sheet.owners).filter(([, owner]) => owner.id !== houseId)
	);
	return { ...sheet, owners };
}

function numberText(style, n) {
	const rounded = Math.round(n * 100) / 100;
	const plain = !style.dollars && !style.commas && !style.bare;
	const text = style.bare ? String(rounded) : rounded.toLocaleString('en-US');
	return `${style.dollars || plain ? '$' : ''}${text}`;
}

const loanFor = (house, owner, key) => house.loans[isSecondLoan(key) ? owner.b : owner.a];

function readCell(sheet, c, raw, house) {
	const key = sheet.keys[c];
	const base = baseKey(key);
	if (DATE_KEYS.includes(key)) return readMonth(raw);
	if (TEXT_KEYS.includes(base)) return raw;
	if (key === 'use') return readAsset(raw) || null;
	if (key === 'escrow') return readYesNo(raw);
	if (base === 'loanType') return readLoanType(raw) || null;
	const n = readMoney(raw.replace('%', ''));
	if (n === null && !isBill(key)) return readMoney(raw);
	if (base === 'rate') {
		const typed = parseFloat(raw.replace(/[%\s]/g, ''));
		return !/%/.test(raw) && n > 0 && n < FRACTION_LIMIT ? typed * 100 : typed;
	}
	if (PERCENT_KEYS.includes(key)) {
		if (/%/.test(raw)) return n;
		if (/\$/.test(raw) || n > 50) return house.rent ? (n / house.rent) * 100 : null;
		return n > 0 && n < 1 ? n * 100 : n;
	}
	if (key === 'down' && /%$/.test(raw)) return (house.paid * parseFloat(raw)) / 100;
	if (isBill(key)) return perYear(raw, sheet.units[key]);
	const yearly = (key === 'rent' || key === 'hoa') && saysYear(cleanHeading(sheet.head[c]));
	return yearly ? n / 12 : n;
}

function currentValue(house, owner, key) {
	const base = baseKey(key);
	if (isLoanKey(key)) {
		const loan = loanFor(house, owner, key);
		if (!loan) return house.loans.length || !['balance', 'payment'].includes(base) ? null : 0;
		return loan[base === 'loanType' ? 'type' : base] ?? null;
	}
	if (key === 'value' || key === 'paid') return house[key] || null;
	if (key === 'rent' || key === 'use' || DATE_KEYS.includes(key)) return house[key];
	if (PUT_KEYS.includes(key)) return house.put[key];
	return house.costs[key] ?? null;
}

const same = (raw) => ({ text: raw, editable: true });

function showEquity(sheet, r, c, house) {
	const raw = sheet.rows[r][c];
	const was = sheet.was[r];
	const original = (key) => {
		const at = sheet.keys.indexOf(key);
		return at < 0 ? null : readMoney(was[at] || '');
	};
	const equity = readMoney(raw.replace(/^-|[()]/g, ''));
	const value = original('value');
	const balance = original('balance');
	const isEquity =
		/equity/.test(cleanHeading(sheet.head[c])) &&
		equity !== null &&
		value !== null &&
		sheet.keys.includes('balance') &&
		[0, original('balance2') || 0].some(
			(second) => Math.abs(Math.abs(value - (balance || 0) - second) - equity) < 2
		);
	if (!isEquity) return { text: raw, editable: false, stale: !!raw && rowChanged(sheet, r, house) };
	const debt = debtOf(house);
	if (debt === null) return { text: raw, editable: false };
	const now = house.value - debt;
	const wasNegative = /^-|^\(/.test(raw);
	const unchanged = Math.abs(Math.abs(now) - equity) < 1 && wasNegative === now < 0;
	return {
		text: unchanged ? raw : `${now < 0 ? '-' : ''}${numberText(sheet.styles[c], Math.abs(now))}`,
		editable: false
	};
}

function showAddress(raw, house) {
	const typed = splitPlace(raw);
	const whole = typed.state && typed.rest.length > 1;
	const town = whole ? `${typed.rest.at(-1)}, ${typed.state}` : '';
	const street = whole ? typed.rest.slice(0, -1).join(', ') : raw;
	if (street === house.address && (!whole || town === house.city)) return raw;
	if (!whole) return house.address;
	return `${house.address}, ${house.city}${town === house.city && typed.zip ? ` ${typed.zip}` : ''}`;
}

function showPlace(sheet, r, key, raw, house) {
	const { state } = splitPlace(house.city);
	const town = townOf(house.city) || house.city;
	if (key === 'state') return stateCode(raw) === state ? raw : state;
	if (key === 'zip') {
		const at = sheet.keys.indexOf('city');
		const before = at < 0 ? '' : townOf(sheet.was[r][at]);
		return raw === sheet.was[r][sheet.keys.indexOf('zip')] && before && before !== town ? '' : raw;
	}
	const typed = splitPlace(raw);
	const matches = typed.rest.join(', ') === town && (!typed.state || typed.state === state);
	if (matches) return raw;
	return typed.state ? house.city : town;
}

function showManager(sheet, key, raw, house) {
	const isName = key === 'company' || key === 'managerName';
	if (!house.managedBy) return raw;
	if (house.managedBy === 'me') {
		if (!isName) return '';
		if (SELF_MANAGED.test(raw) || NOT_APPLICABLE.test(raw)) return raw;
		return key === 'managerName' && sheet.keys.includes('company') ? '' : 'Self-managed';
	}
	const own = house.manager?.[MANAGER_KEYS[key]] ?? '';
	if (own || !isName) return own;
	const other = key === 'company' ? 'managerName' : 'company';
	return sheet.keys.includes(other) ? '' : (house.manager?.[MANAGER_KEYS[other]] ?? '');
}

function showPercent(sheet, c, raw, now, had, house) {
	const style = sheet.styles[c];
	const amount = readMoney(raw);
	const inDollars =
		/\$/.test(raw) || (raw && !/%/.test(raw) && amount > 50) || (!raw && style.dollars);
	if (inDollars && house.rent) {
		const dollars = Math.round((now * house.rent) / 100);
		const close = amount !== null && Math.abs(dollars - amount) <= Math.max(1, house.rent * 0.0006);
		return close ? raw : numberText(style, dollars);
	}
	if (had !== null && Math.abs(now - had) <= 0.051) return raw;
	return style.fraction ? String(now / 100) : `${now}${style.bare ? '' : '%'}`;
}

function showNumber(sheet, c, raw, now, had, house) {
	const key = sheet.keys[c];
	const style = sheet.styles[c];
	if (baseKey(key) === 'rate') {
		if (had !== null && Math.abs(now - had) <= 0.0051) return raw;
		if (style.fraction) return String(Math.round(now * 1000) / 1e5);
		return `${now}${style.percent || !style.bare ? '%' : ''}`;
	}
	if (PERCENT_KEYS.includes(key)) return showPercent(sheet, c, raw, now, had, house);
	if (had !== null && Math.abs(now - had) <= (isBill(key) ? 6.01 : 0.99)) return raw;
	if (key === 'down' && /%$/.test(raw) && house.paid)
		return `${Math.round((now / house.paid) * 1000) / 10}%`;
	const yearly = (key === 'rent' || key === 'hoa') && saysYear(cleanHeading(sheet.head[c]));
	const perCell = isBill(key) && sheet.units[key] === 'month' ? now / 12 : yearly ? now * 12 : now;
	return numberText(style, perCell);
}

const twinsOf = (sheet, key) =>
	ADDED_UP.includes(key) ? sheet.keys.flatMap((other, i) => (other === key ? [i] : [])) : [];

export function showCell(sheet, r, c, house) {
	const raw = sheet.rows[r][c];
	const key = sheet.keys[c];
	if (!house) return { text: raw, editable: false };
	if (!key) return same(raw);
	const owner = sheet.owners[r];
	const base = baseKey(key);
	if (key === WORKED_OUT) return showEquity(sheet, r, c, house);
	const twins = twinsOf(sheet, key);
	if (twins.length > 1) {
		const now = currentValue(house, owner, key) || 0;
		const total = sumOf(twins.map((i) => readCell(sheet, i, sheet.rows[r][i], house) || 0));
		if (Math.abs(total - now) < 1) return same(raw);
		const text = key === 'repairs' ? `${now}%` : numberText(sheet.styles[c], now);
		return { text: twins[0] === c ? `${text} total` : 'In total', editable: false };
	}
	if (key === 'address') return { text: showAddress(raw, house), editable: false, isHouse: true };
	if (['city', 'state', 'zip'].includes(key)) return same(showPlace(sheet, r, key, raw, house));
	if (key in MANAGER_KEYS) return same(showManager(sheet, key, raw, house));
	const noLoanSaid = NOT_APPLICABLE.test(raw) || PAID_OFF.test(raw);
	if (base === 'servicer' && !loanFor(house, owner, key) && noLoanSaid) return same(raw);
	const now = currentValue(house, owner, key);
	const had = raw ? readCell(sheet, c, raw, house) : null;
	if (now === null || now === undefined || now === '') return same(had === null ? raw : '');
	if (now === had) return same(raw);
	if (key === 'use') return same(assetShort(now));
	if (key === 'escrow') return same(now ? 'Yes' : 'No');
	if (typeof now === 'string') return same(now);
	if (!now && !had && (!raw || had === null)) return same(raw);
	return same(showNumber(sheet, c, raw, now, had, house));
}

const rowChanged = (sheet, r, house) =>
	sheet.keys.some(
		(key, c) => key && key !== WORKED_OUT && showCell(sheet, r, c, house).text !== sheet.was[r][c]
	);

export const isTotalRow = (sheet, r) =>
	!sheet.owners[r] && TOTAL_ROW.test(sheet.rows[r].find(Boolean) || '');

export function showTotal(sheet, r, c, houseFor) {
	const raw = sheet.rows[r][c];
	const printed = readMoney(raw);
	if (printed === null) return raw;
	const above = Array.from({ length: r }, (_, i) => i);
	const lastTotal = above.findLast((i) => isTotalRow(sheet, i));
	const isAverage = /^averages?\b/i.test(sheet.rows[r].find(Boolean) || '');
	const combine = (numbers) =>
		isAverage ? sumOf(numbers) / (numbers.length || 1) : sumOf(numbers);
	const starts = lastTotal === undefined ? [0] : [lastTotal + 1, 0];
	for (const start of starts) {
		const rows = above.filter((i) => i >= start && !isTotalRow(sheet, i));
		const numbers = (textAt) =>
			rows.map((i) => readMoney(textAt(i) || '')).filter((n) => n !== null);
		const before = numbers((i) => sheet.was[i][c]);
		if (!before.length || Math.abs(combine(before) - printed) > 1) continue;
		const now = combine(numbers((i) => showCell(sheet, i, c, houseFor(i)).text));
		return Math.abs(now - printed) <= 1 ? raw : numberText(sheet.styles[c], now);
	}
	return raw;
}

function complaint(key) {
	const base = baseKey(key);
	if (DATE_KEYS.includes(key)) return 'Use month and year, like 06/2027.';
	if (key === 'use') return 'Try LTR, MTR, STR, commercial, house hacking or other.';
	if (key === 'escrow') return 'Type Yes or No.';
	if (base === 'loanType') return 'Try 30-yr fixed, 15-yr fixed, HELOC or adjustable.';
	if (PERCENT_KEYS.includes(key) || base === 'rate') return 'Enter a percent, like 8%.';
	return 'Enter a number, like 1,500.';
}

const copyOf = (house) => ({
	...house,
	put: { ...house.put },
	costs: { ...house.costs },
	loans: house.loans.map((loan) => ({ ...loan })),
	manager: house.manager ? { ...house.manager } : null
});

const emptyManager = () => ({ company: '', name: '', phone: '', email: '' });

function clearCell(key, house, owner) {
	const base = baseKey(key);
	if (isLoanKey(key)) {
		const loan = loanFor(house, owner, key);
		if (loan) loan[base === 'loanType' ? 'type' : base] = base === 'servicer' ? '' : null;
		if (loan && base === 'loanType') loan.type = LOAN_TYPES[0];
	} else if (key in house.costs) house.costs[key] = isBill(key) ? null : 0;
	else if (PUT_KEYS.includes(key)) house.put[key] = null;
	else if (key in MANAGER_KEYS) {
		if (house.manager) house.manager[MANAGER_KEYS[key]] = '';
	} else house[key] = key === 'rent' ? null : '';
}

function ensureLoan(house, owner, key) {
	const slot = isSecondLoan(key) ? 'b' : 'a';
	if (!house.loans[owner[slot]]) {
		house.loans.push({
			kind: slot === 'b' ? 'HELOC' : 'Mortgage',
			type: slot === 'b' ? 'HELOC' : LOAN_TYPES[0],
			servicer: '',
			rate: null,
			balance: null,
			payment: null,
			escrow: null
		});
		owner[slot] = house.loans.length - 1;
	}
	const loan = house.loans[owner[slot]];
	loan.type ||= LOAN_TYPES[0];
	return loan;
}

function setManager(sheet, key, text, house) {
	const isName = key === 'company' || key === 'managerName';
	if (isName && SELF_MANAGED.test(text)) {
		house.managedBy = 'me';
		house.manager = null;
		house.managerEnds = '';
		house.costs.management = 0;
		return;
	}
	house.managedBy = 'company';
	house.manager ??= emptyManager();
	const holdsCompany =
		key === 'managerName' &&
		!sheet.keys.includes('company') &&
		!house.manager.name &&
		house.manager.company;
	house.manager[holdsCompany ? 'company' : MANAGER_KEYS[key]] = text;
}

function setPlace(key, text, house) {
	const place = splitPlace(house.city);
	if (key === 'state') {
		const state = stateCode(text);
		if (!state) return 'Use a state, like AZ.';
		house.city = `${place.rest.join(', ') || house.city}, ${state}`;
		return '';
	}
	const typed = splitPlace(text);
	const state = typed.state || place.state;
	house.city = typed.rest.join(', ') + (state ? `, ${state}` : '');
	return '';
}

function setNumber(key, value, house, owner) {
	const base = baseKey(key);
	if (key === 'use' || DATE_KEYS.includes(key)) house[key] = value;
	else if (isLoanKey(key))
		ensureLoan(house, owner, key)[base === 'loanType' ? 'type' : base] = value;
	else if (['value', 'paid', 'rent'].includes(key)) house[key] = Math.round(value);
	else if (key in house.costs)
		house.costs[key] = PERCENT_KEYS.includes(key) ? Math.round(value * 10) / 10 : Math.round(value);
	else house.put[key] = Math.round(value);
	if (key === 'management' && value > 0 && house.managedBy !== 'company') {
		house.managedBy = 'company';
		house.manager ??= emptyManager();
	}
}

function tidyNumber(sheet, c, text) {
	const key = sheet.keys[c];
	const n = readMoney(text.replace('%', ''));
	const plain = n !== null && BARE_NUMBER.test(text);
	if (!plain || DATE_KEYS.includes(key) || ['escrow', 'loanType'].includes(baseKey(key)))
		return text;
	const style = sheet.styles[c];
	if (baseKey(key) === 'rate' || PERCENT_KEYS.includes(key))
		return style.bare || style.fraction || n > 50 ? text : `${text}%`;
	return numberText(style, n);
}

function addUpTwins(sheet, r, key, house) {
	const twins = twinsOf(sheet, key);
	if (twins.length < 2) return;
	const total = sumOf(twins.map((i) => readCell(sheet, i, sheet.rows[r][i], house) || 0));
	if (key === 'misc') house.put.misc = Math.round(total);
	else house.costs[key] = key === 'repairs' ? Math.round(total * 10) / 10 : Math.round(total);
}

export function changeCell(sheet, r, c, typed, before) {
	const text = typed.trim();
	const key = sheet.keys[c];
	const house = copyOf(before);
	const owner = { ...sheet.owners[r] };
	const finish = (shown) => {
		const next = {
			...sheet,
			owners: { ...sheet.owners, [r]: owner },
			rows: sheet.rows.map((row, i) => (i === r ? row.map((v, j) => (j === c ? shown : v)) : row))
		};
		if (key) addUpTwins(next, r, key, house);
		return { sheet: next, house, error: '' };
	};
	const refuse = (error) => ({ sheet, house: before, error });
	if (!key || key === 'zip') return finish(text);
	if (!text || NOT_APPLICABLE.test(text)) {
		if (['value', 'paid', 'city', 'state'].includes(key)) return refuse('This one can’t be blank.');
		clearCell(key, house, owner);
		return finish(text);
	}
	if (key === 'city' || key === 'state') {
		const error = setPlace(key, text, house);
		return error ? refuse(error) : finish(text);
	}
	if (key in MANAGER_KEYS) {
		setManager(sheet, key, text, house);
		return finish(text);
	}
	if (baseKey(key) === 'servicer') {
		ensureLoan(house, owner, key).servicer = text;
		return finish(text);
	}
	const value = readCell(sheet, c, text, house);
	if (value === null) return refuse(complaint(key));
	const tooHigh =
		(PERCENT_KEYS.includes(key) && value > 100) ||
		(baseKey(key) === 'rate' && value > HIGHEST_RATE);
	if (tooHigh) return refuse('That percent looks too high.');
	if (['value', 'paid'].includes(key) && !(value > 0)) return refuse('This one can’t be zero.');
	setNumber(key, value, house, owner);
	return finish(tidyNumber(sheet, c, text));
}
