import { TOPICS as CONSTRUCTION } from './construction.js';
import { subjectFor, topicIn } from './library.js';

export const MAX_UNITS = 6;
export const MAX_LESSONS = 5;
export const PATH_QUERY = '?from=path';

export const fromPath = (url) => url.searchParams.get('from') === 'path';

const MIN_LESSONS = 2;
const TYPE_LIFT = 1;
const TIMELINE_LIFT = 2;
const GOAL_LIFT = 3;
const FLIPPER_RENTAL_DROP = 3;

const ORDER = {
	new: ['first-steps', 'numbers', 'strategy', 'ways', 'market', 'loans', 'offer', 'run'],
	some: ['numbers', 'strategy', 'market', 'find', 'loans', 'run', 'offer'],
	expert: ['portfolio', 'strategy', 'taxes', 'exits', 'run', 'loans', 'offer']
};

const STRATEGIES = {
	'single-family': {
		title: 'Single-family rentals',
		reason: 'You want single-family rentals',
		deal: 'rental',
		lessons: [
			'strategies/long-term-rentals',
			'strategies/buy-and-hold-for-equity',
			'books/better-than-cash-flow',
			'strategies/long-distance-investing',
			'deal-analysis/total-return'
		]
	},
	'small-multifamily': {
		title: 'Small multifamily',
		reason: 'You want 2 to 4 unit homes',
		deal: 'small multifamily',
		lessons: [
			'strategies/small-multifamily',
			'deal-analysis/total-return',
			'strategies/buy-and-hold-for-equity',
			'strategies/creative-financing'
		],
		newcomerLessons: [
			'strategies/small-multifamily',
			'strategies/house-hacking',
			'house-hacking/small-multifamily-house-hack',
			'house-hacking/loans-for-house-hacking',
			'house-hacking/living-with-tenants'
		]
	},
	multifamily: {
		title: 'Bigger buildings',
		reason: 'You want buildings with 5 or more units',
		deal: 'apartment building',
		lessons: [
			'strategies/commercial',
			'strategies/syndications',
			'strategies/creative-financing',
			'deal-analysis/total-return'
		]
	},
	commercial: {
		title: 'Commercial real estate',
		reason: 'You want commercial property',
		deal: 'commercial deal',
		lessons: [
			'strategies/commercial',
			'strategies/syndications',
			'strategies/creative-financing',
			'deal-analysis/total-return'
		]
	},
	flipping: {
		title: 'Fixing and flipping',
		reason: 'You want to flip homes',
		deal: 'flip',
		lessons: [
			'strategies/house-flipping',
			'deal-analysis/arv-and-max-offer',
			'construction/planning-a-rehab',
			'construction/hiring-contractors',
			'negotiating/contractor-bids'
		]
	},
	brrrr: {
		title: 'BRRRR',
		reason: 'You want to BRRRR',
		deal: 'BRRRR',
		lessons: [
			'strategies/brrrr',
			'deal-analysis/arv-and-max-offer',
			'construction/planning-a-rehab',
			'construction/hiring-contractors',
			'exit-strategies/refinance'
		]
	},
	'short-term': {
		title: 'Short-term rentals',
		reason: 'You want short-term rentals',
		deal: 'short-term rental',
		lessons: [
			'short-and-mid-term/str-vs-mtr',
			'short-and-mid-term/rules-and-permits',
			'short-and-mid-term/furnishing-and-setup',
			'short-and-mid-term/pricing',
			'short-and-mid-term/cleaners-and-turnovers'
		]
	}
};

const LOANS = {
	big: [
		'financing/commercial-loans',
		'financing/dscr',
		'financing/seller-financing',
		'financing/refinancing',
		'financing/choosing-a-lender'
	],
	project: [
		'financing/hard-and-private-money',
		'financing/refinancing',
		'financing/heloc',
		'financing/conventional',
		'financing/choosing-a-lender'
	],
	first: [
		'financing/saving-for-a-down-payment',
		'financing/credit-scores',
		'financing/fha-and-low-down',
		'financing/conventional',
		'financing/choosing-a-lender'
	],
	owner: [
		'financing/dscr',
		'financing/heloc',
		'financing/refinancing',
		'financing/conventional',
		'financing/choosing-a-lender'
	]
};

const RUNNING = {
	rent: [
		'deal-analysis/estimating-rent',
		'property-management/renewals-and-rent-increases',
		'property-management/collecting-rent',
		'property-management/screening-and-leases',
		'property-management/maintenance-and-reserves'
	],
	hire: [
		'property-management/self-manage-or-hire',
		'property-management/hiring-a-manager',
		'property-management/maintenance-and-reserves',
		'construction/hiring-contractors',
		'negotiating/contractor-bids'
	],
	self: [
		'property-management/self-manage-or-hire',
		'property-management/screening-and-leases',
		'property-management/collecting-rent',
		'property-management/repair-requests',
		'property-management/maintenance-and-reserves'
	]
};

