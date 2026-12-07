import { TOPICS } from './construction.js';

/** The learning subjects on /learn. */
export const SUBJECTS = [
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
	}
];
