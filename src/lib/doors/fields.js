import { propertyTypes } from '#lib/properties/types.js';
import { monthlyCost, usd } from './numbers.js';
import { ASSET_OPTIONS } from './assets.js';
import { LOAN_TYPES, amountOf, monthNumber } from './record.js';
import {
	REPAIRS_PERCENT,
	VACANCY_PERCENT,
	suggestBalance,
	suggestInsurance,
	suggestPayment,
	suggestTax
} from './suggest.js';

const money = (label, more = {}) => ({ label, kind: 'money', ...more });
const share = (label, hint) => ({ label, kind: 'percent', hint, ofRent: true });
const month = (label, hint = '') => ({ label, kind: 'month', hint });
const words = (label, more = {}) => ({ label, kind: 'text', ...more });
const STATE_NOTE = 'Typical for this state';

export const FIELDS = {
	address: words('Address', { need: 'the address', full: true }),
	city: words('City and state', { need: 'the city and state', hint: 'Like Mesa, AZ', full: true }),
	paid: money('Purchase price', { need: 'what you paid', hint: 'What you paid for it' }),
	boughtOn: { ...month('Purchase date', 'Month and year'), past: true },
	value: money('Value today', {
		need: 'what it’s worth today',
		hint: 'Your best guess at what it would sell for now',
		full: true
	}),
	use: {
		label: 'Asset type',
		kind: 'options',
		options: ASSET_OPTIONS,
		hint: 'How you use it. Optimize bases its advice on this',
		full: true
	},
	type: {
		label: 'Property type',
		kind: 'options',
		options: propertyTypes.map(({ id, name }) => ({ value: id, label: name }))
	},
	units: { label: 'Doors', kind: 'count', least: 1 },
	sqft: { label: 'Square feet', kind: 'count' },
	beds: { label: 'Bedrooms', kind: 'count' },
	baths: { label: 'Bathrooms', kind: 'count', halves: true },
	down: money('Down payment', { hint: 'Paid all cash? Enter the full price' }),
	rehab: money('Rehab', { hint: 'Repairs and upgrades' }),
	misc: money('Misc', { tip: 'Closing costs, etc.' }),
	credit: money('Closing costs credited back', {
		hint: 'From the seller, lender or agent. We subtract it'
	}),
	rent: money('Rent', { per: '/mo', full: true }),
	tax: money('Property tax', { per: '/yr', note: STATE_NOTE }),
	insurance: money('Insurance', { per: '/yr', note: STATE_NOTE }),
	repairs: share('Repairs', 'For repairs and big replacements'),
	vacancy: share('Vacancy', 'For months it sits empty'),
	hoa: money('HOA', { per: '/mo' }),
	utilities: money('Utilities you pay', { per: '/mo' }),
	other: money('Other', { per: '/mo' }),
	leaseEnds: month('Lease renews'),
	insuranceEnds: month('Insurance renews'),
	company: words('Company'),
	management: share('Their fee', 'Percent of rent'),
	managerName: words('Contact name'),
	managerPhone: words('Phone', { inputmode: 'tel' }),
	managerEmail: words('Email', { inputmode: 'email' }),
	managerEnds: month('Agreement renews')
};

export const LOAN_FIELDS = {
	loanType: {
		label: 'Loan type',
		kind: 'options',
		options: LOAN_TYPES.map((type) => ({ value: type, label: type }))
	},
	rate: { label: 'Interest rate', kind: 'percent' },
	payment: money('Monthly payment', {
		per: '/mo',
		hint: 'The full amount you pay',
		note: 'Worked out from your price, down payment and rate'
	}),
	balance: money('Loan balance', {
		hint: 'What you still owe',
		note: 'Estimated, if you never refinanced'
	}),
	servicer: words('Loan servicer', { hint: 'Who you send the payment to', full: true })
};

export const loanKey = (field) => (field === 'loanType' ? 'type' : field);

export function suggestionFor(draft, key, { fresh = false, loan = null } = {}) {
	if (key === 'tax') return suggestTax(draft);
	if (key === 'insurance') return suggestInsurance(draft);
	if (fresh && key === 'repairs') return REPAIRS_PERCENT;
	if (fresh && key === 'vacancy') return VACANCY_PERCENT;
	if (loan && key === 'payment') return suggestPayment(draft, loan);
	if (loan && key === 'balance') return suggestBalance(draft, loan);
	return null;
}

const thisMonth = (today) => today.getFullYear() * 12 + today.getMonth();

export function fieldError(spec, typed, suggestion = null, today = new Date()) {
	const text = String(typed ?? '').trim();
	if (!text) return spec.need && !suggestion ? `Enter ${spec.need}.` : '';
	const amount = amountOf(text);
	if (spec.kind === 'money') {
		if (amount === null) return 'Enter a dollar amount, like 1,500.';
		return spec.need && !amount ? `Enter ${spec.need}.` : '';
	}
	if (spec.kind === 'percent')
		return amount === null || amount > 100 ? 'Enter a number from 0 to 100.' : '';
	if (spec.kind === 'count') {
		const step = spec.halves ? 0.5 : 1;
		if (amount === null || amount % step) return 'Enter a whole number.';
		return amount < (spec.least ?? 0) ? `Enter ${spec.least} or more.` : '';
	}
	if (spec.kind === 'month') {
		const at = /^(0[1-9]|1[0-2])\/(19|20)\d\d$/.test(text) ? monthNumber(text) : null;
		if (at === null) return 'Use month and year, like 06/2027.';
		return spec.past && at > thisMonth(today) ? 'This can’t be in the future.' : '';
	}
	return '';
}

export function hintFor(spec, typed, suggestion, rent) {
	const blank = typed === '';
	if (blank && suggestion && spec.note) return spec.note;
	const shown = blank ? suggestion : amountOf(typed);
	if (spec.ofRent && shown && rent) return `${usd(monthlyCost(shown, 'percent', rent))} a month`;
	return spec.hint ?? '';
}

export const shownNumber = (n) => (n === null || n === undefined ? '' : n.toLocaleString('en-US'));

export const monthTyped = (text) =>
	/^\d{3,}$/.test(text) ? `${text.slice(0, 2)}/${text.slice(2)}`.slice(0, 7) : text.slice(0, 7);

export function entriesOf(draft, keys, loans = [], options = {}) {
	return [
		...keys.map((key) => ({
			id: key,
			target: draft,
			key,
			spec: FIELDS[key],
			suggestion: suggestionFor(draft, key, options)
		})),
		...loans.flatMap(({ index, fields }) =>
			fields
				.filter((field) => LOAN_FIELDS[field])
				.map((field) => ({
					id: `loan${index}.${field}`,
					target: draft.loans[index],
					key: loanKey(field),
					spec: LOAN_FIELDS[field],
					suggestion: suggestionFor(draft, field, { loan: draft.loans[index] })
				}))
		)
	];
}

export const errorsIn = (entries) =>
	Object.fromEntries(
		entries
			.map(({ id, spec, target, key, suggestion }) => [
				id,
				fieldError(spec, target[key], suggestion)
			])
			.filter(([, message]) => message)
	);

export function keepSuggestions(entries) {
	for (const { target, key, suggestion } of entries)
		if (target[key] === '' && suggestion) target[key] = String(suggestion);
}