const UNITS = {
	'first-steps': {
		title: 'First steps',
		note: 'Where every investor starts',
		lessons: [
			'start-here/set-your-goal',
			'start-here/get-your-money-ready',
			'start-here/pick-strategy-and-market',
			'investor-terms/deal-numbers',
			'investor-terms/loan-terms'
		]
	},
	numbers: {
		title: 'Check any deal',
		note: 'The numbers behind a good buy',
		lessons: [
			'deal-analysis/the-numbers-that-matter',
			'deal-analysis/estimating-rent',
			'deal-analysis/estimating-expenses',
			'deal-analysis/quick-screens',
			'deal-analysis/deal-checklist'
		]
	},
	ways: {
		title: 'Ways to invest',
		note: 'Compare the main strategies side by side',
		lessons: [
			'strategies/long-term-rentals',
			'strategies/house-hacking',
			'strategies/brrrr',
			'strategies/house-flipping',
			'strategies/short-term-rentals'
		]
	},
	market: {
		title: 'Pick a market',
		note: 'What makes a city worth buying in',
		lessons: [
			'choosing-a-market/what-makes-a-strong-market',
			'choosing-a-market/rent-to-price',
			'choosing-a-market/landlord-laws',
			'choosing-a-market/costs-that-vary',
			'choosing-a-market/neighborhoods'
		]
	},
	find: {
		title: 'Find your next deal',
		note: 'Where good properties come from',
		lessons: [
			'finding-deals/your-buy-box',
			'finding-deals/working-with-an-agent',
			'finding-deals/off-market-deals',
			'finding-deals/motivated-sellers',
			'finding-deals/make-lots-of-offers'
		]
	},
	loans: { title: 'Get the money', note: 'The loans that fit this kind of deal' },
	offer: {
		title: 'From offer to keys',
		note: 'Make the offer, inspect and close',
		lessons: [
			'negotiating/making-the-offer',
			'inspections/the-inspection-period',
			'negotiating/after-the-inspection',
			'escrow-period/timeline',
			'escrow-period/title-and-closing'
		]
	},
	run: { title: 'Run your rentals', note: 'Keep the rent coming and the repairs under control' },
	portfolio: {
		title: 'Design your portfolio',
		note: 'Give every property a job',
		lessons: [
			'portfolio-architecture/start-with-the-end',
			'portfolio-architecture/give-every-property-a-job',
			'portfolio-architecture/phases',
			'portfolio-architecture/balance-and-risk',
			'portfolio-architecture/review-and-prune'
		]
	},
	taxes: {
		title: 'Keep more after tax',
		note: 'The tax rules that matter once you own',
		lessons: [
			'taxes/depreciation',
			'taxes/cost-segregation-and-bonus-depreciation',
			'taxes/passive-losses',
			'taxes/1031-exchange',
			'taxes/finding-a-cpa'
		]
	},
	exits: {
		title: 'Plan your exits',
		note: 'When to hold, refinance or sell',
		lessons: [
			'exit-strategies/keep-and-hold',
			'exit-strategies/refinance',
			'exit-strategies/sell',
			'exit-strategies/1031-into-something-better',
			'exit-strategies/change-the-use'
		]
	}
};

const GOAL_UNITS = {
	learn: { unit: 'first-steps', reason: 'You want to learn how it works' },
	safe: { unit: 'numbers', reason: 'You want to check a deal before you risk money' },
	market: { unit: 'market', reason: 'You want to avoid a bad market' },
	next: { unit: 'find', reason: 'You want to find your next deal' },
	compare: { unit: 'market', reason: 'You want to compare markets' },
	track: { unit: 'portfolio', reason: 'You want to track what you own' },
	rent: { unit: 'run', reason: 'You want to set the right rent' },
	strategy: { unit: 'ways', reason: 'You want to try a new strategy' },
	doors: { unit: 'portfolio', reason: 'You want every door in one place' },
	watch: { unit: 'market', reason: 'You want to watch your markets' },
	screen: { unit: 'numbers', reason: 'You want to screen deals fast' },
	vendors: { unit: 'run', reason: 'You want to vet managers and contractors' }
};

export const goalShapesPath = (goalId) => Object.hasOwn(GOAL_UNITS, goalId);

export const typeShapesPath = (typeId) => Object.hasOwn(STRATEGIES, typeId);

const LEVEL_REASONS = {
	new: { 'first-steps': 'You said you’re new to this' },
	some: { numbers: 'You’ve done a deal or two' },
	expert: { portfolio: 'You run a portfolio' }
};

const BUYING_UNITS = ['loans', 'offer'];
const PROJECT_TYPES = ['flipping', 'brrrr'];
const BIG_TYPES = ['commercial', 'multifamily'];
const HOME_TYPES = ['single-family', 'small-multifamily', 'short-term'];

const ownsDoors = ({ doors }) => Boolean(doors) && doors !== 'none';

