import { G, L, M, O, Q, S, W } from './dsl.js';

export const INSURANCE = {
	'insurance/policy-types': [
		L('The right policy', {
			prompt: 'It has to match how the property is used.',
			body: 'A homeowner policy on a rental, or a regular policy on a short-term rental, can leave you with a denied claim.',
			widget: W('badge', { icon: 'shield' })
		}),
		M(
			'Match the policy to the property.',
			'Tap one, then where it fits.',
			[
				['HO-3', 'The home you live in'],
				['DP-3', 'A long-term rental'],
				['HO-6', 'The inside of a condo unit'],
				['Builder’s risk', 'A property under a big rehab']
			],
			'Tell your agent exactly how each property is used.'
		),
		S(
			'Covered or separate?',
			'Sort what a standard policy covers.',
			['Usually covered', 'Separate policy'],
			[
				['Fire', 0],
				['Wind and hail', 0],
				['Someone hurt on the property', 0],
				['Flood', 1],
				['Earthquake', 1]
			],
			'Flood and earthquake need their own policies. Federal flood coverage usually has a 30-day wait.'
		),
		Q(
			'Replacement cost or actual cash value?',
			'Which pays more after a loss?',
			['Replacement cost', 'Actual cash value', 'They pay the same'],
			0,
			'Actual cash value subtracts wear and age. Replacement cost pays to fix it new.'
		),
		Q(
			'Your rental will sit empty for a rehab.',
			'What should you do?',
			[
				'Tell your agent: coverage can drop after about 60 days vacant',
				'Nothing',
				'Cancel the policy'
			],
			0,
			'Many policies limit coverage on vacant properties. A vacant or builder’s risk policy fills the gap.'
		)
	],

	'insurance/deductibles-and-premiums': [
		L('Deductibles and premiums', {
			prompt: 'A seesaw.',
			body: 'Raise what you pay on a claim and the yearly price drops.',
			widget: W('deductible')
		}),
		G(
			'Save $500 a year.',
			'Raise the deductible until you save at least $500.',
			W('deductible', {}, { deductible: 1000 }),
			(v) => v.premium <= 1900,
			{ deductible: 3000 },
			'A $3,000 deductible saves over $500 here. Keep that much in reserves for every property.',
			'Slide the deductible up.'
		),
		Q(
			'A 2% hurricane deductible.',
			'Dwelling coverage is $400,000. What do you pay first on a hurricane claim?',
			['$8,000', '$2,000', '$800'],
			0,
			'2% of $400,000 is $8,000. Read every deductible on the declarations page.'
		),
		Q(
			'Why not file small claims?',
			'',
			[
				'They can raise your rates or get you dropped',
				'Insurers never pay them',
				'They’re illegal'
			],
			0,
			'Use insurance for big losses. Pay small fixes from reserves.'
		),
		Q(
			'When should you get a real quote?',
			'',
			['During your inspection period', 'After closing', 'At the first renewal'],
			0,
			'Online estimates can be far off. Put the real number in your analysis before you’re locked in.'
		)
	],

	'insurance/short-term-rental-insurance': [
		L('Short-term rental insurance', {
			prompt: 'Nightly guests make it a business.',
			body: 'Most homeowner and landlord policies exclude or limit stays under 30 days.',
			widget: W('badge', { icon: 'key' })
		}),
		S(
			'What should your STR policy cover?',
			'Sort each item.',
			['Look for it', 'Not the point'],
			[
				['Guest liability of $1M+', 0],
				['Lost bookings during repairs', 0],
				['Furniture and linens', 0],
				['Hot tub and pool', 0],
				['Your car’s collision', 1],
				['Guests’ own luggage', 1]
			],
			'Liability, lost income, contents and the extras guests use. Some policies exclude pools unless listed.'
		),
		Q(
			'The booking site has host protection.',
			'Is that enough?',
			[
				'No: it has limits and exclusions, so use it as backup',
				'Yes, it replaces insurance',
				'Only for mid-term stays'
			],
			0,
			'Platform programs aren’t insurance. Carry your own policy.'
		),
		Q(
			'What gets claims denied?',
			'',
			[
				'Not telling the insurer how you use the property',
				'Having too many guests reviews',
				'Paying monthly'
			],
			0,
			'Disclose short-term use. An undisclosed business use is a common reason claims are denied.'
		)
	],

	'insurance/what-raises-prices': [
		L('What raises premiums', {
			prompt: 'Insurers price the risk and the rebuild.',
			points: [
				'Where it is: storms, wildfire and flood zones.',
				'The house: roof, systems, pools.',
				'You: claims history and coverage choices.'
			],
			widget: W('house', { focus: 'roof', interactive: false })
		}),
		S(
			'Up or down?',
			'Sort what each does to the premium.',
			['Raises it', 'Lowers it'],
			[
				['An old roof', 0],
				['A pool or trampoline', 0],
				['A wildfire zone', 0],
				['Past claims', 0],
				['Impact-rated windows', 1],
				['Water leak sensors', 1],
				['Updated electrical', 1]
			],
			'Some you can change before you buy. Some you can’t.'
		),
		Q(
			'Often the biggest single factor?',
			'',
			['Roof age and material', 'Paint color', 'The number of bedrooms'],
			0,
			'An old roof can raise the price, pay only depreciated value, or get you declined.'
		),
		Q(
			'In Florida, what can earn credits?',
			'',
			['A wind mitigation inspection', 'A home appraisal', 'A termite inspection'],
			0,
			'It documents storm features like roof straps and shutters.'
		)
	],

	'insurance/hardest-states': [
		L('Where insurance is hardest', {
			prompt: 'Sometimes insurance decides the deal.',
			body: 'Florida averages about $8,471 a year, roughly three times the national average of about $2,872 (Insurance.com 2026 rate study).',
			widget: W('badge', { icon: 'shield-warning' })
		}),
		G(
			'Make it work with a big premium.',
			'Costs are $1,100 a month including a $700 insurance bill. Find a rent that leaves $200.',
			W('cashFlow', { mortgage: 1400 }, { rent: 2200, expenses: 1100 }),
			(v) => v.cashFlow >= 200 && v.expenses >= 1100,
			{ rent: 2700, expenses: 1100 },
			'$2,700 of rent covers it. A cheap house with an $8,000 premium can cash flow worse than a pricier one with a $2,000 premium.',
			'Keep costs at $1,100 and raise rent.'
		),
		Q(
			'When should you get an insurance quote?',
			'',
			[
				'For the exact address, before you make an offer',
				'After you close',
				'At your first renewal'
			],
			0,
			'In hard states, the quote can change whether you buy at all.'
		),
		Q(
			'What drives the Plains states’ prices?',
			'',
			['Hail and severe storms', 'Hurricanes', 'Earthquakes'],
			0,
			'Hail and storms drive Nebraska, Kansas and Oklahoma. Hurricanes drive Florida and Louisiana.'
		)
	],

	'insurance/bundling': [
		L('Bundling and umbrellas', {
			prompt: 'An umbrella sits on top of everything.',
			body: 'Slide the lawsuit and add umbrella coverage.',
			widget: W('umbrella')
		}),
		G(
			'Cover a $1.2 million lawsuit.',
			'Your rental policy covers $500,000. Add enough umbrella.',
			W('umbrella', { base: 500000 }, { claim: 1200000, umbrella: 0 }),
			(v) => v.youOwe === 0,
			{ claim: 1200000, umbrella: 1000000 },
			'$500,000 plus a $1M umbrella covers it, often for a small yearly price.',
			'Raise the umbrella until “You pay” is $0.'
		),
		Q(
			'Before you buy an umbrella, check…',
			'',
			[
				'That it covers your rentals',
				'That it covers your car only',
				'Nothing, they’re all the same'
			],
			0,
			'Some personal umbrellas leave rentals out.'
		),
		Q(
			'Your LLC owns the rental.',
			'Who should be the insured?',
			[
				'The LLC, or list it as an additional insured',
				'Just you personally',
				'Your property manager'
			],
			0,
			'Coverage should match who’s on the deed.'
		)
	],

	'insurance/how-to-shop': [
		L('How to shop', {
			prompt: 'The cheapest quote often covers the least.',
			body: 'Compare the same coverage across at least three quotes.',
			widget: W('badge', { icon: 'search' })
		}),
		O(
			'Shop in order.',
			'',
			[
				'Have the inspection report ready',
				'Get at least three quotes',
				'Compare them line by line',
				'Bind the policy before closing'
			],
			'Insurers ask about the roof, electrical, plumbing and heating, so the report speeds things up.'
		),
		S(
			'Compare these on every quote?',
			'',
			['Compare it', 'Doesn’t matter'],
			[
				['Replacement cost or cash value', 0],
				['Every deductible', 0],
				['Liability limits', 0],
				['Vacancy rules', 0],
				['The agent’s logo', 1]
			],
			'Line by line beats lowest price.'
		),
		Q(
			'Who can quote many companies at once?',
			'',
			['An independent agent or broker', 'A captive agent', 'Your lender'],
			0,
			'That helps most in hard markets.'
		)
	],

	'insurance/escrow': [
		L('Insurance in your payment', {
			prompt: 'Escrow pays the bills for you.',
			body: 'Your lender collects taxes and insurance each month. Slide the premium and watch the payment move.',
			widget: W('piti')
		}),
		G(
			'Feel a premium jump.',
			'Find the premium that pushes the full payment to $2,500.',
			W('piti', {}, { premium: 1800 }),
			(v) => v.total >= 2500,
			{ premium: 5400 },
			'A $5,400 premium adds $450 a month. That’s how a fixed-rate payment still rises.',
			'Slide the premium up.'
		),
		Q(
			'Your policy lapses.',
			'What can the lender do?',
			['Buy expensive coverage and charge you', 'Nothing', 'Lower your rate'],
			0,
			'Force-placed insurance costs more and protects the lender, not you.'
		),
		Q(
			'You switch insurers.',
			'What do you send your lender?',
			['The new policy', 'A photo of the house', 'Nothing'],
			0,
			'Otherwise escrow may pay the old company.'
		)
	],

	'insurance/claims': [
		L('Filing claims the smart way', {
			prompt: 'Insurance is for big losses.',
			body: 'Slide the size of a loss. Below the deductible, you pay it all.',
			widget: W('claim')
		}),
		G(
			'When is a claim worth it?',
			'Find a loss where the insurer pays at least $5,000.',
			W('claim', { deductible: 2500 }, { loss: 3000 }),
			(v) => v.payout >= 5000,
			{ loss: 7500 },
			'A $7,500 loss with a $2,500 deductible pays $5,000. Near the deductible, paying yourself protects your record.',
			'Slide the loss up.'
		),
		O(
			'A pipe bursts. Put the steps in order.',
			'',
			['Shut off the water', 'Photograph everything', 'Call your insurer', 'Keep every receipt'],
			'Stop more damage first. Policies expect it.'
		),
		Q(
			'What should you do at every turnover?',
			'',
			['Photograph and video the property', 'Cancel the policy', 'Raise the deductible'],
			0,
			'Photos prove condition. Receipts for a new roof or HVAC prove age and value.'
		)
	]
};
