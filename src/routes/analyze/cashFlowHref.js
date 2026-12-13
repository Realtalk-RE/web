export const FOLDED_INTO_CASH_FLOW = new Set(['cap-rate', 'brrrr', 'dscr', 'house-hack', 'flip']);
export const CASH_FLOW_METHODS = new Set(['brrrr', 'dscr', 'house-hack', 'flip']);

export function cashFlowHref(id, search = '') {
	const params = new URLSearchParams(search);
	if (CASH_FLOW_METHODS.has(id)) params.set('method', id);
	const query = params.toString();
	return query ? `/analyze/cash-flow?${query}` : '/analyze/cash-flow';
}
