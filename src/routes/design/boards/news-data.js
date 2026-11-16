/**
 * The news chrome's sample data, shared by the N0–N3b boards so every artboard shows the same
 * masthead, live room, tickers and menu — as the canvas does.
 */

export const person = (handle) => `/design/people/${handle}.svg`;

export const sections = [
	{ id: 'menu', label: 'Menu', menu: true },
	{ id: 'news', label: 'News' },
	{ id: 'map', label: 'Map' },
	{ id: 'analyze', label: 'Analyze' },
	{ id: 'forums', label: 'Forums' },
	{ id: 'videos', label: 'Videos' },
	{ id: 'podcasts', label: 'Podcasts' }
];

export const live = {
	host: 'David Greene',
	initials: 'DG',
	avatars: [person('dana_flips'), person('marcus_brrrr')],
	count: '+1.2k',
	title: 'Is Phoenix overbuilt?',
	href: '#'
};

export const tickers = [
	{ name: '30-yr fixed', value: '6.75%', change: '0.06', up: false },
	{ name: 'PHX rent', value: '$2,140', change: '3.1%', up: true },
	{ name: 'Case-Shiller', value: '331.2', change: '0.4%', up: true },
	{ name: 'AUS rent', value: '$2,050', change: '1.2%', up: false },
	{ name: '10-yr Treasury', value: '4.21%', change: '0.02', up: true },
	{ name: 'IND rent', value: '$1,650', change: '4.0%', up: true },
	{ name: 'REITs', value: '1,284', change: '0.9%', up: true }
];

export const menu = {
	tiles: [
		{ icon: 'today', name: 'News brief', note: 'Today’s market news' },
		{ icon: 'map', name: 'Map', note: 'Every home, every layer' },
		{ icon: 'calculator', name: 'Calculators', note: 'Run any deal' },
		{ icon: 'reply', name: 'Forums', note: 'Ask people doing it' },
		{ icon: 'podcasts', name: 'Podcasts', note: 'Deals, out loud' },
		{ icon: 'video', name: 'Videos', note: 'Walkthroughs' }
	],
	properties: [
		'Single-family',
		'Multifamily',
		'Duplexes',
		'Short-term rentals',
		'Fixers',
		'Land',
		'Commercial'
	].map((label) => ({ label })),
	markets: [
		{ code: 'PHX', name: 'Phoenix' },
		{ code: 'AUS', name: 'Austin' },
		{ code: 'DFW', name: 'Dallas–Fort Worth' },
		{ code: 'IND', name: 'Indianapolis' },
		{ code: 'LAS', name: 'Las Vegas' },
		{ name: 'All 48 markets' }
	],
	calculators: [
		['cash-flow', 'Cash flow', 'What’s left after every bill'],
		['cap-rate', 'Cap rate', 'Return before the loan'],
		['brrrr', 'BRRRR', 'Cash back after the refi'],
		['flip', 'Flip profit', 'Spread after rehab and fees'],
		['dscr', 'DSCR loan', 'Will a lender say yes'],
		['house-hack', 'House hack', 'Live in one, rent the rest'],
		['rent-vs-buy', 'Rent vs. buy', 'For your own home'],
		['refinance', 'Refinance', 'Is a new rate worth it']
	].map(([id, name, note]) => ({ id, name, note })),
	currentCalculator: 'cash-flow'
};

export const paywallLinks = [
	{ label: 'Sign in', href: '#' },
	{ label: 'Terms', href: '#' },
	{ label: 'Privacy', href: '#' },
	{ label: 'Do not sell my info', href: '#' }
];
