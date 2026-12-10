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

/** Start here comes first for new investors. */
export const SUBJECTS = [
	...ALL.filter((s) => s.id === 'start-here'),
	...ALL.filter((s) => s.id !== 'start-here')
];
