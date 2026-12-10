import { TOPICS } from './construction.js';
import { LIBRARY } from './library.js';

/** The learning subjects on /learn. */
const ALL = [
	{
		id: 'construction',
		name: 'Construction',
		icon: 'wrench',
		note: `${TOPICS.length} topics · How a house is built and how to fix what breaks`,
		href: '/learn/construction'
	},
	{
		id: 'markets',
		name: 'Markets',
		icon: 'map',
		note: 'Find where to invest: cash flow and growth scores for every U.S. market',
		href: '/learn/markets'
	},
	...LIBRARY.map((s) => ({
		id: s.id,
		name: s.name,
		icon: s.icon,
		note: `${s.topics.length} topics · ${s.note}`,
		href: `/learn/${s.id}`
	}))
];

/** The main tabs on /learn, each holding its subjects in order. */
export const GROUPS = [
	{
		id: 'start-here',
		emoji: '🚀',
		color: '#f97316',
		label: 'Start here',
		intro: 'New to investing? Begin with the 90-day path and the big ideas from David’s books.',
		subjects: ['start-here', 'books']
	},
	{
		id: 'construction',
		emoji: '🔨',
		color: '#d97706',
		label: 'Construction',
		intro: 'How a house is built, how to run a rehab, and what an inspection tells you.',
		subjects: ['construction', 'inspections']
	},
	{
		id: 'markets',
		emoji: '🗺️',
		color: '#059669',
		label: 'Markets',
		intro: 'Where to invest, and how the economy and the Fed move real estate.',
		subjects: ['markets', 'economics', 'the-fed']
	},
	{
		id: 'strategies',
		emoji: '♟️',
		color: '#7c3aed',
		label: 'Strategies',
		intro: 'Every way to invest, how to build a portfolio, and how to get out.',
		subjects: ['strategies', 'house-hacking', 'short-and-mid-term', 'portfolio-architecture', 'exit-strategies']
	},
	{
		id: 'analyzing',
		emoji: '📊',
		color: '#2563eb',
		label: 'Analyzing',
		intro: 'Find deals, run the numbers and negotiate the price.',
		subjects: ['deal-analysis', 'finding-deals', 'negotiating']
	},
	{
		id: 'fundamentals',
		emoji: '📚',
		color: '#0891b2',
		label: 'Fundamentals',
		intro: 'The basics every investor needs: loans, taxes, closing and the words investors use.',
		subjects: ['financing', 'taxes', 'escrow-period', 'investor-terms']
	},
	{
		id: 'support-services',
		emoji: '🤝',
		color: '#db2777',
		label: 'Support services',
		intro: 'The services that protect and run your properties.',
		subjects: ['property-management', 'insurance', 'legal-and-protection']
	}
].map((g) => ({ ...g, items: g.subjects.map((id) => ALL.find((s) => s.id === id)).filter(Boolean) }));

/** Every subject, in tab order. */
export const SUBJECTS = GROUPS.flatMap((g) => g.items);

/** The main tab a subject sits under. */
export const groupOf = (subjectId) => GROUPS.find((g) => g.subjects.includes(subjectId)) ?? GROUPS[0];
