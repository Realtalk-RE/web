import { G, L, M, O, Q, S, W } from './dsl.js';

export const TAXES = {
	'taxes/depreciation': [
		L('Depreciation', {
			prompt: 'A deduction for wear you may never see.',
			body: 'The IRS lets you deduct the building’s cost a slice at a time, even while it gains value. Slide the price and the land share.',
			widget: W('depreciation')
		}),
		S(
			'Sort it.',
			'Tap a card, then the bin it belongs in.',
			['Depreciates', 'Doesn’t'],
			[
				['The rental building', 0],
				['A new roof on a rental', 0],
				['Appliances in a rental', 0],
				['The land under it', 1],
				['The home you live in', 1],
				['A vacant lot', 1]
			],
			'Only buildings and improvements used to earn income wear out. Land never does, and your own home isn’t a business.'
		),
		G(
			'Find a $10,000 yearly deduction.',
			'Adjust the price and the land share.',
			W('depreciation', { years: 27.5 }, { price: 300000, land: 25 }),
			(v) => v.yearly >= 10000,
			{ price: 370000, land: 25 },
			'$370,000 with 25% land leaves $277,500 of building. ÷ 27.5 ≈ $10,090 a year.',
			'Raise the price or lower the land share.'
		),
		Q(
			'Over how many years?',
			'A residential rental building is depreciated over…',
			['27.5 years', '39 years', '10 years'],
			0,
			'27.5 years for residential rentals. Commercial buildings use 39.'
		),
		L('The catch: recapture.', {
			points: [
				'When you sell, the depreciation you took, or could have taken, is taxed back.',
				'That recapture is taxed at up to 25%.',
				'A 1031 exchange can push it off into the future.'
			]
		}),
		Q(
			'Skip it to avoid recapture?',
			'You never claim depreciation so you won’t owe recapture. Does that work?',
			[
				'No: it’s recaptured whether you took it or not',
				'Yes, recapture only applies if you claimed it',
				'Only if you sell to family'
			],
			0,
			'The IRS recaptures depreciation “allowed or allowable,” so skipping it just throws the deduction away.'
		)
	],

	'taxes/cost-segregation-and-bonus-depreciation': [
		L('Cost segregation', {
			prompt: 'Not every part of a building lasts 27.5 years.',
			body: 'A study splits out the short-life parts. With 100% bonus depreciation, those can come off in year one.',
			widget: W('costSeg')
		}),
		S(
			'Short life or long life?',
			'Sort what a study would pull out.',
			['5 to 15 years', '27.5 years'],
			[
				['Appliances', 0],
				['Carpet', 0],
				['Landscaping and paving', 0],
				['Foundation', 1],
				['Framing', 1],
				['Exterior walls', 1]
			],
			'Things that wear out fast get short lives. The structure itself stays on 27.5 years.'
		),
		G(
			'Unlock a $150,000 first-year deduction.',
			'On an $800,000 building, how much does the study need to find?',
			W('costSeg', { building: 800000 }, { shortLife: 0 }),
			(v) => v.firstYear >= 150000,
			{ shortLife: 20 },
			'About 16% or more in short-life parts gets you past $150,000 in year one, versus $29,091 without a study.',
			'Slide the short-life share up.'
		),
		Q(
			'When does the big deduction actually help?',
			'',
			[
				'When you can use the loss against your income',
				'Always, on every tax return',
				'Only if you sell this year'
			],
			0,
			'Passive loss rules can trap it. Real estate professional status or the short-term rental rules can free it.'
		),
		Q(
			'What’s the trade-off?',
			'',
			['More recapture when you sell, unless you exchange', 'A higher mortgage rate', 'Lower rent'],
			0,
			'Faster deductions now mean more depreciation to recapture later.'
		)
	],

	'taxes/passive-losses': [
		L('Passive losses', {
			prompt: 'Rental losses usually can’t touch your paycheck.',
			body: 'Unless your income is low enough to use the $25,000 allowance. Slide your income and watch it phase out.',
			widget: W('passive')
		}),
		G(
			'Find where half is left.',
			'Set an income where you can use $12,500 of losses.',
			W('passive', {}, { income: 90000 }),
			(v) => v.allowance === 12500,
			{ income: 125000 },
			'At $125,000 you’re halfway through the $100,000 to $150,000 phase-out.',
			'Half the allowance is left in the middle of the phase-out.'
		),
		Q(
			'Income of $160,000.',
			'How much of a rental loss can offset your wages?',
			['$0', '$25,000', '$12,500'],
			0,
			'The allowance is fully gone above $150,000.'
		),
		Q(
			'What happens to the losses you can’t use?',
			'',
			['They carry forward to future years', 'They disappear', 'You pay a penalty'],
			0,
			'Suspended losses wait. You can use them against future passive income or when you sell.'
		),
		M(
			'Match the way around the limit.',
			'Tap one, then what it needs.',
			[
				['Real estate professional', '750+ hours and over half your work time'],
				['Short-term rental rule', 'Average stay of 7 days or less'],
				['$25,000 allowance', 'Income under $150,000'],
				['Carry forward', 'Use the loss in a later year']
			],
			'Each one has its own test. Know which one you’re aiming for before you buy.'
		)
	],

	'taxes/real-estate-professional-status': [
		L('Real estate professional status', {
			prompt: 'Two tests about your time.',
			body: 'Pass both and rental losses can offset any income. Slide your hours.',
			widget: W('hours')
		}),
		G(
			'Qualify.',
			'Pass both tests: over 750 hours, and over half your working time.',
			W('hours', {}, { realEstate: 400, otherWork: 2000 }),
			(v) => v.qualifies,
			{ realEstate: 1000, otherWork: 600 },
			'1,000 hours in real estate and 600 elsewhere passes both tests.',
			'Raise real estate hours past 750 and above your other work.'
		),
		Q(
			'Full-time W-2 job.',
			'You work 2,000 hours at your job and 900 hours on rentals. Do you qualify?',
			['No: under half your time is real estate', 'Yes: you’re over 750 hours', 'Only if married'],
			0,
			'900 is over 750, but it’s not more than half of 2,900 hours.'
		),
		Q(
			'Married couple.',
			'Does each spouse need to qualify?',
			['No: one spouse can qualify for the household', 'Yes, both must', 'Neither can'],
			0,
			'One spouse qualifying is enough on a joint return.'
		),
		Q(
			'What does the IRS ask for?',
			'',
			['A detailed log of your hours', 'Your bank password', 'A photo of each property'],
			0,
			'Dates, what you did and how long. Without a log, the status is hard to defend.'
		)
	],

	'taxes/short-term-rental-tax-strategy': [
		L('The short-term rental strategy', {
			prompt: 'Short stays change the rules.',
			body: 'If the average guest stays seven nights or less, it isn’t a “rental activity” for the passive rules.',
			widget: W('stay')
		}),
		G(
			'Get out of the passive rules.',
			'Set an average stay that qualifies.',
			W('stay', {}, { nights: 12 }),
			(v) => v.short,
			{ nights: 4 },
			'Seven nights or less on average across the year.',
			'Slide the average stay to seven nights or fewer.'
		),
		L('Then you have to materially participate.', {
			points: [
				'For example, 100+ hours and more than anyone else, or 500+ hours.',
				'Cleaners and co-hosts’ hours count against you.',
				'Keep a log of every hour.'
			]
		}),
		Q(
			'Your cleaner works 150 hours. You work 120.',
			'Do you pass the 100-hour test?',
			['No: someone else worked more than you', 'Yes: you’re over 100', 'Cleaners don’t count'],
			0,
			'The 100-hour test needs more hours than anyone else, cleaners included.'
		),
		Q(
			'Who should you do this with?',
			'',
			['A CPA: it’s audited often', 'Nobody, it’s simple', 'Your guests'],
			0,
			'Paired with cost segregation, it can create big losses, and big losses get looked at.'
		)
	],

	'taxes/1031-exchange': [
		L('1031 exchanges', {
			prompt: 'Two clocks start the day you sell.',
			body: 'Slide through the timeline: 45 days to name replacements, 180 days to close.',
			widget: W('exchange1031')
		}),
		O(
			'Run the exchange in order.',
			'',
			[
				'Sell the old property',
				'Intermediary holds the cash',
				'Name replacements by day 45',
				'Close by day 180'
			],
			'The money never touches your account, and both clocks start at the sale.'
		),
		G(
			'Find the last safe day to close.',
			'Slide to the deadline.',
			W('exchange1031', {}, { day: 20 }),
			(v) => v.day === 180,
			{ day: 180 },
			'Day 180 is the last day to close on the replacement.',
			'Look for where the green zone ends.'
		),
		S(
			'Does it qualify?',
			'Sort each property.',
			['Can exchange', 'Can’t'],
			[
				['A rental house', 0],
				['A small apartment building', 0],
				['A commercial building', 0],
				['The home you live in', 1],
				['A flip you bought to sell', 1]
			],
			'Both sides must be held for investment or business. Your home and flip inventory don’t count.'
		),
		Q(
			'You keep $30,000 of the cash.',
			'What happens to that $30,000?',
			['It’s taxed as boot', 'It’s tax-free', 'The exchange is cancelled'],
			0,
			'Cash you keep is “boot.” Reinvest it all and buy equal or greater value to defer all the tax.'
		)
	],

	'taxes/selling-your-home': [
		L('Selling a home you lived in', {
			prompt: 'Two of the last five years.',
			body: 'Live there two of the five years before the sale and up to $250,000 of gain is tax-free, $500,000 for married couples. Tap years to switch them.',
			widget: W('livedYears')
		}),
		G(
			'Qualify for the exclusion.',
			'Make it two years lived in out of the last five.',
			W('livedYears', {}, { years: ['rented', 'rented', 'rented', 'lived', 'rented'] }),
			(v) => v.lived >= 2,
			{ years: ['rented', 'rented', 'rented', 'lived', 'lived'] },
			'The two years don’t have to be in a row, as long as they fall in the five years before you sell.',
			'Tap one more year to make it “Lived in.”'
		),
		Q(
			'Married, filing jointly.',
			'How much gain can be tax-free?',
			['Up to $500,000', 'Up to $250,000', 'All of it'],
			0,
			'$250,000 single, $500,000 for married couples filing jointly.'
		),
		Q(
			'It was a rental for three years.',
			'Is the depreciation you took covered by the exclusion?',
			['No: it’s taxed when you sell', 'Yes, all of it', 'Only half'],
			0,
			'The exclusion doesn’t cover depreciation. Time the sale with your CPA.'
		)
	],

	'taxes/deductions-and-records': [
		L('Deductions and records', {
			body: 'Rental expenses come off rental income. Good records turn into real savings.',
			points: [
				'Mortgage interest, property taxes and insurance.',
				'Repairs, management, utilities you pay and advertising.',
				'Legal and accounting fees, and travel to your rentals.'
			],
			widget: W('badge', { icon: 'receipt' })
		}),
		S(
			'Repair or improvement?',
			'Repairs come off this year. Improvements are depreciated.',
			['Deduct now', 'Depreciate'],
			[
				['Fixing a leak', 0],
				['Repainting a room', 0],
				['Replacing a broken window pane', 0],
				['A new roof', 1],
				['Adding a bathroom', 1],
				['A new HVAC system', 1]
			],
			'Repairs keep things working. Improvements make it better or last longer. Ask your CPA where the line falls.'
		),
		O(
			'Set up clean books.',
			'',
			[
				'Open a separate bank account',
				'Run every rental cost through it',
				'Save receipts and log miles',
				'Update the books monthly'
			],
			'Clean books save money at tax time and protect you in an audit.'
		),
		Q(
			'Why a separate account?',
			'',
			['It keeps rental income and costs easy to prove', 'Banks require it', 'It lowers your rate'],
			0,
			'Mixing personal and rental money makes every deduction harder to defend.'
		)
	]
};
