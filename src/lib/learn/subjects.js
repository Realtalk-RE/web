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
		href: '/map/markets'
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
		short: 'Basics',
		note: 'The words, the money and the economy behind every deal',
		icon: 'growth',
		subjects: [
			'start-here',
			'how-to-use-this-site',
			'investor-terms',
			'economics',
			'the-fed',
			'support'
		]
	},
	{
		id: 'strategy',
		name: 'Strategy and growth',
		short: 'Strategy',
		note: 'Pick a way to invest, then build a portfolio around it',
		icon: 'layers',
		subjects: [
			'books',
			'strategies',
			'house-hacking',
			'short-and-mid-term',
			'portfolio-architecture',
			'exit-strategies'
		]
	},
	{
		id: 'buying',
		name: 'Find and buy',
		short: 'Buying',
		note: 'From picking a market to getting the keys',
		icon: 'key',
		subjects: [
			'choosing-a-market',
			'markets',
			'finding-deals',
			'deal-analysis',
			'financing',
			'negotiating',
			'inspections',
			'escrow-period'
		]
	},
	{
		id: 'owning',
		name: 'Own and protect',
		short: 'Owning',
		note: 'Build it, run it, insure it and keep what you earn',
		icon: 'home',
		subjects: ['construction', 'property-management', 'insurance', 'taxes', 'legal-and-protection']
	}
].map((path) => ({
	...path,
	subjects: path.subjects.map((id) => SUBJECTS.find((s) => s.id === id))
}));
