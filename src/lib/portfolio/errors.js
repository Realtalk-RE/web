const ACTIONS = {
	list: 'load your doors',
	property: 'load this property',
	save: 'save this property',
	delete: 'delete this property'
};
const CHANGES_ONE_PROPERTY = new Set(['save', 'delete']);
const VALIDATION_PREFIX = 'invalid property: ';
const FORM_NAMES = [
	['purchased_on', 'purchase date'],
	['monthly expenses', 'other costs'],
	['monthly rent', 'rent'],
	['monthly mortgage', 'mortgage'],
	['current value', 'value today'],
	['units', 'doors']
];

/** @param {string} detail */
function validationSentence(detail) {
	let text = detail.slice(VALIDATION_PREFIX.length);
	const renamed = FORM_NAMES.find(([serverName]) => text.startsWith(serverName));
	if (renamed) text = renamed[1] + text.slice(renamed[0].length);
	return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

/** @param {number} status */
function reasonFor(status) {
	if (status === 0) return 'Check your connection and try again.';
	if (status === 401) return 'Your session ended. Sign in again.';
	if (status === 413) return 'The entry is too large. Shorten the name or address.';
	if (status === 429) return 'Too many requests. Wait a minute, then try again.';
	if (status < 300) return 'The server’s reply couldn’t be read. Try again.';
	return `The server returned error ${status}. Try again.`;
}

/**
 * @param {keyof typeof ACTIONS} action
 * @param {number} status
 * @param {string} [detail]
 */
export function errorMessage(action, status, detail = '') {
	if (status === 404 && CHANGES_ONE_PROPERTY.has(action)) {
		return 'This property is no longer in your doors.';
	}
	if (status === 400 && detail.startsWith(VALIDATION_PREFIX)) return validationSentence(detail);
	return `Couldn’t ${ACTIONS[action]}. ${reasonFor(status)}`;
}
