export const TOOL_CARDS = [
	{
		id: 'numbers',
		pref: 'numbers',
		icon: 'calculator',
		title: 'Run the numbers on a deal',
		body: 'Type a price and a rent and see cash flow, cap rate and cash on cash in seconds.',
		href: '/analyze'
	},
	{
		id: 'portfolio',
		pref: 'portfolio',
		icon: 'chart',
		title: 'Track your doors',
		body: 'Add your properties, see what they’re worth and watch them on a chart.',
		href: '/me/profile?tab=doors'
	},
	{
		id: 'compare',
		pref: 'numbers',
		icon: 'map',
		title: 'Compare two cities side by side',
		body: 'Rents, prices and days on market for any two markets on one map.',
		href: '/map?compare=AUS'
	},
	{
		id: 'poll',
		pref: 'numbers',
		icon: 'poll',
		title: 'Would you buy this?',
		body: 'Vote on real deals and see what other investors say.',
		href: '/polls'
	}
];

export const toolCardsFor = (chosen) => TOOL_CARDS.filter((card) => chosen.includes(card.pref));