function loansFor(journey) {
	const { budget, doors, investType, experience } = journey;
	if (BIG_TYPES.includes(investType)) return { lessons: LOANS.big };
	if (PROJECT_TYPES.includes(investType)) return { lessons: LOANS.project };
	const seasoned = experience === 'some' || experience === 'expert';
	if (budget === 'over-1m' && seasoned && !HOME_TYPES.includes(investType)) {
		return { lessons: LOANS.big, reason: 'Your price range is over $1M' };
	}
	if (ownsDoors(journey)) {
		const owned = doors === 'one' ? 'a rental' : 'rentals';
		return { lessons: LOANS.owner, reason: `You already own ${owned}` };
	}
	if (experience === 'expert' || (experience === 'some' && doors !== 'none')) {
		return { lessons: LOANS.owner };
	}
	if (budget === 'under-150') {
		return { lessons: LOANS.first, reason: 'Your price range is under $150k' };
	}
	if (experience === 'new' && doors === 'none') {
		return { lessons: LOANS.first, reason: 'This would be your first door' };
	}
	return { lessons: LOANS.first };
}

function runningFor({ goals, doors }) {
	if (goals.includes('rent')) return { lessons: RUNNING.rent };
	if (goals.includes('vendors')) return { lessons: RUNNING.hire };
	if (doors === 'many') return { lessons: RUNNING.hire, reason: 'You own more than 20 doors' };
	return { lessons: RUNNING.self };
}

function strategyFor({ investType, experience }) {
	const strategy = STRATEGIES[investType];
	const lessons = (experience === 'new' && strategy.newcomerLessons) || strategy.lessons;
	return { ...strategy, lessons };
}

function detailsFor(id, journey) {
	if (id === 'strategy') return strategyFor(journey);
	if (id === 'loans') return { ...UNITS.loans, ...loansFor(journey) };
	if (id === 'run') return { ...UNITS.run, ...runningFor(journey) };
	return UNITS[id];
}

function reasonFor(id, journey, details) {
	const goal = journey.goals.map((goalId) => GOAL_UNITS[goalId]).find((g) => g?.unit === id);
	if (goal) return goal.reason;
	if (journey.timeline === 'now' && BUYING_UNITS.includes(id)) return 'You’re ready to buy now';
	return details.reason ?? LEVEL_REASONS[journey.experience]?.[id] ?? details.note;
}

function rankedUnits(journey) {
	const hasStrategy = Object.hasOwn(STRATEGIES, journey.investType);
	const base = ORDER[journey.experience || 'new'].filter(
		(id) => id !== (hasStrategy ? 'ways' : 'strategy')
	);
	const wanted = journey.goals.map((goal) => GOAL_UNITS[goal]?.unit).filter(Boolean);
	const ids = [...new Set([...base, ...wanted])];
	const first = base[0];
	const place = (id) => {
		let rank = ids.indexOf(id);
		if (wanted.includes(id)) rank -= GOAL_LIFT;
		if (id === 'strategy') rank -= TYPE_LIFT;
		if (id === 'run' && journey.investType === 'flipping') rank += FLIPPER_RENTAL_DROP;
		if (BUYING_UNITS.includes(id)) {
			if (journey.timeline === 'now') rank -= TIMELINE_LIFT;
			if (journey.timeline === 'learning') rank += TIMELINE_LIFT;
		}
		return rank;
	};
	const rest = ids.filter((id) => id !== first).sort((a, b) => place(a) - place(b));
	const ranked = [first, ...rest];
	const promised = [first];
	if (hasStrategy) promised.push('strategy');
	if (wanted.length) promised.push(wanted[0]);
	if (journey.timeline === 'now') promised.push(...BUYING_UNITS);
	const chosen = [...new Set([...promised, ...ranked])].slice(0, MAX_UNITS);
	return ranked.filter((id) => chosen.includes(id));
}

function lessonAt(key) {
	const [subjectId, id] = key.split('/');
	const topic =
		subjectId === 'construction'
			? CONSTRUCTION.find((t) => t.id === id)
			: topicIn(subjectFor(subjectId), id);
	return { subjectId, id, name: topic.name, icon: topic.icon };
}

function headlineFor(journey) {
	const { experience, investType } = journey;
	if (!experience) return 'A good start for anyone. Answer a few questions to fit it to you.';
	const deal = STRATEGIES[investType]?.deal ?? 'deal';
	if (experience === 'expert') return `Built for the portfolio you run and your next ${deal}.`;
	const isFirst = experience === 'new' && !ownsDoors(journey);
	return `Built for your ${isFirst ? 'first' : 'next'} ${deal}.`;
}

export function buildPath(journey) {
	const personal = Boolean(journey.experience);
	const answers = personal ? journey : { ...journey, goals: [], investType: '', timeline: '' };
	const taken = new Set();
	const units = [];
	for (const id of rankedUnits(answers)) {
		const details = detailsFor(id, answers);
		const keys = details.lessons.filter((key) => !taken.has(key)).slice(0, MAX_LESSONS);
		if (keys.length < MIN_LESSONS) continue;
		keys.forEach((key) => taken.add(key));
		units.push({
			id,
			title: details.title,
			reason: personal ? reasonFor(id, answers, details) : details.note,
			lessons: keys.map(lessonAt)
		});
	}
	return { personal, headline: headlineFor(answers), units };
}
