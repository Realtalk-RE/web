import { G, L, O, Q, W } from './dsl.js';

export const FINANCING = {
	'financing/conventional': [
		L('The standard home loan.', {
			body: 'Conventional loans follow Fannie Mae and Freddie Mac rules. You can buy a home you live in with as little as 3 to 5% down, and a rental with 15 to 25% down.',
			widget: W('rate')
		}),
		G(
			'Feel what the rate does.',
			'Find the rate where $2,200 a month buys at least $350,000 of house.',
			W('rate', { budget: 2200, loan: 350000 }, { rate: 8 }),
			(v) => v.buyingPower >= 350000,
			{ rate: 6.25 },
			'At about 6.25%, $2,200 a month covers principal and interest on a $350,000 loan.',
			'Slide the rate down until “$2,200/mo buys” reaches $350,000.'
		),
		Q(
			'What does PMI do?',
			'',
			[
				'Protects the lender when you put less than 20% down',
				'Insures the house against fire',
				'Pays your mortgage if you lose your job'
			],
			0,
			'Private mortgage insurance protects the lender. On conventional loans it can come off once you have enough equity.'
		)
	],

	'financing/fha-and-low-down': [
		L('Low money down, if you live there.', {
			points: [
				'FHA loans allow 3.5% down with a qualifying credit score.',
				'You can buy 1 to 4 units, as long as you live in one.',
				'FHA charges mortgage insurance (MIP), up front and monthly.'
			],
			widget: W('houseHack')
		}),
		Q(
			'Minimum down on FHA?',
			'',
			['3.5%', '10%', '20%'],
			0,
			'3.5% down is FHA’s headline feature, which is why house hackers love it.'
		),
		Q(
			'Can you buy a fourplex with FHA?',
			'',
			['Yes, if you live in one unit', 'No, FHA is single-family only', 'Only with 25% down'],
			0,
			'FHA covers 1 to 4 units as long as one is your home.'
		)
	],

	'financing/va-loans': [
		L('Earned by service.', {
			body: 'VA loans are for eligible veterans, service members and some surviving spouses. They allow zero down and have no monthly mortgage insurance.',
			widget: W('badge', { icon: 'shield' })
		}),
		Q(
			'What’s the down payment on a VA loan?',
			'',
			['As little as 0%', '3.5%', '20%'],
			0,
			'Zero down is possible. There’s usually a one-time funding fee instead of monthly mortgage insurance.'
		),
		Q(
			'Can a VA buyer house hack?',
			'',
			['Yes, on 1 to 4 units they live in', 'No, single-family only', 'Only after 10 years'],
			0,
			'VA loans cover 1 to 4 units if the buyer lives there.'
		)
	],

	'financing/second-home-loans': [
		L('For a home you visit.', {
			body: 'Second-home loans need less down than investor loans, often 10%. The home has to be for your own use, and lenders limit renting it out.',
			widget: W('badge', { icon: 'home' })
		}),
		Q(
			'Typical down payment?',
			'About how much down does a conventional second-home loan need?',
			['About 10%', '0%', '50%'],
			0,
			'Around 10% is common, less than the 15 to 25% investor loans ask for.'
		),
		Q(
			'What’s a second-home loan for?',
			'',
			['A home you use yourself part of the year', 'A full-time rental', 'A fix-and-flip'],
			0,
			'If it’s really a rental, you need an investment property loan.'
		)
	],

	'financing/dscr': [
		L('The property qualifies, not your paycheck.', {
			body: 'A DSCR loan looks at the rent compared to the payment. Debt service coverage ratio = property income ÷ debt payment.',
			widget: W('dscr')
		}),
		G(
			'Tip the scale.',
			'Most lenders want a DSCR of 1.25 or more. Get there.',
			W('dscr', { target: 1.25 }, { income: 2100, debt: 1900 }),
			(v) => v.ratio >= 1.25,
			{ income: 2400, debt: 1900 },
			'$2,400 of income on a $1,900 payment is a 1.26 DSCR.',
			'Raise the income or lower the payment until the ratio reads 1.25.'
		),
		Q(
			'What does a 1.0 DSCR mean?',
			'',
			['Rent exactly covers the payment', 'The property loses money', 'You owe nothing'],
			0,
			'1.0 means break-even. Lenders want a cushion above it.'
		)
	],

	'financing/hard-and-private-money': [
		L('Fast, short and expensive.', {
			points: [
				'Hard money lenders fund flips and BRRRRs quickly based on the deal.',
				'Rates and points are higher than a bank loan.',
				'Terms are short, often 6 to 18 months. Plan your exit.',
				'Private money comes from individuals and is as flexible as you two agree.'
			]
		}),
		Q(
			'When does hard money make sense?',
			'',
			[
				'A short project with a clear exit, like a flip or refinance',
				'A 30-year rental hold',
				'Buying your own home'
			],
			0,
			'It’s a bridge. Use it to buy and fix, then sell or refinance out.'
		),
		Q(
			'What do hard money lenders care about most?',
			'',
			['The deal and its after repair value', 'Your W-2 history', 'Your favorite neighborhood'],
			0,
			'They lend on the property. A strong deal gets better terms.'
		)
	],

	'financing/heloc': [
		L('Borrow against what you own.', {
			body: 'A home equity line of credit lets you draw cash against your home’s equity, pay it back, and draw again.',
			points: [
				'Rates usually float with short-term rates.',
				'Investors use it for down payments and rehabs.',
				'Your home secures it, so use it carefully.'
			]
		}),
		Q(
			'What backs a HELOC?',
			'',
			['Your home', 'Your car', 'Nothing, it’s unsecured'],
			0,
			'Miss payments and the lender can come after the home. Borrow with a plan to pay it back.'
		),
		Q(
			'What happens to a HELOC when the Fed raises rates?',
			'',
			['The rate usually goes up', 'Nothing, it’s fixed', 'The balance is forgiven'],
			0,
			'Most HELOCs float with the prime rate, which follows the Fed.'
		)
	],

	'financing/refinancing': [
		L('Swap your loan for a new one.', {
			points: [
				'Rate-and-term: get a better rate or term.',
				'Cash-out: borrow more against the new value and take the difference.'
			],
			widget: W('cashOut')
		}),
		G(
			'Pull cash out.',
			'Get the new loan to cover what you spent.',
			W('cashOut', { ltv: 75 }, { price: 160000, rehab: 50000, arv: 240000 }),
			(v) => v.leftIn <= 0,
			{ price: 160000, rehab: 50000, arv: 280000 },
			'At a $280,000 value, 75% is $210,000, exactly what you put in.',
			'Raise the after repair value or lower the cost until nothing is left in.'
		),
		Q(
			'When is a rate refinance worth it?',
			'',
			[
				'When the monthly savings pay back the closing costs in time',
				'Any time rates drop at all',
				'Never'
			],
			0,
			'Divide closing costs by monthly savings to find the break-even month.'
		)
	],

	'financing/commercial-loans': [
		L('Loans on the building’s income.', {
			points: [
				'Used for 5+ units and commercial property.',
				'Shorter terms, often 5 to 10 years, with a balloon at the end.',
				'Lenders look hard at NOI and DSCR.',
				'Portfolio loans are kept by a local bank and can bend the rules.'
			]
		}),
		Q(
			'What do commercial lenders look at most?',
			'',
			['The property’s NOI and DSCR', 'Your favorite color', 'The listing photos'],
			0,
			'The building has to carry its own debt.'
		),
		Q(
			'What’s a balloon payment?',
			'',
			[
				'The loan balance comes due before it’s paid off',
				'A rate that floats',
				'A bonus for paying early'
			],
			0,
			'Plan to sell or refinance before the balloon date.'
		)
	],

	'financing/seller-financing': [
		L('The seller is the bank.', {
			body: 'The seller carries a note and you pay them monthly. Terms like rate, down payment and length are whatever you both agree to.',
			widget: W('badge', { icon: 'key' })
		}),
		O(
			'Put the deal in order.',
			'',
			[
				'Agree on price and terms',
				'Sign the note and deed of trust',
				'Close with a title company',
				'Pay the seller monthly'
			],
			'Use an attorney and a loan servicer so both sides are protected.'
		),
		Q(
			'Who benefits from seller financing?',
			'',
			[
				'Both: the seller earns interest, the buyer gets flexible terms',
				'Only the seller',
				'Only the bank'
			],
			0,
			'Sellers with paid-off homes often like the steady income and spreading out taxes.'
		)
	]
};

