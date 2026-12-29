const PROFIT_OR_LOSS = new Set([
	'cash-flow',
	'flip',
	'mid-term',
	'short-term',
	'rental-strategy',
	'better-than-cash-flow',
	'small-multifamily',
	'commercial',
	'section-8-cash-flow'
]);
const RATES = new Set(['cap-rate', 'dscr']);

export const showsResultBar = (id) => PROFIT_OR_LOSS.has(id) || RATES.has(id);
