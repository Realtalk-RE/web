import { DOORS_HREF } from '#lib/portfolio/edit.js';

export const STEPS = ['house', 'cash', 'costs', 'loan', 'dates'];

const link = (params) => `${DOORS_HREF}?${new URLSearchParams(params)}`;

export const LIST = DOORS_HREF;
export const ADD = link({ add: 'choose' });
export const ADD_NEW = link({ add: 'new' });
export const IMPORT = link({ import: 'file' });
export const IMPORT_FILL = link({ import: 'fill' });
export const OPTIMIZE = `${DOORS_HREF}/optimize`;
export const OPTIMIZE_LIST = `${OPTIMIZE}?view=all`;

export const addFromDeal = (dealId) => link({ add: 'deal', deal: dealId });
export const editLink = (id, step = 'house', field = '') =>
	link({ edit: id, step, ...(field && { field }) });
export const MORE_LOANS = 'more-loans';
export const addLoanLink = (id) => editLink(id, 'loan', MORE_LOANS);
export const expensesLink = (id) => link({ expenses: id });
export const consultLink = (id = '') =>
	`${DOORS_HREF}/consult${id ? `?house=${encodeURIComponent(id)}` : ''}`;

export const reviewLink = (id) => `${OPTIMIZE}?house=${encodeURIComponent(id)}`;
export const CONSULT = '/portfolio/consult';
