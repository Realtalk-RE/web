export const L = (title, extra = {}) => ({ kind: 'learn', title, ...extra });

export const Q = (title, prompt, options, answer, explain, extra = {}) => ({
	kind: 'choice',
	title,
	prompt,
	options,
	answer,
	explain,
	...extra
});

export const O = (title, prompt, items, explain, extra = {}) => ({
	kind: 'order',
	title,
	prompt,
	items,
	explain,
	...extra
});

export const M = (title, prompt, pairs, explain) => ({
	kind: 'match',
	title,
	prompt,
	pairs,
	explain
});

export const G = (title, prompt, widget, test, solution, explain, hint) => ({
	kind: 'goal',
	title,
	prompt,
	widget,
	test,
	solution,
	explain,
	hint
});

export const W = (name, props = {}, start = {}) => ({ name, props, start });

export const S = (title, prompt, bins, items, explain) => ({
	kind: 'sort',
	title,
	prompt,
	bins,
	items,
	explain
});
