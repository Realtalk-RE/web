import { TOPICS } from './construction.js';
import { LIBRARY } from './library.js';

export const SUBJECTS = [
	{
		id: 'construction',
		name: 'Construction',
		icon: 'wrench',
		topics: TOPICS,
		note: `${TOPICS.length} topics · How a house is built and how to fix what breaks`,
		href: '/learn/construction'
	},
	{
		id: 'markets',
		name: 'Markets',
		icon: 'map',
		topics: [],
		note: 'Find where to invest: cash flow and growth scores for every U.S. market',
		href: '/learn/markets'
	},
	...LIBRARY.map((s) => ({
		id: s.id,
		name: s.name,
		icon: s.icon,
		topics: s.topics,
		note: `${s.topics.length} topics · ${s.note}`,
		href: `/learn/${s.id}`
	}))
];

export const PATHS = [
	{
		id: 'foundations',
		name: 'Investing foundations',
		note: 'The words, the money and the economy behind every deal',
		icon: 'growth',
		subjects: ['investor-terms', 'economics', 'the-fed']
	},
	{
		id: 'strategy',
		name: 'Strategy and growth',
		note: 'Pick a way to invest, then build a portfolio around it',
		icon: 'layers',
		subjects: ['books', 'strategies', 'portfolio-architecture', 'exit-strategies']
	},
	{
		id: 'buying',
		name: 'Find and buy',
		note: 'From picking a market to getting the keys',
		icon: 'key',
		subjects: ['markets', 'financing', 'negotiating', 'inspections', 'escrow-period']
	},
	{
		id: 'owning',
		name: 'Own and protect',
		note: 'Build it, run it, insure it and keep what you earn',
		icon: 'home',
		subjects: ['construction', 'property-management', 'insurance', 'taxes', 'legal-and-protection']
	}
].map((path) => ({
	...path,
	subjects: path.subjects.map((id) => SUBJECTS.find((s) => s.id === id))
}));

/** The main tabs on /learn, each holding its subjects in order. */
export const GROUPS = [
	{
		id: 'start-here',
		icon: 'navigation',
		label: 'Start here',
		intro: 'New to investing? Begin with the 90-day path and the big ideas from David’s books.',
		subjects: ['how-to-use-this-site', 'start-here', 'books', 'support']
	},
	{
		id: 'construction',
		icon: 'wrench',
		label: 'Construction',
		intro: 'How a house is built, how to run a rehab, and what an inspection tells you.',
		subjects: ['construction', 'inspections']
	},
	{
		id: 'economy',
		icon: 'growth',
		label: 'Economy',
		intro: 'How to choose a market, and how the economy and the Fed move real estate.',
		subjects: ['choosing-a-market', 'economics', 'the-fed']
	},
	{
		id: 'strategies',
		icon: 'layers',
		label: 'Strategies',
		intro: 'Every way to invest, how to build a portfolio, and how to get out.',
		subjects: [
			'strategies',
			'house-hacking',
			'short-and-mid-term',
			'portfolio-architecture',
			'exit-strategies'
		]
	},
	{
		id: 'analyzing',
		icon: 'analyze',
		label: 'Analyzing',
		intro: 'Find deals, run the numbers and negotiate the price.',
		subjects: ['deal-analysis', 'finding-deals', 'negotiating']
	},
	{
		id: 'fundamentals',
		icon: 'book',
		label: 'Fundamentals',
		intro: 'The basics every investor needs: loans, taxes, closing and the words investors use.',
		subjects: ['financing', 'taxes', 'escrow-period', 'investor-terms']
	},
	{
		id: 'support-services',
		icon: 'shield',
		label: 'Support services',
		intro: 'The services that protect and run your properties.',
		subjects: ['property-management', 'insurance', 'legal-and-protection']
	}
].map((g) => ({
	...g,
	items: g.subjects.map((id) => SUBJECTS.find((s) => s.id === id)).filter(Boolean)
}));

/** The main tab a subject sits under. */
export const groupOf = (subjectId) =>
	GROUPS.find((g) => g.subjects.includes(subjectId)) ?? GROUPS[0];
