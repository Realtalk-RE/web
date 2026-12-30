import { findCalculator } from '#lib/calculators/index.js';
import { dealFacts } from './dealFacts.js';
import { BOARD } from './deals.js';
import { recordFields } from './records.js';
import { stepGroups } from './steps.js';

const money = (n) => `$${Math.round(Math.abs(Number(n))).toLocaleString('en-US')}`;

const STRATEGIES = {
	'cash-flow': 'Rental',
	brrrr: 'BRRRR',
	flip: 'Flip',
	'house-hack': 'House hack',
	'short-term': 'Short-term rental',
	'mid-term': 'Mid-term rental',
	dscr: 'DSCR rental'
};

const DATED_STEPS = {
	inspection: 'Inspection',
	loan: 'Clear to close',
	walkthrough: 'Closing',
	tenant: 'Lease starts'
};

const placeOf = (address) => {
	const parts = String(address ?? '')
		.split(',')
		.map((part) => part.trim());
	return parts.length > 2 ? parts[1] : '';
};

export const streetOf = (deal) =>
	(deal.address && deal.title === deal.address && deal.address.split(',')[0].trim()) || deal.title;

export function subOf(deal) {
	const strategy = deal.calc && (STRATEGIES[deal.calc.id] ?? findCalculator(deal.calc.id)?.name);
	return [placeOf(deal.address), strategy].filter(Boolean).join(' · ') || deal.sub;
}

function monthly(amount) {
	return amount < 0
		? { label: 'You’d lose a month', value: money(amount) }
		: { label: 'You’d keep a month', value: money(amount), up: true };
}

function total(amount) {
	return amount < 0
		? { label: 'You’d lose in total', value: money(amount) }
		: { label: 'You’d make in total', value: money(amount), up: true };
}

export function payoffOf(deal) {
	const values = deal.calc?.values;
	const calculator = values && findCalculator(deal.calc.id);
	try {
		if (calculator?.id === 'flip') {
			const { value } = calculator.run(values);
			if (Number.isFinite(value)) return total(value);
		}
		if (calculator?.id === 'brrrr' && Number(values.rent)) {
			const { cashFlow } = calculator.figures(values);
			if (Number.isFinite(cashFlow)) return monthly(cashFlow);
		}
		if (calculator && !['flip', 'brrrr'].includes(calculator.id)) {
			const { label, value, per } = calculator.run(values);
			if (label === 'Cash flow' && per === '/mo' && Number.isFinite(value)) return monthly(value);
		}
	} catch {
		return { label: deal.valueLabel, value: deal.value };
	}
	if (deal.value) return { label: deal.valueLabel, value: deal.value };
	return { label: 'You’d keep a month', value: 'Not run yet', empty: true };
}

const PERIODS = { 'a month': ' a month', 'in total': '' };

export function payoffLine(deal) {
	const { label, value, up = false, empty } = payoffOf(deal);
	if (empty || !value) return { text: '', up };
	const [, verb, period] = label.match(/^(You’d \w+) (a month|in total)$/) ?? [];
	return { text: verb ? `${verb} ${value}${PERIODS[period]}` : `${label}: ${value}`, up };
}

