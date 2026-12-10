const PORTFOLIO_PATH = '/portfolio';
const FROM_DOOR = 'door';
export const VALUE_FIELD = 'value';

/** @param {string} id */
export const doorPath = (id) => `/doors/${encodeURIComponent(id)}`;

/**
 * @param {string} id
 * @param {{ from?: string, field?: string }} [options]
 */
export function editPath(id, { from, field } = {}) {
	const params = new URLSearchParams({ edit: id });
	if (from) params.set('from', from);
	if (field) params.set('field', field);
	return `${PORTFOLIO_PATH}?${params}`;
}

/** @param {URLSearchParams} params */
export function returnPath(params) {
	const id = params.get('edit');
	return id && params.get('from') === FROM_DOOR ? doorPath(id) : '';
}

/**
 * @param {{ requested: string, handled: string, loaded: boolean, properties: { id: string }[] }} state
 * @returns {'wait' | 'open' | 'close' | 'missing'}
 */
export function editStep({ requested, handled, loaded, properties }) {
	if (!requested) return handled ? 'close' : 'wait';
	if (requested === handled || !loaded) return 'wait';
	return properties.some((p) => p.id === requested) ? 'open' : 'missing';
}
