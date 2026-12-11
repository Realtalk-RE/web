import { G, L, M, O, Q, W } from './dsl.js';

export const STRATEGIES = {
	'strategies/brrrr': [
		L('Buy, rehab, rent, refinance, repeat.', {
			prompt: 'One pile of cash can buy house after house.',
			body: 'Tap each stop on the loop. The coin is your cash. It goes in at Buy and comes back out at Refinance, ready for the next deal.',
			widget: W('loop')
		}),
		O(
			'Put the BRRRR steps in order.',
			'Then press Check to send the cash around the loop.',
			['Buy', 'Rehab', 'Rent', 'Refinance', 'Repeat'],
			'Buy below value, add value with the rehab, rent it so a lender sees income, refinance on the new value, then do it again.',
			{ scene: 'loop' }
		),
		L('The refinance is the whole trick.', {
			points: [
				'Lenders usually lend 70 to 75% of the after repair value (ARV) on a cash-out refinance.',
				'If what you spent is under that loan amount, most or all of your cash comes back.',
				'Many lenders want you to own it 6 to 12 months first. That wait is called seasoning.'
			]
		}),
		G(
			'Get all your cash back out.',
			'Find a deal where the new loan covers everything you spent.',
			W('cashOut', {}, { price: 150000, rehab: 40000, arv: 230000 }),
			(v) => v.leftIn <= 0,
			{ price: 120000, rehab: 40000, arv: 230000 },
			'Buy at $120k, spend $40k, and a 75% loan on a $230k ARV is $172.5k. You get all $160k back, plus some.',
			'Lower the price or the rehab, or push the ARV up, until the cash left in is $0.'
		),
		Q(
			'What breaks a BRRRR?',
			'You spent $200k all in. The house appraises at $220k. At 75% loan to value, what happens?',
			[
				'You get all $200k back',
				'About $35k stays stuck in the deal',
				'The lender pays you $20k profit'
			],
			1,
			'75% of $220k is $165k. $200k − $165k leaves $35k in the deal. Buying right is what makes BRRRR work.'
		),
		Q(
			'Why rent it before refinancing?',
			'',
			[
				'Lenders want to see the property earn income',
				'Tenants raise the appraisal',
				'It’s required by law'
			],
			0,
			'Investor loans, like DSCR loans, look at the rent to decide how much they’ll lend.'
		)
	],

	'strategies/long-distance-investing': [
		L('Buy where the numbers work.', {
			prompt: 'Not where you happen to live.',
			body: 'Expensive cities often don’t cash flow. Investing out of state lets you pick a market for its jobs, rents and prices.',
			widget: W('badge', { icon: 'map' })
		}),
		L('Your core four.', {
			points: [
				'Agent: finds deals and is your eyes on the ground.',
				'Lender: knows investor loans and gets you approved first.',
				'Contractor: gives honest bids and does the work.',
				'Property manager: places tenants and tells you the truth.'
			]
		}),
		M(
			'Match the team member to the job.',
			'Tap one, then its job.',
			[
				['Agent', 'Finds and checks deals'],
				['Lender', 'Gets you approved before you shop'],
				['Contractor', 'Bids and does the rehab'],
				['Property manager', 'Finds and keeps good tenants']
			],
			'Interview several of each. Judge them by what they do, not what they promise.'
		),
		G(
			'Find a market that cash flows.',
			'Same $1,400 mortgage. Get at least $200 a month left over.',
			W('cashFlow', { mortgage: 1400 }, { rent: 1700, expenses: 600 }),
			(v) => v.cashFlow >= 200,
			{ rent: 2300, expenses: 600 },
			'Rent of $2,300 with $600 of costs leaves $300 a month. Markets with strong rent for the price make this possible.',
			'Push rent up or costs down until cash flow is at least $200.'
		),
		Q(
			'Which market signal matters most?',
			'You’re picking a city from far away. What should you look for first?',
			[
				'Job and population growth',
				'A city you like to visit',
				'The cheapest houses in the country'
			],
			0,
			'People move to jobs, and renters follow. Cheap houses with no demand are cheap for a reason.'
		)
	],

	'strategies/house-hacking': [
		L('Live in it. Rent the rest.', {
			prompt: 'Your tenants help pay your mortgage.',
			body: 'Buy a 2 to 4 unit building, live in one unit, and rent the others. Owner-occupied loans let you put as little as 3.5% down with FHA.',
			widget: W('houseHack')
		}),
		G(
			'Live for free.',
			'Get the tenants to cover the whole $3,200 mortgage.',
			W('houseHack', { payment: 3200 }, { units: 2, rent: 1100 }),
			(v) => v.youPay <= 0,
			{ units: 4, rent: 1100 },
			'A fourplex with three tenants at $1,100 each brings in $3,300, more than the payment.',
			'Add units or raise the rent until “You pay” hits $0.'
		),
		Q(
			'How much down?',
			'What’s the lowest down payment on an FHA loan for a fourplex you live in?',
			['3.5%', '20%', '25%'],
			0,
			'FHA allows 3.5% down on 1 to 4 units if you live there. Investor loans usually want 20 to 25%.'
		),
		Q(
			'What’s the catch?',
			'',
			[
				'You have to live there, usually for at least a year',
				'You can’t ever sell it',
				'You can only rent to family'
			],
			0,
			'Owner-occupied loans need you to move in. After that, you can move and keep it as a rental.'
		),
		L('Other ways to house hack.', {
			points: [
				'Rent out bedrooms in a single-family home.',
				'Rent a basement or an accessory dwelling unit (ADU).',
				'Rent your place on nights you travel.'
			]
		})
	],

	'strategies/the-sneaky-rental': [
		L('Buy a home. Then do it again.', {
			prompt: 'Every year or two.',
			body: 'Buy a home you’ll live in with a low down payment. After a year, buy the next one and keep the old one as a rental.',
			widget: W('badge', { icon: 'home' })
		}),
		O(
			'Put the steps in order.',
			'',
			[
				'Buy a home with low money down',
				'Live in it for a year',
				'Buy your next home',
				'Rent out the old one',
				'Repeat'
			],
			'Each move adds a rental bought with a low down payment and a primary-residence rate.'
		),
		Q(
			'Why does this work so well?',
			'',
			[
				'Home loans have lower down payments and rates than investor loans',
				'Rentals don’t need insurance',
				'You pay no property tax'
			],
			0,
			'Owner-occupied financing is the cheapest money in real estate. You get it once a year by moving.'
		),
		Q(
			'What has to be true?',
			'',
			['You really move in and live there', 'You never refinance', 'You buy for cash'],
			0,
			'Lying about living there is mortgage fraud. Plan to really live in each home.'
		)
	],

	'strategies/section-8': [
		L('The housing authority pays most of the rent.', {
			body: 'With a Housing Choice Voucher, the local housing authority pays part of the rent straight to you. The tenant pays the rest.',
			widget: W('badge', { icon: 'shield' })
		}),
		L('How it works.', {
			points: [
				'The unit has to pass the housing authority’s inspection.',
				'The rent has to be reasonable for the area.',
				'You still screen tenants the same way you would anyone else.',
				'Payments arrive on time each month, even in a slow economy.'
			]
		}),
		Q(
			'Who pays the voucher portion?',
			'',
			['The local housing authority', 'The tenant’s employer', 'The IRS'],
			0,
			'The housing authority sends its share directly to the landlord.'
		),
		Q(
			'What do you still have to do?',
			'',
			[
				'Screen the tenant and keep the unit up to standard',
				'Nothing, it’s fully managed',
				'Let the city choose your tenant'
			],
			0,
			'You run it like any rental. You pick the tenant, and the unit must pass inspections.'
		)
	],

	'strategies/house-flipping': [
		L('Buy it, fix it, sell it.', {
			body: 'A flip makes money on the spread between what you pay plus repairs, and what it sells for. Every month you hold costs money.',
			widget: W('badge', { icon: 'wrench' })
		}),
		L('The 70% rule.', {
			body: 'A quick screen: pay no more than 70% of the after repair value, minus repairs.',
			points: [
				'Max offer = ARV × 70% − repairs',
				'The other 30% covers holding costs, selling costs and your profit.'
			]
		}),
		Q(
			'Run the 70% rule.',
			'ARV is $300,000. Repairs are $50,000. What’s your max offer?',
			['$160,000', '$210,000', '$250,000'],
			0,
			'$300,000 × 70% = $210,000. Minus $50,000 of repairs = $160,000.'
		),
		O(
			'Put the flip in order.',
			'',
			['Find a deal below value', 'Get bids and a budget', 'Close and rehab', 'List and sell'],
			'Bids before you close keep the budget honest.'
		),
		Q(
			'What eats flip profits the most?',
			'',
			['Time: holding costs every month', 'The paint color', 'Doing the work in summer'],
			0,
			'Loan interest, taxes, insurance and utilities pile up each month the flip isn’t sold.'
		)
	],

	'strategies/small-multifamily': [
		L('Two to four units, one roof.', {
			body: 'Duplexes, triplexes and fourplexes still count as residential, so you get home-style loans. Five units and up is commercial.',
			widget: W('houseHack')
		}),
		Q(
			'Where does commercial start?',
			'How many units before a building needs a commercial loan?',
			['5 or more', '2 or more', '10 or more'],
			0,
			'1 to 4 units are residential. 5 and up are commercial and valued on income.'
		),
		Q(
			'Why investors like it.',
			'',
			[
				'One vacancy doesn’t take all the rent',
				'There are no repairs',
				'Tenants pay the property tax'
			],
			0,
			'With four units, one empty unit is 25% of the rent, not 100%.'
		),
		G(
			'Check the cap rate.',
			'Find a fourplex price that gets you a 7% cap rate or better.',
			W('capRate', {}, { noi: 24000, price: 450000 }),
			(v) => v.cap >= 7,
			{ noi: 24000, price: 340000 },
			'$24,000 of NOI on a $340,000 price is a 7.1% cap rate.',
			'Lower the price or raise the NOI until the gauge reads 7% or more.'
		)
	],

	'strategies/creative-financing': [
		L('More ways to pay than a bank loan.', {
			points: [
				'Seller financing: the seller acts as the bank.',
				'Subject-to: you take over the seller’s existing loan payments.',
				'Partners and private money: someone else brings cash for a share.',
				'Lease options: rent now with the right to buy later.'
			]
		}),
		M(
			'Match each to how it works.',
			'Tap one, then its meaning.',
			[
				['Seller financing', 'The seller lends you the money'],
				['Subject-to', 'You pay the seller’s existing loan'],
				['Private money', 'An individual lends you cash'],
				['Lease option', 'Rent now, choice to buy later']
			],
			'Creative deals solve problems banks won’t. They carry legal risk, so use an attorney.'
		),
		Q(
			'What’s the big risk with subject-to?',
			'',
			[
				'The lender can call the loan due because of the due-on-sale clause',
				'The house loses value',
				'You pay a higher rate'
			],
			0,
			'Most mortgages say the loan is due when the property sells. The lender may not enforce it, but it can.'
		)
	],

	'strategies/long-term-rentals': [
		L('The classic rental.', {
			body: 'A 12-month lease, a steady tenant and rent that covers the mortgage, the expenses and leaves something over.',
			widget: W('cashFlow')
		}),
		G(
			'Make it cash flow.',
			'Get at least $250 a month left over.',
			W('cashFlow', { mortgage: 1400 }, { rent: 1800, expenses: 600 }),
			(v) => v.cashFlow >= 250,
			{ rent: 2300, expenses: 600 },
			'$2,300 of rent minus $1,400 and $600 leaves $300 a month.',
			'Move rent up or expenses down until cash flow is $250 or more.'
		),
		Q(
			'What do people forget to count?',
			'',
			['Vacancy, repairs and capital expenses', 'The mortgage', 'The rent'],
			0,
			'Roofs, water heaters and empty months are real costs. Budget for them every month.'
		)
	],

	'strategies/mid-term-rentals': [
		L('Furnished. 30 days or more.', {
			body: 'Mid-term rentals house traveling nurses, people relocating and families between homes. More rent than a lease, less work than nightly stays.',
			widget: W('badge', { icon: 'calendar' })
		}),
		Q(
			'Who rents a mid-term rental?',
			'',
			['Traveling nurses and people relocating', 'Weekend tourists', 'Students on 12-month leases'],
			0,
			'Stays of one to several months fit work assignments and moves.'
		),
		O(
			'Sort by stay length, shortest first.',
			'',
			['Short-term (nightly)', 'Mid-term (30+ days)', 'Long-term (12-month lease)'],
			'STR, then MTR, then LTR.'
		)
	],

	'strategies/short-term-rentals': [
		L('Nightly guests, hotel-style.', {
			body: 'Short-term rentals can earn the most rent, but they take the most work, furniture and rules to follow.',
			widget: W('badge', { icon: 'key' })
		}),
		L('Check before you buy.', {
			points: [
				'Is it allowed? Many cities and HOAs limit or ban short-term rentals.',
				'What do similar listings earn across the whole year, not just peak season?',
				'Who cleans, restocks and answers guests at 2 a.m.?'
			]
		}),
		Q(
			'What should you check first?',
			'',
			['Whether the city and HOA allow it', 'The paint colors', 'How many beds fit'],
			0,
			'A great deal is worthless if the city won’t issue a permit.'
		)
	],

	'strategies/commercial': [
		L('Priced on income.', {
			body: 'Commercial property is valued by its net operating income (NOI) and the cap rate buyers expect. Raise the NOI and you raise the value.',
			widget: W('capRate')
		}),
		Q(
			'Value from income.',
			'A building earns $100,000 of NOI. Buyers want a 5% cap rate. What’s it worth?',
			['$2,000,000', '$500,000', '$5,000,000'],
			0,
			'Value = NOI ÷ cap rate. $100,000 ÷ 0.05 = $2,000,000.'
		),
		Q(
			'Add $10,000 of NOI at a 5% cap.',
			'How much value did you create?',
			['$200,000', '$10,000', '$50,000'],
			0,
			'$10,000 ÷ 0.05 = $200,000. That’s why commercial investors chase NOI.'
		)
	],

	'strategies/buy-and-hold-for-equity': [
		L('Wealth you can’t see in the bank.', {
			points: [
				'Appreciation: the market raises the value.',
				'Loan paydown: tenants pay down your mortgage.',
				'Forced equity: you raise the value with work.',
				'Inflation: rent rises while a fixed payment stays the same.'
			]
		}),
		G(
			'Watch inflation work for you.',
			'Move time forward until rent is at least $3,000.',
			W('inflation', { rate: 3 }, { year: 0 }),
			(v) => v.rentNow >= 3000,
			{ year: 18 },
			'At 3% a year, $1,800 of rent passes $3,000 in about 18 years while the fixed payment stays $1,500.',
			'Slide the years forward until rent reaches $3,000.'
		),
		Q(
			'Which equity can you control?',
			'',
			['Forced equity from improvements', 'Market appreciation', 'Inflation'],
			0,
			'You can’t control the market, but you can add a bedroom, fix the roof or raise rents to market.'
		)
	]
};
