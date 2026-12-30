export const CASH_FLOW_METHODS = new Set([
	'brrrr',
	'dscr',
	'house-hack',
	'flip',
	'small-multifamily',
	'short-term',
	'mid-term',
	'section-8-cash-flow',
	'better-than-cash-flow'
]);
const OWN_PAGES = new Set(['cash-flow', 'rehab']);

export const foldsIntoCashFlow = (id) => !OWN_PAGES.has(id);

export function cashFlowHref(id, search = '') {
	const params = new URLSearchParams(search);
	if (CASH_FLOW_METHODS.has(id)) params.set('method', id);
	const query = params.toString();
	return query ? `/analyze/cash-flow?${query}` : '/analyze/cash-flow';
}

export const isOffered = (id) => OWN_PAGES.has(id) || CASH_FLOW_METHODS.has(id);
