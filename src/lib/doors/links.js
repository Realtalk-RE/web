import { DOORS_HREF } from '#lib/portfolio/edit.js';

const PATH = '/portfolio';

export const STEPS = ['house', 'cash', 'costs', 'loan', 'dates'];

const link = (params) => `${DOORS_HREF}&${new URLSearchParams(params)}`;

export const LIST = DOORS_HREF;
export const ADD = link({ add: 'choose' });
export const ADD_NEW = link({ add: 'new' });
export const IMPORT = link({ import: 'file' });
export const IMPORT_FILL = link({ import: 'fill' });
export const OPTIMIZE = `${PATH}/optimize`;

export const addFromDeal = (dealId) => link({ add: 'deal', deal: dealId });
export const editLink = (id, step = 'house') => link({ edit: id, step });
export const expensesLink = (id) => link({ expenses: id });
export const consultLink = (id = '') =>
	`${PATH}/consult${id ? `?house=${encodeURIComponent(id)}` : ''}`;

export const reviewLink = (id) => `${OPTIMIZE}?house=${encodeURIComponent(id)}`;
export const CONSULT = '/portfolio/consult';
