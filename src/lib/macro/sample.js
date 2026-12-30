const spread = (keys, count) =>
	Array.from({ length: count }, (_, i) => {
		const at = (i / (count - 1)) * (keys.length - 1);
		const left = Math.floor(at);
		const right = Math.min(left + 1, keys.length - 1);
		const wobble = i === 0 || i === count - 1 ? 0 : Math.sin(i * 1.9) + Math.sin(i * 0.8);
		const reach = Math.max(...keys) - Math.min(...keys);
		return keys[left] + (keys[right] - keys[left]) * (at - left) + wobble * reach * 0.012;
	});

export const MORTGAGE_YEAR = [
	6.9, 6.9, 6.87, 6.86, 6.85, 6.82, 6.81, 6.83, 6.82, 6.8, 6.82, 6.81, 6.8, 6.82, 6.85, 6.84, 6.86,
	6.86, 6.83, 6.8, 6.81, 6.79, 6.77, 6.77, 6.74, 6.7, 6.68, 6.68, 6.65, 6.63, 6.63, 6.59, 6.54,
	6.53, 6.51, 6.49, 6.49, 6.48, 6.43, 6.41, 6.4, 6.38, 6.37, 6.38, 6.37, 6.35, 6.36, 6.36, 6.36,
	6.39, 6.41, 6.4, 6.4
];

export const RECESSION_YEAR = [
	35, 35.7, 36.3, 37.2, 37.5, 37.8, 39.1, 40.2, 40.7, 41.1, 40.9, 40.2, 39.8, 40.2, 39.9, 39.6,
	39.8, 39.3, 38.1, 37.5, 37.1, 36.2, 35.7, 35.3, 34.1, 32.9, 32.5, 32.1, 31.8, 32.1, 31.8, 30.8,
	30.4, 30.3, 29.7, 29.7, 30.1, 29.6, 28.9, 28.8, 28.5, 28, 28.4, 28.6, 28, 27.7, 27.7, 27.2, 27.1,
	27.7, 27.6, 27.2, 27
];

const FIVE_YEARS = 120;

export const MORTGAGE_FIVE_YEARS = spread(
	[3.1, 5.1, 6.4, 6.8, 7.6, 6.9, 6.6, 6.8, 6.9, 6.4],
	FIVE_YEARS
);
export const RECESSION_FIVE_YEARS = spread([18, 34, 52, 61, 48, 36, 30, 33, 41, 27], FIVE_YEARS);

export const QUESTIONS = [
	{
		id: 'rates-below-6',
		question: 'Will mortgage rates drop below 6% by summer?',
		yes: 157,
		no: 255
	},
	{ id: 'homes-cost-more', question: 'Will homes cost more next December?', yes: 465, no: 190 },
	{
		id: 'rents-beat-prices',
		question: 'Will rents rise faster than home prices?',
		yes: 127,
		no: 162
	}
];

export const KEY_NUMBERS = [
	{
		title: 'Home prices',
		sub: 'Slow growth. Buy for the rent, not for a jump in price.',
		amount: '+2.1%'
	},
	{ title: 'Rents', sub: 'Rising a little faster than prices.', amount: '+2.8%' }
];

export const FED_ODDS = {
	'2027-01-27': {
		cut: 10,
		hold: 88,
		raise: 2,
		past: [30, 26, 34, 41, 52, 58, 70, 72, 74, 71, 80, 84, 88]
	},
	'2027-03-17': {
		cut: 31,
		hold: 64,
		raise: 5,
		past: [38, 35, 40, 46, 44, 51, 55, 53, 58, 61, 60, 63, 64]
	},
	'2027-04-28': {
		cut: 38,
		hold: 55,
		raise: 7,
		past: [41, 44, 42, 47, 45, 48, 52, 50, 49, 53, 56, 54, 55]
	},
	'2027-06-09': {
		cut: 49,
		hold: 42,
		raise: 9,
		past: [36, 39, 34, 33, 38, 41, 45, 43, 46, 44, 47, 50, 49]
	}
};

export const PEOPLE = {
	ana: { name: 'Ana', role: 'Investor', city: 'Cleveland' },
	kai: { name: 'Kai', role: 'Investor', city: 'Sandusky' },
	luis: { name: 'Luis', role: 'Contractor', city: 'Columbus' },
	cole: { name: 'Cole', role: 'Lender', city: 'Cleveland' },
	tess: { name: 'Tess', role: 'Appraiser', city: 'Columbus' },
	rae: { name: 'Rae', role: 'Investor', city: 'Columbus' },
	dev: { name: 'Dev', role: 'Investor', city: 'Columbus' },
	dana: { name: 'Dana', role: 'Agent', city: 'Columbus' },
	maya: { name: 'Maya', role: 'Agent', city: 'Akron' },
	gus: { name: 'Gus', role: 'Investor', city: 'Dayton' },
	beth: { name: 'Beth', role: 'Investor', city: 'Dayton' },
	chris: { name: 'Chris', role: 'Investor', city: 'Columbus' },
	priya: { name: 'Priya', role: 'Lender', city: 'Toledo' }
};

