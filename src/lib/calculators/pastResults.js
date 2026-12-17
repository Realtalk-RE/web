import { formatValue } from '#lib/components/Calculator/calculators.js';

// Every time someone runs a calculator, its answer and the numbers behind it go into this
// browser's past results, newest first, so the Saved tab can list and reopen them. Kept in
// localStorage like saved properties; Jason will need to move both to the account.
const STORE = 'rt_analyze_results';
const KEEP = 50;

export function listResults() {
	try {
		const list = JSON.parse(localStorage.getItem(STORE) ?? '[]');
		return Array.isArray(list) ? list : [];
	} catch {
		return [];
	}
}

function write(list) {
	try {
		localStorage.setItem(STORE, JSON.stringify(list));
	} catch {
		return list;
	}
	return list;
}

const filled = (values) =>
	Object.fromEntries(
		Object.entries(values ?? {}).filter(([, v]) => v !== '' && v != null && typeof v !== 'object')
	);

/** Record a run. Running the same calculator with the same numbers again just moves it up. */
export function recordResult(calculator, values, title = '') {
	let summary;
	try {
		summary = calculator.run(values);
	} catch {
		return listResults();
	}
	if (!summary || typeof summary.value !== 'number' || !Number.isFinite(summary.value))
		return listResults();
	const kept = filled(values);
	const same = (r) => r.id === calculator.id && JSON.stringify(r.values) === JSON.stringify(kept);
	const entry = {
		id: calculator.id,
		name: calculator.name,
		title,
		label: summary.label,
		value: `${formatValue(summary.value, summary.format)}${summary.per ?? ''}`,
		up: summary.up ?? null,
		values: kept,
		at: new Date().toISOString()
	};
	return write([entry, ...listResults().filter((r) => !same(r))].slice(0, KEEP));
}

export const removeResult = (at) => write(listResults().filter((r) => r.at !== at));

export const clearResults = () => write([]);

export const DEAL_METHODS = [
	'cash-flow',
	'brrrr',
	'dscr',
	'house-hack',
	'flip',
	'short-term',
	'mid-term'
];

export function resultHref(r, { address = '', dealId = '' } = {}) {
	const isMethod = DEAL_METHODS.includes(r.id);
	const params = new URLSearchParams({ ...r.values, from: 'result' });
	if (isMethod) params.set('method', r.id);
	if (address) params.set('address', address);
	if (dealId) params.set('deal', dealId);
	return `/analyze/${isMethod ? 'cash-flow' : r.id}?${params}`;
}
