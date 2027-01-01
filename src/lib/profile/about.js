export const NOT_A_PRO = 'none';

export const PROFESSIONS = [
	{ id: 'agent', icon: 'home', label: 'Agent', title: 'Real estate agent' },
	{ id: 'lender', icon: 'bank', label: 'Loan officer', title: 'Loan officer' },
	{ id: 'insurance', icon: 'shield', label: 'Insurance', title: 'Insurance professional' },
	{ id: 'manager', icon: 'key', label: 'Property management', title: 'Property manager' }
];

export const PROFESSION_CHOICES = [
	{ id: NOT_A_PRO, label: 'No, I don’t' },
	...PROFESSIONS.map(({ id, label }) => ({ id, label }))
];

export const ASSET_CLASSES = [
	{ id: 'single-family', label: 'Single-family homes', words: /\b(single[- ]family|houses?)\b/i },
	{
		id: 'small-multifamily',
		label: '2 to 4 units',
		words: /\b(duplex\w*|triplex\w*|fourplex\w*|multifamily)\b/i
	},
	{ id: 'apartments', label: 'Apartments, 5+ units', words: /\b(apartments?|multifamily)\b/i },
	{
		id: 'short-term',
		label: 'Short-term rentals',
		words: /\b(short[- ]term|airbnb|vrbo|vacation rentals?|str)\b/i
	},
	{
		id: 'commercial',
		label: 'Commercial',
		words: /\b(commercial|office|retail|industrial|warehouses?|self[- ]storage)\b/i
	},
	{ id: 'mobile-homes', label: 'Mobile homes', words: /\b(mobile homes?|manufactured)\b/i },
	{ id: 'land', label: 'Land', words: /\b(land|lots?|acres?)\b/i }
];

export const INTERESTS = [
	{ id: 'finding-deals', label: 'Finding deals', words: /\b(deals?|off[- ]market|wholesal\w*)\b/i },
	{
		id: 'financing',
		label: 'Loans and financing',
		words: /\b(loans?|mortgages?|rates?|lend\w*|refinanc\w*|credit|dscr)\b/i
	},
	{ id: 'house-hack', label: 'House hacking', words: /\bhouse[- ]hack\w*/i },
	{ id: 'brrrr', label: 'BRRRR', words: /\b(brrrr|refi\w*)\b/i },
	{ id: 'flip', label: 'Fix and flip', words: /\b(flip\w*)\b/i },
	{ id: 'mid-term', label: 'Mid-term rentals', words: /\b(mid[- ]term|travel nurses?)\b/i },
	{ id: 'section-8', label: 'Section 8', words: /\b(section 8|vouchers?)\b/i },
	{
		id: 'rehab',
		label: 'Rehab and construction',
		words: /\b(rehab\w*|renovat\w*|contractors?|repairs?|construction)\b/i
	},
	{
		id: 'landlording',
		label: 'Managing rentals',
		words: /\b(tenants?|landlords?|evict\w*|property manag\w*|leases?)\b/i
	},
	{ id: 'taxes', label: 'Taxes', words: /\b(tax\w*|depreciation|1031)\b/i },
	{
		id: 'markets',
		label: 'Market news',
		words: /\b(home prices|housing market|inventory|home sales|inflation|fed)\b/i
	}
];

const PRO_WORDS = {
	agent: /\b(agents?|realtors?|listings?|commissions?|buyers?|sellers?)\b/i,
	lender: /\b(loans?|mortgages?|rates?|lend\w*|refinanc\w*|credit|fha|fannie|freddie)\b/i,
	insurance: /\b(insur\w*|premiums?|flood|hurricanes?|wildfires?)\b/i,
	manager: /\b(tenants?|landlords?|evict\w*|property manag\w*|leases?|rents?)\b/i
};

export const ABOUT_TEXT_LIMIT = 600;
const MOST_PROPERTIES = 100000;
const KEY = 'rt-about';

export const emptyAbout = () => ({
	text: '',
	owned: null,
	assets: [],
	interests: [],
	profession: ''
});

const known = (options, ids) =>
	options.map(({ id }) => id).filter((id) => (Array.isArray(ids) ? ids : []).includes(id));

function cleanOwned(value) {
	if (value === null || value === undefined || String(value).trim() === '') return null;
	const count = Number(String(value).replaceAll(',', ''));
	return Number.isInteger(count) && count >= 0 && count <= MOST_PROPERTIES ? count : null;
}

export function cleanAbout(raw) {
	return {
		text: [...String(raw?.text ?? '').trim()].slice(0, ABOUT_TEXT_LIMIT).join(''),
		owned: cleanOwned(raw?.owned),
		assets: known(ASSET_CLASSES, raw?.assets),
		interests: known(INTERESTS, raw?.interests),
		profession: PROFESSION_CHOICES.some(({ id }) => id === raw?.profession) ? raw.profession : ''
	};
}

const readAll = () => {
	try {
		return JSON.parse(localStorage.getItem(KEY) ?? '{}') ?? {};
	} catch {
		return {};
	}
};

export const readAbout = (userId) => cleanAbout(readAll()[userId]);

export function saveAbout(userId, about) {
	const clean = cleanAbout(about);
	try {
		localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [userId]: clean }));
	} catch {
		throw new Error('We couldn’t save that in this browser. Try again.');
	}
	return clean;
}

export function aboutProblem(draft) {
	if (!draft.profession) return 'Tell members whether you work in real estate.';
	if (String(draft.owned ?? '').trim() && cleanOwned(draft.owned) === null)
		return 'Enter the number of properties as a whole number.';
	if ([...draft.text.trim()].length > ABOUT_TEXT_LIMIT)
		return `About me can be ${ABOUT_TEXT_LIMIT} characters at most.`;
	return '';
}

export const professionOf = (id) => PROFESSIONS.find((pro) => pro.id === id) ?? null;

export const labelsOf = (options, ids) =>
	options.filter(({ id }) => ids.includes(id)).map(({ label }) => label);

export const saysSomething = (about) =>
	Boolean(
		about &&
		(about.text ||
			about.owned !== null ||
			about.assets.length ||
			about.interests.length ||
			professionOf(about.profession))
	);

const INTEREST_FROM_STRATEGY = new Set(['house-hack', 'brrrr', 'flip', 'mid-term', 'section-8']);

export function startingDraft(about, { strategies = [] } = {}) {
	const answered = about.profession !== '';
	return {
		...about,
		owned: about.owned === null ? '' : String(about.owned),
		assets: answered || !strategies.includes('short-term') ? [...about.assets] : ['short-term'],
		interests: answered
			? [...about.interests]
			: strategies.filter((id) => INTEREST_FROM_STRATEGY.has(id))
	};
}

export function wordsFor(about) {
	const picked = (options, ids) =>
		options.filter(({ id }) => ids.includes(id)).map(({ words }) => words);
	return [
		...picked(ASSET_CLASSES, about.assets),
		...picked(INTERESTS, about.interests),
		...(PRO_WORDS[about.profession] ? [PRO_WORDS[about.profession]] : [])
	];
}
