// "Review my deal": a result posted to the forums so other investors can pick it apart.
// The post carries the calculator and the numbers it ran with, so the receipt in the post is the
// same one the poster saw, and "Run it yourself" opens it with those numbers.

// The forum each calculator's deals go to (ids from CategoryTabs' forumCategories).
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

/** The forum post's `calculation` embed: which calculator, and every number typed. */
export const calculationFor = (calculator, values) => ({
	calculator: calculator.id,
	...kept(values)
});

/** Opens the calculator from a post's calculation, already run with the same numbers. */
export function calculationHref(calculation) {
	const { calculator = 'cash-flow', ...values } = calculation ?? {};
	return `/analyze/${calculator}?${new URLSearchParams({ ...kept(values), from: 'result' })}`;
}

export const REVIEW_PROMPT = 'What would you change? Be honest.';
