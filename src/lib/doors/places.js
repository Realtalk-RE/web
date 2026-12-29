const STATES = {
	AL: 'Alabama',
	AK: 'Alaska',
	AZ: 'Arizona',
	AR: 'Arkansas',
	CA: 'California',
	CO: 'Colorado',
	CT: 'Connecticut',
	DE: 'Delaware',
	DC: 'District of Columbia',
	FL: 'Florida',
	GA: 'Georgia',
	HI: 'Hawaii',
	ID: 'Idaho',
	IL: 'Illinois',
	IN: 'Indiana',
	IA: 'Iowa',
	KS: 'Kansas',
	KY: 'Kentucky',
	LA: 'Louisiana',
	ME: 'Maine',
	MD: 'Maryland',
	MA: 'Massachusetts',
	MI: 'Michigan',
	MN: 'Minnesota',
	MS: 'Mississippi',
	MO: 'Missouri',
	MT: 'Montana',
	NE: 'Nebraska',
	NV: 'Nevada',
	NH: 'New Hampshire',
	NJ: 'New Jersey',
	NM: 'New Mexico',
	NY: 'New York',
	NC: 'North Carolina',
	ND: 'North Dakota',
	OH: 'Ohio',
	OK: 'Oklahoma',
	OR: 'Oregon',
	PA: 'Pennsylvania',
	RI: 'Rhode Island',
	SC: 'South Carolina',
	SD: 'South Dakota',
	TN: 'Tennessee',
	TX: 'Texas',
	UT: 'Utah',
	VT: 'Vermont',
	VA: 'Virginia',
	WA: 'Washington',
	WV: 'West Virginia',
	WI: 'Wisconsin',
	WY: 'Wyoming'
};

const LONGEST_FIRST = Object.entries(STATES).sort((a, b) => b[1].length - a[1].length);

export function stateCode(text) {
	const wanted = String(text ?? '')
		.trim()
		.toLowerCase()
		.replace(/\./g, '');
	return (
		LONGEST_FIRST.find(
			([code, name]) => code.toLowerCase() === wanted || name.toLowerCase() === wanted
		)?.[0] ?? ''
	);
}

export function splitPlace(text) {
	const typed = String(text ?? '').trim();
	const withZip = typed.match(/^(.*?),?\s*(\d{5})(?:-\d{4})?$/);
	const hasZip = withZip && /[a-z]/i.test(withZip[1]);
	const zip = hasZip ? withZip[2] : '';
	const parts = (hasZip ? withZip[1] : typed)
		.split(',')
		.map((part) => part.trim())
		.filter(Boolean);
	const last = parts.at(-1) ?? '';
	if (parts.length > 1 && stateCode(last))
		return { rest: parts.slice(0, -1), state: stateCode(last), zip };
	const ending = last.match(/^(.+?)\s+([A-Z]{2})$/);
	if (ending && stateCode(ending[2]))
		return { rest: [...parts.slice(0, -1), ending[1]], state: stateCode(ending[2]), zip };
	const named = LONGEST_FIRST.find(([, name]) =>
		last.toLowerCase().endsWith(` ${name.toLowerCase()}`)
	);
	if (named) {
		const town = last.slice(0, -named[1].length - 1).trim();
		return { rest: [...parts.slice(0, -1), town], state: named[0], zip };
	}
	return { rest: parts, state: '', zip };
}

export const stateOf = (city) => splitPlace(city).state;
export const townOf = (city) => splitPlace(city).rest.join(', ');
export const placeKey = (text) =>
	String(text ?? '')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, ' ')
		.trim();
