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