export const NEGOTIATING = {
	'negotiating/making-the-offer': [
		L('Price is only one lever.', {
			points: ['Price', 'Closing date', 'Earnest money', 'Contingencies', 'Who pays which costs'],
			widget: W('badge', { icon: 'chat' })
		}),
		Q(
			'Seller needs to move fast.',
			'Which offer is most likely to win?',
			[
				'A quick close with fewer contingencies',
				'The lowest price with a 90-day close',
				'A long list of repair requests'
			],
			0,
			'Solve the seller’s problem and you can often win without the highest price.'
		),
		Q(
			'Where should your offer start?',
			'',
			[
				'From your numbers: the most the deal can pay',
				'From the list price',
				'From what your friend paid'
			],
			0,
			'Run the numbers first. Your max offer comes from the deal, not the asking price.'
		)
	],

	'negotiating/after-the-inspection': [
		L('Ask for what matters.', {
			body: 'Use the inspection to negotiate safety, systems and big-ticket items. Skip the cosmetic list.',
			widget: W('house', { interactive: false })
		}),
		Q(
			'Which is worth asking for?',
			'',
			['A roof near the end of its life', 'Paint colors you don’t like', 'A loose cabinet handle'],
			0,
			'Big systems cost real money. Small fixes make you look picky.'
		),
		Q(
			'Credit or repair?',
			'Which is usually better for the buyer?',
			[
				'A credit at closing, so you control the work',
				'Letting the seller hire the cheapest contractor',
				'Neither'
			],
			0,
			'With a credit, you choose the contractor and the quality.'
		)
	],

	'negotiating/seller-concessions': [
		L('Money from the seller at closing.', {
			body: 'Sellers can pay part of your closing costs or buy down your rate. Loans limit how much.',
			widget: W('rate')
		}),
		Q(
			'Who can pay your closing costs?',
			'',
			['The seller, up to your loan’s limit', 'Only you', 'The appraiser'],
			0,
			'Each loan type caps seller credits as a percent of the price.'
		),
		Q(
			'What’s a rate buydown?',
			'',
			[
				'Paying points up front to lower the interest rate',
				'Lowering the price',
				'Skipping the appraisal'
			],
			0,
			'A seller-paid buydown can lower your payment more than the same dollars off the price.'
		)
	],

	'negotiating/off-market-sellers': [
		L('Listen first.', {
			body: 'Off-market sellers often have a problem: an inherited house, a move, repairs they can’t afford. Find the problem and solve it.',
			widget: W('badge', { icon: 'chat' })
		}),
		O(
			'Order the conversation.',
			'',
			[
				'Build rapport',
				'Learn their situation',
				'Find what they need',
				'Make an offer that solves it'
			],
			'People sell to people who understand them.'
		),
		Q(
			'What matters most to many off-market sellers?',
			'',
			['Certainty and an easy process', 'The fanciest offer letter', 'Your company logo'],
			0,
			'A sure close and no hassle often beat a slightly higher price.'
		)
	],

	'negotiating/working-with-agents': [
		L('Make agents want to call you.', {
			points: [
				'Be pre-approved and clear about what you buy.',
				'Respond fast.',
				'Close when you say you will.'
			]
		}),
		Q(
			'What should you have before calling agents?',
			'',
			['A pre-approval and a clear buy box', 'An LLC', 'A finished rehab'],
			0,
			'Agents prioritize buyers who can actually close.'
		),
		Q(
			'What makes an agent bring you deals first?',
			'',
			[
				'You close reliably and make their job easy',
				'You make many low offers and back out',
				'You ask for discounts on their fee'
			],
			0,
			'Agents get paid when deals close. Be the buyer who closes.'
		)
	],

	'negotiating/contractor-bids': [
		L('Compare like with like.', {
			points: [
				'Write one scope of work.',
				'Get at least three bids on it.',
				'Pay by milestone, not up front.'
			]
		}),
		O(
			'Put it in order.',
			'',
			[
				'Write the scope',
				'Get three bids',
				'Check licenses and references',
				'Sign and pay by milestone'
			],
			'A written scope makes bids comparable and protects you.'
		),
		Q(
			'How should you pay a contractor?',
			'',
			['In draws as work is finished', 'All up front', 'In cash with no contract'],
			0,
			'Milestone payments keep everyone motivated and protect your money.'
		)
	],

	'negotiating/lender-terms': [
		L('Rates aren’t the only term.', {
			points: ['Points and fees', 'Prepayment penalties', 'Rate lock length', 'Reserves required'],
			widget: W('rate')
		}),
		Q(
			'What’s a prepayment penalty?',
			'',
			['A fee for paying the loan off early', 'A late fee', 'A fee to lock your rate'],
			0,
			'Common on investor and DSCR loans. Know it before you plan to sell or refinance.'
		),
		Q(
			'Two loans, same rate.',
			'Which costs less?',
			[
				'The one with fewer points and fees',
				'The one with a prepayment penalty',
				'They always cost the same'
			],
			0,
			'Compare the Loan Estimates line by line, not just the rate.'
		)
	],

	'negotiating/appraisal-gaps': [
		L('When the appraisal comes in low.', {
			body: 'The lender lends on the lower of price or appraisal. The gap has to be covered by you, the seller, or a new price.',
			points: [
				'Ask the seller to lower the price.',
				'Split the gap.',
				'Challenge the appraisal with better comps.',
				'Walk away if your contingency allows.'
			]
		}),
		Q(
			'Which can close an appraisal gap?',
			'',
			[
				'The seller lowers the price',
				'The lender ignores the appraisal',
				'The inspector signs off'
			],
			0,
			'Price cuts, splitting the gap or bringing more cash are the usual fixes.'
		),
		Q(
			'Price $400k. Appraisal $380k.',
			'With 20% down on the appraised value, what’s the most the lender will lend?',
			['$304,000', '$320,000', '$380,000'],
			0,
			'80% of $380,000 is $304,000. The $20,000 gap is on you unless you negotiate.'
		)
	]
};
