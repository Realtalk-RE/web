import { G, L, M, O, Q, S, W } from './dsl.js';

export const INSPECTIONS = {
	'inspections/types-of-inspections': [
		L('Types of inspections', {
			prompt: 'The general one, plus the add-ons that matter.',
			body: 'A general inspector looks at everything without opening walls. When something looks off, they send you to a specialist.',
			widget: W('badge', { icon: 'layers' })
		}),
		Q(
			'What won’t a general inspection do?',
			'',
			['Open walls to look inside', 'Check the roof', 'Test the outlets'],
			0,
			'It’s a visual check. It flags what needs a specialist.'
		),
		M(
			'Match the add-on.',
			'Tap one, then what it finds.',
			[
				['Sewer scope', 'Cracks and roots in the main line'],
				['Structural engineer', 'Foundation movement'],
				['Pest inspection', 'Termites and wood damage'],
				['Radon test', 'A gas you can’t see or smell']
			],
			'Each specialist looks deeper at one system.'
		),
		Q(
			'A 1960s house with big oak trees out front.',
			'Which add-on is a must?',
			['Sewer scope', 'Pool inspection', 'Wind mitigation'],
			0,
			'Old clay lines and big roots break sewer lines. A replacement can cost $10,000 or more.'
		),
		S(
			'Add it or skip it?',
			'For a 1950s house with a pool, in Ohio.',
			['Add it', 'Skip it'],
			[
				['Lead paint check', 0],
				['Pool inspection', 0],
				['Sewer scope', 0],
				['Florida wind mitigation', 1],
				['New-build warranty check', 1]
			],
			'Pre-1978 homes can have lead paint. Wind mitigation is a Florida insurance form.'
		)
	],

	'inspections/the-inspection-period': [
		L('Your inspection period', {
			prompt: 'Use every day of it.',
			body: 'Slide through escrow. The inspection deadline comes fast, and after it you can’t back out over what you find.',
			widget: W('escrowClock')
		}),
		O(
			'Put the first days in order.',
			'',
			[
				'Book inspectors the day you’re under contract',
				'Inspections happen',
				'Read the report',
				'Get contractor bids and an insurance quote',
				'Send your request before the deadline'
			],
			'Bids and an insurance quote turn findings into dollars while you can still negotiate.'
		),
		Q(
			'The inspector’s first opening is day 9 of 10.',
			'What do you do?',
			[
				'Book another inspector, or get more days in writing now',
				'Take day 9 and hope',
				'Skip the inspection'
			],
			0,
			'One day isn’t enough to get bids. Fix the timing before the clock runs out.'
		),
		Q(
			'You’re buying a fourplex. Three units are rented.',
			'Which units do you inspect?',
			['Every unit', 'Just the empty one', 'Only the outside'],
			0,
			'The worst unit is often the one with a tenant in it. Confirm each one is legal and permitted too.'
		),
		G(
			'Find your last day to ask.',
			'Slide to the last day the inspection contingency protects you.',
			W('escrowClock', {}, { day: 0 }),
			(v) => v.day === 10,
			{ day: 10 },
			'Send your request by day 10. After that, the findings are yours to fix.',
			'It’s the first green deadline.'
		)
	],

	'inspections/reading-the-report': [
		L('Reading the report', {
			prompt: 'Every house has issues.',
			body: 'A report with 60 items doesn’t mean a bad house. Sort the findings, then price only the ones that matter.',
			widget: W('repairAsk', {}, { on: {} })
		}),
		S(
			'Sort the findings.',
			'Tap a finding, then its group.',
			['Safety or big money', 'Normal wear', 'Cosmetic'],
			[
				['Roof at end of life', 0],
				['Water stain under the bathroom', 0],
				['Double-tapped breaker', 0],
				['Dripping faucet', 1],
				['Missing caulk at the tub', 1],
				['Worn carpet', 2],
				['Dated light fixtures', 2]
			],
			'Water, wiring, roof, foundation and sewer are the big ones. The rest is ownership.'
		),
		Q(
			'The report lists 62 items.',
			'What’s next?',
			[
				'Get bids for the big items and re-run your numbers',
				'Ask the seller to fix all 62',
				'Walk away'
			],
			0,
			'Dollar amounts from real bids tell you if the deal still works.'
		),
		G(
			'Pick only what matters.',
			'Choose every big item and nothing small.',
			W('repairAsk', {}, { on: {} }),
			(v) => v.big === 3 && v.small === 0,
			{ on: { roof: true, sewer: true, panel: true } },
			'Roof, sewer and panel: $21,000 of real problems.',
			'The gold dots are the big ones.'
		)
	],

	'inspections/negotiating-after-inspection': [
		L('Negotiating after the inspection', {
			prompt: 'Repairs, credits or a lower price.',
			body: 'Tap findings to build your request. Watch the seller’s face.',
			widget: W('repairAsk', {}, { on: { faucet: true, paint: true } })
		}),
		G(
			'Win the seller over.',
			'Build a request that’s fair: every big item, nothing small.',
			W('repairAsk', {}, { on: { faucet: true, paint: true, roof: true } }),
			(v) => v.big === 3 && v.small === 0,
			{ on: { roof: true, sewer: true, panel: true } },
			'A short list of real problems, backed by bids, gets taken seriously.',
			'Drop the faucet and paint. Add the sewer and panel.'
		),
		M(
			'Match your options.',
			'Tap one, then what it means.',
			[
				['Closing credit', 'You get cash and pick the contractor'],
				['Price cut', 'A lower price and a smaller loan'],
				['Seller repairs', 'Needs receipts and a re-inspection'],
				['Walk away', 'When the numbers no longer work']
			],
			'Credits are often best: you control the work.'
		),
		Q(
			'Why is a credit often better than seller repairs?',
			'',
			[
				'You choose the contractor and the quality',
				'Credits are always bigger',
				'Sellers can’t refuse a credit'
			],
			0,
			'A seller fixing a house they’re leaving will pick the cheapest option.'
		),
		Q(
			'Say your loan caps seller credits at 3%.',
			'On a $300,000 price, what’s the most the seller can credit?',
			['$9,000', '$3,000', '$30,000'],
			0,
			'3% of $300,000 is $9,000. Ask your loan officer for your loan’s limit.'
		)
	]
};

