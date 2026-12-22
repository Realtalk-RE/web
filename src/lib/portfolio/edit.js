const PROFILE_PATH = '/me/profile';
export const DOORS_HREF = `${PROFILE_PATH}?tab=doors`;
const FROM_DOOR = 'door';
export const VALUE_FIELD = 'value';

export const doorPath = (id) => `/doors/${encodeURIComponent(id)}`;

export function editPath(id, { from, field } = {}) {
	const params = new URLSearchParams({ tab: 'doors', edit: id });
	if (from) params.set('from', from);
	if (field) params.set('field', field);
	return `${PROFILE_PATH}?${params}`;
}

export function returnPath(params) {
	const id = params.get('edit');
	return id && params.get('from') === FROM_DOOR ? doorPath(id) : '';
}

export function editStep({ requested, handled, loaded, properties }) {
	if (!requested) return handled ? 'close' : 'wait';
	if (requested === handled || !loaded) return 'wait';
	return properties.some((p) => p.id === requested) ? 'open' : 'missing';
}
