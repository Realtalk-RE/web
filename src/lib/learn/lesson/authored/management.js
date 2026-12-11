import { G, L, M, O, Q, S, W } from './dsl.js';

export const MANAGEMENT = {
	'property-management/self-manage-or-hire': [
		L('Self-manage or hire', {
			prompt: 'The fee costs money. Your time costs too.',
			body: 'Compare a manager’s fee with what your own hours are worth.',
			widget: W('mgmtFee')
		}),
		G(
			'When does hiring pay off?',
			'At a 9% fee, find what your hour must be worth for a manager to be cheaper.',
			W('mgmtFee', {}, { fee: 9, hourly: 25 }),
			(v) => v.hireWins && v.fee === 9,
			{ fee: 9, hourly: 70 },
			'Once your hour is worth more than about $60, three hours a month cost more than the $180 fee.',
			'Raise what your hour is worth.'
		),
		S(
			'Hire or self-manage?',
			'',
			['Hire a manager', 'Self-manage'],
			[
				['You live in another state', 0],
				['You own 15 units', 0],
				['Your schedule is full', 0],
				['Your first rental, nearby', 1],
				['You want to learn the business', 1]
			],
			'Self-managing your first one teaches you what to expect from a manager later.'
		),
		Q(
			'Besides the monthly fee, watch for…',
			'',
			['Leasing, renewal and maintenance markup fees', 'A free tenant gift', 'Nothing else'],
			0,
			'Get every fee in writing and run it through your numbers.'
		)
	],

	'property-management/hiring-a-manager': [
		L('Hiring a manager', {
			prompt: 'Judge numbers and process, not promises.',
			body: 'Interview at least three.',
			widget: W('badge', { icon: 'people' })
		}),
		M(
			'Match the question to what it reveals.',
			'',
			[
				['Doors per manager?', 'How stretched they are'],
				['Average days to lease?', 'How fast vacancies fill'],
				['Repair approval limit?', 'Control over spending'],
				['How do I cancel?', 'Whether you can leave']
			],
			'Ask every manager the same questions so you can compare.'
		),
		S(
			'Green flag or red flag?',
			'',
			['Green flag', 'Red flag'],
			[
				['Shares vacancy and turnover numbers', 0],
				['Written screening criteria', 0],
				['Monthly reports', 0],
				['Can’t give you numbers', 1],
				['Slow to answer during the interview', 1],
				['A contract that’s hard to exit', 1]
			],
			'How they treat you before you sign is how they’ll treat you after.'
		),
		Q(
			'How many managers should you interview?',
			'',
			['At least three', 'One', 'Whoever answers first'],
			0,
			'Comparing is how you learn what good looks like.'
		)
	],

	'property-management/screening-and-leases': [
		L('Screening and leases', {
			prompt: 'Most problems start with the wrong tenant.',
			body: 'Written criteria and a strong lease prevent most of them.',
			widget: W('badge', { icon: 'verify' })
		}),
		O(
			'Screen in order.',
			'',
			[
				'Write your criteria',
				'Advertise the unit',
				'Apply criteria to every applicant',
				'Verify income and call past landlords'
			],
			'Criteria come first, before you meet anyone.'
		),
		S(
			'Allowed to screen on it?',
			'Fair housing laws apply.',
			['Fair criteria', 'Not allowed'],
			[
				['Income', 0],
				['Rental history', 0],
				['Eviction history', 0],
				['Religion', 1],
				['Having kids', 1],
				['A disability', 1]
			],
			'Apply the same written criteria to everyone.'
		),
		Q(
			'Who should you call for references?',
			'',
			[
				'Past landlords, not just the current one',
				'Only the current landlord',
				'The applicant’s friends'
			],
			0,
			'A current landlord may say anything to get a bad tenant out.'
		),
		Q(
			'At move-in…',
			'',
			['Inspect with photos the tenant signs', 'Hand over keys and leave', 'Skip the walk-through'],
			0,
			'Those photos settle deposit disputes at move-out.'
		)
	],

	'property-management/maintenance-and-reserves': [
		L('Maintenance and reserves', {
			prompt: 'Turn a crisis into a line item.',
			body: 'Systems wear out on a schedule. Set aside enough each month and the account never runs dry.',
			widget: W('reserves')
		}),
		G(
			'Never run out.',
			'Find the monthly reserve that keeps the account above $0 for 15 years.',
			W('reserves', {}, { monthly: 100 }),
			(v) => v.low >= 0,
			{ monthly: 300 },
			'$300 a month covers the water heater, HVAC, appliances and roof, even with the roof due in year 7.',
			'Raise the monthly amount until the line stays above $0.'
		),
		G(
			'Budget for repairs.',
			'Even with $900 a month set aside for costs, keep cash flow positive.',
			W('cashFlow', { mortgage: 1300 }, { rent: 2000, expenses: 900 }),
			(v) => v.cashFlow > 0 && v.expenses >= 900,
			{ rent: 2300, expenses: 900 },
			'A rent that covers real reserves is a rental that survives a new roof.',
			'Keep costs at $900 or more and raise rent until cash flow is positive.'
		),
		Q(
			'A small leak under the sink.',
			'When do you fix it?',
			[
				'Now: small leaks become big claims',
				'At the next turnover',
				'When the tenant complains twice'
			],
			0,
			'Fix small things fast. Take requests in writing.'
		)
	],

	'property-management/turnovers-and-evictions': [
		L('Turnovers and evictions', {
			prompt: 'Turnovers are where rentals lose money.',
			body: 'Every empty day and every repair eats a month of rent.',
			widget: W('turnover')
		}),
		G(
			'Keep turnover under $2,000.',
			'Shorten the vacancy and keep repairs simple.',
			W('turnover', {}, { days: 45, repairs: 2500 }),
			(v) => v.cost <= 2000,
			{ days: 10, repairs: 1250 },
			'Marketing before the tenant leaves cuts empty days. Durable finishes cut repairs.',
			'Cut days empty, then repairs.'
		),
		S(
			'Legal or illegal?',
			'Getting a tenant out.',
			['Legal', 'Illegal self-help'],
			[
				['Proper written notice', 0],
				['Filing in court', 0],
				['Sheriff does the lockout', 0],
				['Changing the locks yourself', 1],
				['Shutting off utilities', 1],
				['Removing their belongings', 1]
			],
			'Follow your state’s process exactly. Use a local eviction attorney or service.'
		),
		Q(
			'At move-out, compare the unit to…',
			'',
			['The signed move-in photos', 'Your memory', 'The listing photos'],
			0,
			'Then return the deposit on your state’s timeline.'
		)
	],

	'property-management/short-term-rental-management': [
		L('Managing short-term rentals', {
			prompt: 'A hospitality business.',
			body: 'The best ones run on systems. More nights booked at the right price is the whole game.',
			widget: W('useCompare')
		}),
		M(
			'Match the system.',
			'',
			[
				['Cleaner checklist', 'Photos after every stay'],
				['Dynamic pricing', 'Rates that follow demand'],
				['Smart lock', 'Check-in without you'],
				['Guidebook', 'Answers before guests ask']
			],
			'Systems let you run it without being there.'
		),
		O(
			'Before you list…',
			'',
			[
				'Check local permits and HOA rules',
				'Register for occupancy taxes',
				'Set up cleaning and pricing',
				'Publish the listing'
			],
			'Rules first. A banned listing earns nothing.'
		),
		Q(
			'Who keeps the most money?',
			'',
			['Self-managing', 'A co-host', 'A full-service manager'],
			0,
			'Co-hosts and full-service managers take a bigger share than long-term managers do.'
		)
	]
};