export const SCORES = {
	calls: {
		today: { tess: 100, cole: 100, ana: 95, dev: 90, kai: 88, dana: 84, rae: 80, luis: 75 },
		weekly: {
			kai: 97,
			ana: 96,
			tess: 94,
			luis: 91,
			rae: 90,
			cole: 88,
			dana: 87,
			dev: 82,
			maya: 80
		},
		monthly: {
			ana: 98,
			kai: 96,
			luis: 94,
			cole: 92,
			tess: 91,
			rae: 89,
			dev: 87,
			dana: 86,
			maya: 84,
			gus: 81,
			beth: 79
		},
		all: {
			ana: 93,
			luis: 92,
			tess: 90,
			kai: 89,
			cole: 88,
			dana: 85,
			dev: 84,
			rae: 83,
			maya: 82,
			gus: 78
		}
	},
	helpful: {
		today: { luis: 14, dana: 9, tess: 8, cole: 6, ana: 5, beth: 3 },
		weekly: { luis: 61, tess: 44, cole: 39, dana: 35, ana: 28, maya: 21, gus: 17 },
		monthly: { luis: 212, tess: 178, cole: 151, dana: 140, ana: 122, maya: 96, gus: 74, beth: 58 },
		all: {
			luis: 1840,
			cole: 1512,
			tess: 1397,
			dana: 1105,
			ana: 984,
			gus: 763,
			maya: 702,
			beth: 415
		}
	},
	homes: {
		today: { chris: 1 },
		weekly: { chris: 1, dev: 1, kai: 1 },
		monthly: { dev: 4, ana: 3, kai: 2, rae: 2, chris: 1, beth: 1 },
		all: { gus: 38, dev: 27, ana: 19, kai: 14, rae: 11, beth: 6, maya: 4, chris: 1 }
	}
};

export const BEST_CALLS = [
	{ who: 'tess', call: 'Said rates would hold in December', proof: '1 of 9 who did' },
	{
		who: 'maya',
		call: 'Called the Maple Street price within $2,000',
		proof: '312 people guessed'
	},
	{ who: 'dev', call: 'Passed on a 24-unit that fell through', proof: '71% wanted it' },
	{ who: 'ana', call: 'Said brick duplexes would sell first', proof: '4 of 5 did' }
];

const art = (name) => `/macro/art/${name}.webp`;

export const MOMENTS = [
	{
		kind: 'votes',
		title: 'Would you buy it?',
		image: art('houses'),
		tint: 'blue',
		who: 'ana',
		did: 'said',
		what: 'Buy',
		tone: 'up',
		time: '1m'
	},
	{
		kind: 'deals',
		title: 'Split-level in Akron',
		image: art('garden'),
		tint: 'up',
		who: 'rae',
		did: 'made an offer on',
		what: '$212,000',
		time: '3m'
	},
	{
		kind: 'votes',
		title: 'What will the Fed do on January 27?',
		image: art('card'),
		tint: 'up',
		who: 'cole',
		did: 'said',
		what: 'No change',
		time: '4m'
	},
	{
		kind: 'posts',
		title: 'Is this kitchen bid fair?',
		image: art('tools'),
		tint: 'gold',
		who: 'luis',
		did: 'answered',
		what: 'Theo',
		time: '6m'
	},
	{
		kind: 'votes',
		title: 'Would you buy it?',
		image: art('derelict'),
		tint: 'gold',
		who: 'gus',
		did: 'said',
		what: 'Pass',
		tone: 'down',
		time: '9m'
	},
	{
		kind: 'deals',
		title: 'Ranch in Columbus',
		image: art('key'),
		tint: 'up',
		who: 'chris',
		did: 'closed on',
		what: 'a first rental',
		tone: 'up',
		time: '12m'
	},
	{
		kind: 'votes',
		title: 'Will homes cost more next December?',
		image: art('house'),
		tint: 'gold',
		who: 'priya',
		did: 'said',
		what: 'Yes',
		tone: 'up',
		time: '15m'
	},
	{
		kind: 'posts',
		title: 'New roof in Dayton',
		image: '/design/homes/makeover-after.webp',
		who: 'beth',
		did: 'shared',
		what: 'a before and after',
		time: '21m'
	},
	{
		kind: 'votes',
		title: 'Will rents rise faster than home prices?',
		image: art('houses'),
		tint: 'blue',
		who: 'kai',
		did: 'said',
		what: 'No',
		tone: 'down',
		time: '26m'
	},
	{
		kind: 'deals',
		title: 'Apartments in Toledo',
		image: art('office'),
		tint: 'blue',
		who: 'dev',
		did: 'started looking at',
		what: '12 units',
		time: '34m'
	}
];
