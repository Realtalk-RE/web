export const EXPERIENCE = [
	{
		id: 'new',
		icon: 'graduation-cap',
		title: 'I’m new',
		subtitle: 'No rental yet. Still deciding if this is for me'
	},
	{
		id: 'some',
		icon: 'house-split',
		title: 'I’ve done a deal or two',
		subtitle: 'A few doors, and I want the next one to be better'
	},
	{
		id: 'expert',
		icon: 'briefcase',
		title: 'I run a portfolio',
		subtitle: 'Many doors. I know the work and want less of it'
	}
];

export const INVEST_TYPES = [
	{ id: 'single-family', label: 'Single-family rentals' },
	{ id: 'small-multifamily', label: 'Small multifamily (2 to 4 units)' },
	{ id: 'multifamily', label: 'Multifamily (5+ units)' },
	{ id: 'commercial', label: 'Commercial' },
	{ id: 'flipping', label: 'Fixing and flipping' },
	{ id: 'brrrr', label: 'BRRRR' },
	{ id: 'short-term', label: 'Short-term rentals' },
	{ id: 'land', label: 'Land' },
	{ id: 'other', label: 'Other' }
];

export const BUDGETS = [
	{ id: 'under-150', label: 'Under $150k' },
	{ id: '150-300', label: '$150k to $300k' },
	{ id: '300-600', label: '$300k to $600k' },
	{ id: '600-1m', label: '$600k to $1M' },
	{ id: 'over-1m', label: 'Over $1M' }
];

export const TIMELINES = [
	{ id: 'now', label: 'Ready to buy now' },
	{ id: 'soon', label: 'In the next 6 months' },
	{ id: 'year', label: 'Within a year' },
	{ id: 'learning', label: 'Just learning for now' }
];

export const GOALS = {
	new: [
		{ id: 'learn', label: 'Learn how it works' },
		{ id: 'safe', label: 'Check a deal before I risk money' },
		{ id: 'market', label: 'Avoid a bad market' },
		{ id: 'practice', label: 'Practice with no money' },
		{ id: 'owners', label: 'Hear from real owners' }
	],
	some: [
		{ id: 'next', label: 'Find my next deal' },
		{ id: 'compare', label: 'Compare markets' },
		{ id: 'track', label: 'Track what I own' },
		{ id: 'rent', label: 'Set the right rent' },
		{ id: 'strategy', label: 'Try a new strategy' }
	],
	expert: [
		{ id: 'doors', label: 'See every door in one place' },
		{ id: 'watch', label: 'Watch my markets daily' },
		{ id: 'screen', label: 'Screen deals fast' },
		{ id: 'vendors', label: 'Vet managers and contractors' },
		{ id: 'peers', label: 'Talk with other owners' }
	]
};

export const WHY = {
	new: {
		headline: 'You don’t have to risk money to learn this.',
		lede: 'The horror stories are real. Bad markets and rosy sales pitches burned a lot of people. Here you see the numbers first and decide second.',
		points: [
			{
				icon: 'calculator',
				title: 'Run any deal before you commit',
				body: 'Put in the price, rent and costs. See what is left each month, repairs included.'
			},
			{
				icon: 'poll',
				title: 'Practice on real deals',
				body: 'Vote on deals and see how other members and the numbers judged them. It costs nothing.'
			},
			{
				icon: 'map',
				title: 'See which markets are weak',
				body: 'Prices, rents and days on market for each city, so you can spot a soft one early.'
			},
			{
				icon: 'people',
				title: 'Hear what owners really pay',
				body: 'Members share their actual rents, repairs and manager fees.'
			}
		],
		cta: { label: 'Start my learning path', href: '/learn' }
	},
	some: {
		headline: 'Make the next deal better than the last.',
		lede: 'You know the work. What helps now is comparing options fast and knowing your numbers cold.',
		points: [
			{
				icon: 'map',
				title: 'Compare markets side by side',
				body: 'Prices, rents, supply and days on market for the cities you care about.'
			},
			{
				icon: 'calculator',
				title: 'Test a deal your way',
				body: 'Cash flow, BRRRR, flips and more, with every cost shown.'
			},
			{
				icon: 'house-split',
				title: 'Keep what you own in one list',
				body: 'Add a property and see what it makes each month.'
			},
			{
				icon: 'shield',
				title: 'Check managers and prices first',
				body: 'Read manager reviews and what members pay for rent and repairs.'
			}
		],
		cta: { label: 'Start my learning path', href: '/learn' }
	},
	expert: {
		headline: 'Your portfolio, your markets and your news in one morning check.',
		lede: 'You know the basics, so your lessons skip them. Spend less time chasing numbers and more time on the calls that matter.',
		points: [
			{
				icon: 'house-split',
				title: 'Every door in My doors',
				body: 'Cash flow and value for each property, ready when you open the app.'
			},
			{
				icon: 'today',
				title: 'A daily read on your cities',
				body: 'Sales prices, rents, days on market and new supply for the markets you hold, plus the news that moves them.'
			},
			{
				icon: 'shield',
				title: 'Vet managers and vendors',
				body: 'Reviews and real prices from members, so you stop guessing on repairs and fees.'
			},
			{
				icon: 'chat',
				title: 'Owners who have seen the cycle',
				body: 'Ask a hard question and get answers from people running real portfolios.'
			}
		],
		cta: { label: 'Start my learning path', href: '/learn' }
	}
};

const EXPERIENCE_IDS = new Set(EXPERIENCE.map((option) => option.id));

const BUDGET_IDS = new Set(BUDGETS.map((budget) => budget.id));
const TIMELINE_IDS = new Set(TIMELINES.map((timeline) => timeline.id));

export const isBudget = (id) => BUDGET_IDS.has(id);

export const isTimeline = (id) => TIMELINE_IDS.has(id);

const TYPE_IDS = new Set(INVEST_TYPES.map((type) => type.id));

export const isInvestType = (id) => TYPE_IDS.has(id);

export const cleanText = (value, max) =>
	typeof value === 'string' ? value.trim().slice(0, max) : '';

export const isExperience = (id) => EXPERIENCE_IDS.has(id);

export const goalsFor = (experience) => GOALS[experience] ?? [];

export const cleanGoals = (experience, goals) => {
	const allowed = new Set(goalsFor(experience).map((goal) => goal.id));
	return [...new Set(Array.isArray(goals) ? goals : [])].filter((id) => allowed.has(id));
};

export const roleFor = (experience) => (experience === 'new' ? 'new' : 'investor');

export const whyFor = (experience) => WHY[experience] ?? null;
