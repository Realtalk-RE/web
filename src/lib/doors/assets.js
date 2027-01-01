export const ASSETS = [
	{ id: 'ltr', short: 'LTR', name: 'Long-term rental' },
	{ id: 'mtr', short: 'MTR', name: 'Medium-term rental' },
	{ id: 'str', short: 'STR', name: 'Short-term rental' },
	{ id: 'commercial', short: 'Commercial', name: 'Commercial' },
	{ id: 'househack', short: 'House hack', name: 'House hacking' },
	{ id: 'other', short: 'Other', name: 'Other' }
];

const FROM_TYPE = { 'short-term': 'str', commercial: 'commercial' };
const FROM_CALCULATOR = {
	'short-term': 'str',
	'mid-term': 'mtr',
	commercial: 'commercial',
	'house-hack': 'househack'
};
const WORDS = [
	['househack', /house ?hack|owner ?occ|live ?in|primary/],
	['str', /\bstr\b|short|airbnb|vrbo|nightly|vacation/],
	['mtr', /\bmtr\b|mid|medium|furnished/],
	['ltr', /\bltr\b|long|yearly|annual|section 8/],
	['commercial', /commerc|retail|office|industrial|warehouse/],
	['other', /^other/]
];

const find = (id) => ASSETS.find((asset) => asset.id === id);

export const assetOf = (house) => house.use || FROM_TYPE[house.type] || '';
export const assetShort = (id) => find(id)?.short ?? '';
export const assetName = (id) => find(id)?.name ?? '';
export const assetFromCalculator = (id) => FROM_CALCULATOR[id] ?? '';

export function readAsset(text) {
	const typed = text.toLowerCase().replace(/[-_]/g, ' ');
	return WORDS.find(([, pattern]) => pattern.test(typed))?.[0] ?? '';
}

export const ASSET_OPTIONS = [
	{ value: '', label: 'Choose one' },
	...ASSETS.map(({ id, short, name }) => ({
		value: id,
		label: /^[A-Z]+$/.test(short) ? `${short}, ${name.toLowerCase()}` : name
	}))
];
