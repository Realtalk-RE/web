const FORUM_FOR = {
	'small-multifamily': 'multifamily',
	commercial: 'multifamily',
	'short-term': 'short-term',
	'mid-term': 'short-term',
	rehab: 'fixers',
	brrrr: 'fixers',
	flip: 'fixers'
};
const FORUM_NAMES = {
	'single-family': 'Single-family',
	multifamily: 'Multifamily',
	'short-term': 'Short-term',
	fixers: 'Fixers'
};

export const forumFor = (id) => FORUM_FOR[id] ?? 'single-family';
export const forumName = (id) => FORUM_NAMES[forumFor(id)];

const kept = (values) =>
	Object.fromEntries(
		Object.entries(values ?? {}).filter(([, v]) => v !== '' && v != null && typeof v !== 'object')
	);

export const calculationFor = (calculator, values) => ({
	calculator: calculator.id,
	...kept(values)
});

export function calculationHref(calculation) {
	const { calculator = 'cash-flow', ...values } = calculation ?? {};
	return `/analyze/${calculator}?${new URLSearchParams({ ...kept(values), from: 'result' })}`;
}

export const REVIEW_PROMPT = 'What would you change? Be honest.';

export const VERDICT_QUESTION = 'Would you buy it?';
export const VERDICT_OPTIONS = ['Buy', 'Pass', 'Counter'];
export const VERDICT_HOURS = 168;
export const COUNTER_PROMPT = 'What would you pay, and why?';

export const isVerdict = (poll) =>
	!!poll &&
	poll.options.length === VERDICT_OPTIONS.length &&
	poll.options.every((o, i) => o.label === VERDICT_OPTIONS[i]);

export const counterId = (poll) => poll?.options.find((o) => o.label === 'Counter')?.id ?? '';
