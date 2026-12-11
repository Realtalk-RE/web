import { G, L, M, O, Q, S, W } from './dsl.js';

export const BOOKS = {
	'books/long-distance-real-estate-investing': [
		L('Long-distance investing', {
			prompt: 'Your zip code isn’t a strategy.',
			body: 'Pick the market for its numbers. Same mortgage, different rent: watch what a market change does.',
			widget: W('cashFlow', { mortgage: 1400 })
		}),
		G(
			'Pick a market that cash flows.',
			'Same $1,400 mortgage. Leave at least $200 a month.',
			W('cashFlow', { mortgage: 1400 }, { rent: 1700, expenses: 600 }),
			(v) => v.cashFlow >= 200,
			{ rent: 2300, expenses: 600 },
			'Strong rent for the price is why you shop markets, not zip codes.',
			'Raise rent or lower costs until cash flow is $200 or more.'
		),
		M(
			'Build your core four.',
			'Tap a role, then their job.',
			[
				['Agent', 'Your eyes on the ground'],
				['Lender', 'Pre-approves you before you shop'],
				['Contractor', 'Honest bids and the work'],
				['Property manager', 'Places and keeps tenants']
			],
			'Interview several of each. Judge them by what they do, not what they promise.'
		),
		S(
			'Good sign for a market?',
			'',
			['Look for it', 'Red flag'],
			[
				['Job growth', 0],
				['A mix of employers', 0],
				['Rent that supports the price', 0],
				['One big employer', 1],
				['Shrinking population', 1]
			],
			'Then narrow it to a few neighborhoods, not a whole metro.'
		)
	],

	'books/brrrr': [
		L('BRRRR', {
			prompt: 'Buy, rehab, rent, refinance, repeat.',
			body: 'Tap each stop to send your cash around the loop.',
			widget: W('loop')
		}),
		O(
			'Send the cash around the loop.',
			'Put the steps in order, then Check.',
			['Buy', 'Rehab', 'Rent', 'Refinance', 'Repeat'],
			'Cash goes in at Buy and comes back at Refinance.',
			{ scene: 'loop' }
		),
		G(
			'Leave nothing in the deal.',
			'Adjust the deal until the refinance returns all your cash.',
			W('cashOut', {}, { price: 170000, rehab: 45000, arv: 250000 }),
			(v) => v.leftIn <= 0,
			{ price: 140000, rehab: 45000, arv: 250000 },
			'75% of $250,000 is $187,500, more than the $185,000 you spent.',
			'Buy for less, spend less, or raise the ARV.'
		),
		S(
			'Spend on it?',
			'Rehab money goes where it raises value or rent.',
			['Worth it', 'Skip it'],
			[
				['An updated kitchen', 0],
				['Adding a bedroom', 0],
				['Fixing a failing roof', 0],
				['A luxury hot tub in a C-class rental', 1],
				['Gold-plated fixtures', 1]
			],
			'Spend on what the appraiser and tenants pay for.'
		),
		Q(
			'Who decides how much cash comes back?',
			'',
			['The appraisal', 'The seller', 'The tenant'],
			0,
			'The new loan is based on appraised value. Know your lender’s seasoning and loan-to-value rules first.'
		)
	],

	'books/better-than-cash-flow': [
		L('Better than cash flow', {
			prompt: 'Cash flow is one of many ways a rental pays.',
			body: 'Stack up everything a year of owning earns.',
			widget: W('returns')
		}),
		G(
			'Low cash flow, still a great deal.',
			'Keep cash flow at $1,200 and get total return to 20% or more.',
			W('returns', {}, { cashFlow: 1200, appreciation: 0 }),
			(v) => v.roi >= 20 && v.cashFlow <= 1200,
			{ cashFlow: 1200, appreciation: 2 },
			'2% cash on cash looks weak. With paydown, tax savings and 2% appreciation it’s over 20%.',
			'Leave cash flow alone and add appreciation.'
		),
		M(
			'Match the wealth source.',
			'',
			[
				['Buy equity', 'Buying below what it’s worth'],
				['Forced equity', 'Value a rehab adds beyond its cost'],
				['Loan paydown', 'Tenants pay down your loan'],
				['Forced cash flow', 'Higher rent after improvements']
			],
			'Judge a deal by everything it earns.'
		),
		Q(
			'Why can chasing cash flow hurt?',
			'',
			[
				'It can push you into weaker markets',
				'Cash flow is taxed at 90%',
				'Lenders don’t allow it'
			],
			0,
			'The highest cash flow is often in places with little growth.'
		)
	],

	'books/pillars-of-wealth': [
		L('Pillars of wealth', {
			prompt: 'Defense, offense, investing.',
			body: 'Keep more, make more, put the gap to work. Move income and spending.',
			widget: W('pillars')
		}),
		G(
			'Save $25,000 a year.',
			'Widen the gap between income and spending.',
			W('pillars', {}, { income: 70000, spending: 65000 }),
			(v) => v.gap >= 25000,
			{ income: 90000, spending: 65000 },
			'A $25,000 gap saves a $50,000 down payment in two years.',
			'Earn more, spend less, or both.'
		),
		S(
			'Defense or offense?',
			'',
			['Defense', 'Offense'],
			[
				['Tracking every dollar', 0],
				['Cutting a car payment', 0],
				['Learning a new skill', 1],
				['Starting a side business', 1],
				['Asking for a raise', 1]
			],
			'Earning more widens the gap faster than cutting ever can.'
		),
		Q(
			'Where does the gap go?',
			'',
			['Into assets that grow, like real estate', 'A bigger car', 'A checking account forever'],
			0,
			'Investing is the third pillar.'
		)
	],

	'books/the-sneaky-rental-strategy': [
		L('The sneaky rental', {
			prompt: 'Live in it. Move. Keep it.',
			body: 'Each move turns your last home into a rental. Slide the years.',
			widget: W('snowball')
		}),
		G(
			'Four rentals in ten years.',
			'How often do you need to move?',
			W('snowball', {}, { years: 0, every: 3 }),
			(v) => v.rentals >= 4 && v.years <= 10,
			{ years: 10, every: 2 },
			'Moving every two years makes five rentals by year ten, each bought with a low down payment.',
			'Move more often, but stay as long as each loan requires.'
		),
		Q(
			'Why buy homes you live in?',
			'',
			['Lower down payments and better terms', 'No taxes ever', 'No inspections'],
			0,
			'Owner-occupied loans beat investor loans on down payment and rate.'
		),
		Q(
			'Before you buy each one…',
			'',
			[
				'Make sure it will still work as a rental',
				'Pick the fanciest house',
				'Skip the loan rules'
			],
			0,
			'Live there as long as the loan requires, then it needs to cash flow as a rental.'
		)
	],

	'books/sold': [
		L('Sold', {
			prompt: 'Run it like a sales business.',
			body: 'Income comes from a pipeline of people. Most deals come from follow-up.',
			widget: W('pipeline')
		}),
		G(
			'Three closings a month.',
			'Without buying more than 30 leads.',
			W('pipeline', {}, { leads: 30, touches: 1 }),
			(v) => v.closings >= 3 && v.leads <= 30,
			{ leads: 30, touches: 5 },
			'Five touches per lead triples what the same leads produce.',
			'Follow up more instead of buying more leads.'
		),
		Q(
			'Your best future clients?',
			'',
			['Past clients and your sphere', 'Strangers on a billboard', 'Other agents’ clients'],
			0,
			'Stay in touch so they think of you first, and refer you.'
		),
		Q(
			'How do you earn trust?',
			'',
			[
				'Help before you ask for the business',
				'Ask for the listing first',
				'Promise the highest price'
			],
			0,
			'Then set clear expectations at the first meeting.'
		)
	],

	'books/skill': [
		L('Skill', {
			prompt: 'What top agents do better.',
			points: [
				'Price from the numbers, not feelings.',
				'Protect the client through inspection and appraisal.',
				'Communicate often and clearly.'
			],
			widget: W('badge', { icon: 'graduation-cap' })
		}),
		S(
			'Numbers or feelings?',
			'How should you price a home?',
			['Use it', 'Ignore it'],
			[
				['Recent comparable sales', 0],
				['Days on market nearby', 0],
				['Price per square foot', 0],
				['What the seller hopes for', 1],
				['What they paid in 2006', 1]
			],
			'Price and write offers from the numbers.'
		),
		Q(
			'The appraisal comes in low.',
			'What’s the top agent’s job?',
			['Keep the deal together and protect the client', 'Walk away', 'Blame the appraiser'],
			0,
			'Problems come up. Skilled agents solve them.'
		),
		Q(
			'How do you get better at the weekly conversations?',
			'',
			['Practice them until they’re second nature', 'Wing it every time', 'Avoid them'],
			0,
			'Scripts you’ve practiced sound natural when it counts.'
		)
	],

	'books/scale': [
		L('Scale', {
			prompt: 'Your time is the ceiling.',
			body: 'Until someone else can do part of the job. Add agents and watch the funnel grow.',
			widget: W('pipeline', { showTeam: true })
		}),
		G(
			'Ten closings a month.',
			'Use follow-up and a team.',
			W('pipeline', { showTeam: true }, { leads: 30, touches: 1, team: 1 }),
			(v) => v.closings >= 10,
			{ leads: 30, touches: 5, team: 3 },
			'Three agents who follow up well do what one person can’t.',
			'Add follow-up touches, then agents.'
		),
		O(
			'Grow in order.',
			'',
			[
				'Write down how you work',
				'Hand off what doesn’t need you',
				'Hire for the next role',
				'Lead with goals everyone sees'
			],
			'Systems first, so new people get up to speed fast.'
		),
		Q(
			'What should you hand off first?',
			'',
			['Work that doesn’t need you', 'Your best client meetings', 'Nothing'],
			0,
			'Free your time for the work only you can do.'
		)
	]
};