const startOfDay = (date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

const shortDay = (date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

const dayText = (date, now) => {
	const days = Math.round((startOfDay(date) - startOfDay(now)) / 86400000);
	if (days === 0) return 'today';
	if (days === 1) return 'tomorrow';
	return shortDay(date);
};

export function nextDateOf(deal, reminders = [], now = new Date()) {
	const recorded = Object.entries(DATED_STEPS)
		.map(([step, title]) => ({ title, day: deal.records?.[step]?.date }))
		.filter(({ day }) => /^\d{4}-\d{2}-\d{2}$/.test(day ?? ''))
		.map(({ title, day }) => ({ title, at: new Date(`${day}T00:00`) }));
	const [next] = [...recorded, ...reminders.map(({ title, at }) => ({ title, at: new Date(at) }))]
		.filter(({ at }) => at >= startOfDay(now))
		.sort((a, b) => a.at - b.at);
	return next
		? { label: 'Next date', value: `${next.title} ${dayText(next.at, now)}` }
		: { label: 'Next date', value: 'None yet', empty: true };
}

export function factsOf(deal, reminders, now) {
	const price = Number(deal.numbers.price);
	return [
		price
			? { label: 'Asking price', value: money(price) }
			: { label: 'Asking price', value: 'Not set', empty: true },
		payoffOf(deal),
		nextDateOf(deal, reminders, now)
	];
}

const amount = (label, value, { per = '', empty = 'Not set' } = {}) =>
	Number(value) ? { label, value: `${money(value)}${per}` } : { label, value: empty, empty: true };

const percent = (label, value) =>
	Number(value) ? { label, value: `${value}%` } : { label, value: 'Not set', empty: true };

const priceOf = (deal) => amount('Asking price', deal.numbers.price);
const rentOf = (deal) => amount('Rent in your numbers', deal.numbers.rent, { per: '/mo' });
const rehabOf = (deal) =>
	amount('Rehab budget', deal.calc?.values?.rehab, { empty: 'Not priced yet' });

const digits = (value) => Number(String(value ?? '').replace(/[^0-9.]/g, '')) || 0;

function appraisalGapOf(deal) {
	const value = digits(deal.records?.appraisal?.amount);
	const price = digits(deal.numbers.price);
	if (!value || !price) return [];
	const gap = value - price;
	const words = gap ? `${money(gap)} ${gap > 0 ? 'over' : 'under'} price` : 'Same as the price';
	return [{ label: 'Difference', value: words }];
}

const postedOf = ({ forumPost }) => {
	const posted = new Date(forumPost?.at ?? '');
	if (!forumPost) return { label: 'Posted', value: 'Not yet', empty: true };
	return { label: 'Posted', value: Number.isNaN(posted.getTime()) ? 'Yes' : shortDay(posted) };
};

function resultsOf(deal) {
	const calculator = deal.calc && findCalculator(deal.calc.id);
	const found = calculator && dealFacts(calculator, deal.calc.values);
	return [
		calculator
			? { label: 'Strategy', value: STRATEGIES[calculator.id] ?? calculator.name }
			: { label: 'Strategy', value: 'Not picked yet', empty: true },
		payoffOf(deal),
		...(found?.capital > 0 ? [amount('Cash you need', found.capital)] : []),
		...(Number.isFinite(found?.roi)
			? [{ label: found.roiLabel, value: `${found.roi.toFixed(1)}%` }]
			: [])
	];
}

const STEP_FACTS = {
	numbers: (deal) => [
		priceOf(deal),
		percent('Down payment', deal.numbers.down),
		percent('Interest rate', deal.numbers.rate),
		amount('Expected rent', deal.numbers.rent, { per: '/mo' }),
		...resultsOf(deal)
	],
	repairs: (deal) => [
		rehabOf(deal),
		amount('Value after repairs', deal.calc?.values?.arv),
		priceOf(deal)
	],
	'second-opinion': (deal) => [postedOf(deal), priceOf(deal), rehabOf(deal), payoffOf(deal)],
	'forum-test': (deal) =>
		stepGroups(deal, [{ id: 'analyze' }])[0]
			.rows.filter((row) => !row.custom && row.id !== 'forum-test')
			.map((row) => ({
				label: row.title,
				value: row.done ? 'Done' : 'Not done yet',
				empty: !row.done
			})),
	preapproval: (deal) => [priceOf(deal), percent('Down payment', deal.numbers.down)],
	offer: (deal) => [priceOf(deal), payoffOf(deal)],
	inspection: (deal) => [rehabOf(deal)],
	appraisal: (deal) => [priceOf(deal), ...appraisalGapOf(deal)],
	loan: (deal) => [
		percent('Down payment', deal.numbers.down),
		percent('Interest rate', deal.numbers.rate)
	],
	'rehab-done': (deal) => [rehabOf(deal)],
	advertised: (deal) => [rentOf(deal)],
	tenant: (deal) => [rentOf(deal)],
	vault: (deal) => [priceOf(deal), rentOf(deal), payoffOf(deal)]
};

export const stepFactsOf = (deal, stepId) => [
	...recordFields(stepId, deal.records?.[stepId]),
	...(STEP_FACTS[stepId]?.(deal) ?? [])
];

export function trackOf(deal, stageId) {
	const [{ rows }] = stepGroups(deal, [{ id: stageId }]);
	const next = rows.findIndex((row) => !row.done);
	const here = deal.stage === stageId;
	const steps = rows.map((row, i) => {
		if (row.done) {
			const at = row.doneAt || deal.checkedAt?.[row.id] || deal.records?.[row.id]?.at;
			return { ...row, state: 'done', status: at ? `Done ${shortDay(new Date(at))}` : 'Done' };
		}
		return i === next && here
			? { ...row, state: 'now', status: 'You’re here' }
			: { ...row, state: 'later', status: 'Not started' };
	});
	const label = BOARD.find((stage) => stage.id === stageId)?.label ?? '';
	return {
		steps,
		next: steps[next] ?? null,
		done: rows.filter((row) => row.done).length,
		summary: !rows.length
			? ''
			: next < 0
				? `All ${rows.length} steps done in ${label}`
				: `Step ${next + 1} of ${rows.length} in ${label}`
	};
}