export const TERMS = {
	'investor-terms/deal-numbers': [
		L('Deal numbers', {
			prompt: 'Cash flow, cap rate, cash-on-cash and more.',
			body: 'A few numbers tell you if a deal works. Learn what each one measures.',
			widget: W('badge', { icon: 'calculator' })
		}),
		M(
			'Match the number.',
			'Tap one, then what it means.',
			[
				['NOI', 'Income minus expenses, before the mortgage'],
				['Cap rate', 'NOI divided by the price'],
				['Cash-on-cash', 'Yearly cash flow divided by cash you put in'],
				['ARV', 'What it’s worth after the rehab']
			],
			'Cap rate ignores the loan. Cash-on-cash includes it.'
		),
		G(
			'Hit a 7% cap rate.',
			'Cap rate = NOI ÷ price.',
			W('capRate', {}, { noi: 18000, price: 320000 }),
			(v) => v.cap >= 7,
			{ noi: 22500, price: 320000 },
			'$22,500 ÷ $320,000 = 7.0%.',
			'Raise NOI or lower the price.'
		),
		G(
			'Make it cash flow $300.',
			'Cash flow is what’s left after every expense and the mortgage.',
			W('cashFlow', { mortgage: 1400 }, { rent: 1800, expenses: 600 }),
			(v) => v.cashFlow >= 300,
			{ rent: 2300, expenses: 600 },
			'$2,300 − $1,400 − $600 = $300.',
			'Move rent up or costs down.'
		),
		Q(
			'You put in $45,000 and cash flow $3,600 a year.',
			'What’s your cash-on-cash return?',
			['8%', '3.6%', '12.5%'],
			0,
			'$3,600 ÷ $45,000 = 8%.'
		),
		Q(
			'$2,000 rent on a $200,000 house.',
			'Does it pass the 1% rule?',
			['Yes, exactly 1%', 'No', 'You can’t tell'],
			0,
			'$2,000 ÷ $200,000 = 1%. It’s a quick screen, not a decision.'
		)
	],

	'investor-terms/loan-terms': [
		L('Loan terms', {
			prompt: 'What your lender is talking about.',
			body: 'You’ll see these on every loan estimate.',
			widget: W('badge', { icon: 'bank' })
		}),
		M(
			'Match the term.',
			'Tap one, then what it means.',
			[
				['PITI', 'Principal, interest, taxes and insurance'],
				['LTV', 'The loan divided by the value'],
				['DTI', 'Monthly debts divided by monthly income'],
				['Points', 'Fees up front to lower the rate']
			],
			'Lenders read LTV and DTI first.'
		),
		Q(
			'A $240,000 loan on a $300,000 house.',
			'What’s the LTV?',
			['80%', '75%', '125%'],
			0,
			'$240,000 ÷ $300,000 = 80%.'
		),
		Q(
			'$2,000 of monthly debts on $6,000 of monthly income.',
			'What’s the DTI?',
			['33%', '20%', '50%'],
			0,
			'$2,000 ÷ $6,000 ≈ 33%.'
		),
		G(
			'Qualify for a DSCR loan.',
			'Get the ratio to 1.25.',
			W('dscr', {}, { income: 2000, debt: 1800 }),
			(v) => v.ratio >= 1.25,
			{ income: 2250, debt: 1800 },
			'$2,250 ÷ $1,800 = 1.25.',
			'Raise income or lower the payment.'
		),
		Q(
			'One point on a $300,000 loan costs…',
			'',
			['$3,000', '$300', '$30,000'],
			0,
			'A point is 1% of the loan amount.'
		)
	],

	'investor-terms/strategy-terms': [
		L('Strategy terms', {
			prompt: 'BRRRR, house hacking and more.',
			body: 'The names you’ll hear most, and what each one actually does.',
			widget: W('badge', { icon: 'grid' })
		}),
		M(
			'Match the strategy.',
			'Tap one, then what it means.',
			[
				['BRRRR', 'Buy, rehab, rent, refinance, repeat'],
				['House hacking', 'Live in part, rent the rest'],
				['Subject-to', 'Buy with the seller’s loan left in place'],
				['Wholesaling', 'Sell the contract to another buyer']
			],
			'Each one solves a different problem: cash, income or speed.'
		),
		S(
			'Short, mid or long?',
			'Tap a guest, then the rental type.',
			['Short-term', 'Mid-term', 'Long-term'],
			[
				['Beach weekend, 3 nights', 0],
				['Wedding guests, 2 nights', 0],
				['Travel nurse, 13 weeks', 1],
				['Corporate move, 60 days', 1],
				['Family, 12-month lease', 2],
				['Student, 12-month lease', 2]
			],
			'Short is nightly, mid is 30+ days furnished, long is a 12-month lease.'
		),
		G(
			'Get all your cash back out.',
			'BRRRR works best when the refinance returns everything you put in.',
			W('cashOut', { ltv: 75 }, { price: 150000, rehab: 40000, arv: 230000 }),
			(v) => v.leftIn <= 0,
			{ price: 130000, rehab: 40000, arv: 230000 },
			'Buy at $130,000, rehab $40,000, refinance 75% of $230,000 = $172,500. Nothing left in.',
			'The profit is made when you buy.'
		),
		Q(
			'“Value-add” means…',
			'',
			[
				'Buying a property you can improve to raise rent or value',
				'Adding a property to your list',
				'Paying above asking'
			],
			0,
			'You force the value up instead of waiting for the market.'
		)
	],

	'investor-terms/buying-and-ownership-terms': [
		L('Buying and ownership terms', {
			prompt: 'Contracts, title and closing.',
			body: 'The words from your contract and your closing table.',
			widget: W('badge', { icon: 'key' })
		}),
		M(
			'Match the term.',
			'Tap one, then what it means.',
			[
				['Earnest money', 'Your good-faith deposit'],
				['Contingency', 'A condition that lets you cancel'],
				['Lien', 'A legal claim against the property'],
				['Deed', 'The document that transfers ownership']
			],
			'Title is ownership. The deed is the paper that moves it.'
		),
		O(
			'Put the closing path in order.',
			'',
			[
				'Offer accepted',
				'Earnest money deposited',
				'Contingency periods',
				'Title search clears liens',
				'Closing costs paid',
				'Deed recorded'
			],
			'Once the deed records, the property is legally yours.'
		),
		Q(
			'The seller owes $8,000 in unpaid property taxes.',
			'What happens at closing?',
			[
				'It’s paid from the seller’s proceeds so you get clear title',
				'You take it over',
				'It disappears'
			],
			0,
			'Title companies pay off liens before ownership transfers.'
		),
		Q(
			'Which one is a tax deduction for the building’s wear?',
			'',
			['Depreciation', 'Escrow', 'Earnest money'],
			0,
			'Depreciation lets you deduct the building over 27.5 years.'
		)
	]
};
