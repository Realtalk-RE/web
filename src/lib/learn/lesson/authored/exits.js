import { G, L, M, Q, S, W } from './dsl.js';

export const EXITS = {
	'exit-strategies/keep-and-hold': [
		L('Keep and hold', {
			prompt: 'The default exit is not exiting.',
			body: 'Holding lets cash flow, loan paydown, tax savings and appreciation keep stacking.',
			widget: W('returns')
		}),
		G(
			'Find a 25% year.',
			'Hold through a growing market. Reach a 25% return on your cash.',
			W('returns', {}, { cashFlow: 1200, appreciation: 0 }),
			(v) => v.roi >= 25,
			{ cashFlow: 2400, appreciation: 3 },
			'Steady cash flow plus 3% appreciation passes 25% without selling anything.',
			'Raise cash flow and appreciation.'
		),
		S(
			'Hold or rethink?',
			'',
			['Good reason to hold', 'Time to rethink'],
			[
				['It cash flows', 0],
				['The market is growing', 0],
				['You don’t need the equity', 0],
				['It loses money every month', 1],
				['A far better deal needs the cash', 1]
			],
			'Re-check every year with the Sell or Keep calculator.'
		),
		Q(
			'How often should you re-check a hold?',
			'',
			['Every year', 'Never', 'Only when it’s vacant'],
			0,
			'Markets and your goals change.'
		)
	],

	'exit-strategies/refinance': [
		L('Cash-out refinance', {
			prompt: 'Cash without selling.',
			body: 'A new, bigger loan turns equity into cash, and loan money isn’t taxed.',
			widget: W('cashOut')
		}),
		G(
			'Pull equity without overreaching.',
			'Make the refinance cover what you spent.',
			W('cashOut', {}, { price: 180000, rehab: 30000, arv: 240000 }),
			(v) => v.leftIn <= 0,
			{ price: 180000, rehab: 30000, arv: 280000 },
			'75% of $280,000 is $210,000, all of what you put in.',
			'Raise the value or lower your costs.'
		),
		G(
			'Now check the payment.',
			'The bigger loan costs more. Keep cash flow at $100 or more with a $1,500 payment.',
			W('cashFlow', { mortgage: 1500 }, { rent: 1800, expenses: 500 }),
			(v) => v.cashFlow >= 100,
			{ rent: 2100, expenses: 500 },
			'If the new payment kills cash flow, the refinance cost you more than it gave.',
			'Raise rent or cut costs.'
		),
		Q(
			'What do you check before you refinance?',
			'',
			['Seasoning rules and closing costs', 'Your tenant’s birthday', 'Nothing'],
			0,
			'Some lenders need you to own it 6 to 12 months first.'
		)
	],

	'exit-strategies/sell': [
		L('Selling', {
			prompt: 'Equity becomes cash, and taxes come due.',
			body: 'Capital gains on the profit, and recapture on the depreciation you took.',
			widget: W('saleTax')
		}),
		G(
			'Watch the tax grow.',
			'With $60,000 of depreciation, find the value where taxes reach $60,000.',
			W('saleTax', {}, { price: 350000, depreciation: 60000, mode: 'sell' }),
			(v) => v.tax >= 60000 && v.depreciation === 60000,
			{ price: 550000, depreciation: 60000, mode: 'sell' },
			'At $550,000, $45,000 of capital gains tax plus $15,000 of recapture.',
			'Raise the value and leave depreciation at $60,000.'
		),
		Q(
			'Held 10 months.',
			'Do long-term capital gains rates apply?',
			['No: you need more than a year', 'Yes', 'Only in Texas'],
			0,
			'Hold more than a year for long-term rates.'
		),
		Q(
			'Before you list…',
			'',
			[
				'Estimate the tax with your CPA and compare to keeping or exchanging',
				'Lower the price',
				'Stop paying the mortgage'
			],
			0,
			'Compare the after-tax cash, not the sale price.'
		)
	],

	'exit-strategies/1031-into-something-better': [
		L('1031 into something better', {
			prompt: 'Trade up without the tax bill.',
			body: 'Same 45 and 180 day clocks as the Taxes lesson.',
			widget: W('exchange1031')
		}),
		M(
			'Match the upgrade.',
			'Tap the move, then why.',
			[
				['Five houses into one building', 'One roof, one manager'],
				['Slow market into a growing one', 'Better appreciation'],
				['A hands-on rental into a net lease', 'Less management'],
				['A small duplex into a 12-unit', 'More cash flow']
			],
			'You defer the tax and keep all your equity working.'
		),
		G(
			'Name your replacements in time.',
			'Slide to the last day you can identify properties.',
			W('exchange1031', {}, { day: 10 }),
			(v) => v.day === 45,
			{ day: 45 },
			'Day 45 to identify, day 180 to close.',
			'The first deadline.'
		),
		Q(
			'You buy a cheaper property and keep $40,000.',
			'What happens?',
			['The $40,000 is taxed as boot', 'It’s all tax-free', 'The exchange is void'],
			0,
			'Buy equal or greater value and reinvest all the cash to defer it all.'
		)
	],

	'exit-strategies/change-the-use': [
		L('Change how it’s used', {
			prompt: 'Same house, new strategy.',
			body: 'Compare a long-term rental with nightly guests.',
			widget: W('useCompare')
		}),
		G(
			'Make short-term worth it.',
			'Beat the long-term rental by $500 a month after costs.',
			W('useCompare', {}, { nightly: 150, occupancy: 50 }),
			(v) => v.lead >= 500,
			{ nightly: 200, occupancy: 75 },
			'$200 a night at 75% booked beats it, but cleaning, supplies and furniture eat 35% or more.',
			'Raise the nightly rate or nights booked.'
		),
		S(
			'Which way?',
			'',
			['Switch to short-term', 'Switch back to long-term'],
			[
				['Strong tourist demand', 0],
				['You want more income per night', 0],
				['The city bans short-term rentals', 1],
				['Bookings dry up', 1]
			],
			'Rules and demand change. The house doesn’t have to.'
		),
		Q(
			'Your old home becomes a rental.',
			'Which strategy is that?',
			['The sneaky rental', 'BRRRR', 'Wholesaling'],
			0,
			'Live in it, move, keep it.'
		)
	],

	'exit-strategies/seller-financing-your-sale': [
		L('Seller-finance your sale', {
			prompt: 'Become the bank.',
			body: 'The buyer pays you every month instead of a lender.',
			widget: W('note')
		}),
		G(
			'Earn $1,800 a month.',
			'On a $300,000 sale, set the down payment and rate.',
			W('note', {}, { down: 10, rate: 6 }),
			(v) => v.payment >= 1800,
			{ down: 10, rate: 7.5 },
			'At 7.5% with 10% down, the buyer pays you about $1,888 a month.',
			'Charge a higher rate or take less down.'
		),
		S(
			'Plus or watch out?',
			'',
			['Upside', 'Watch out'],
			[
				['You earn interest', 0],
				['More buyers can say yes', 0],
				['Tax on the gain spreads out', 0],
				['Your mortgage’s due-on-sale clause', 1],
				['A buyer who stops paying', 1]
			],
			'Use an attorney and a loan servicer, and screen the buyer like a lender would.'
		),
		Q(
			'Who should collect the payments?',
			'',
			['A loan servicer', 'Your cousin', 'Nobody'],
			0,
			'A servicer keeps records and handles the rules.'
		)
	],

	'exit-strategies/pass-it-on': [
		L('Pass it on', {
			prompt: 'The stepped-up basis.',
			body: 'Heirs usually inherit at today’s value, which can wipe out the built-in gain.',
			widget: W('saleTax', { choose: true })
		}),
		G(
			'Erase the tax.',
			'Same property, same value. Choose the path with no tax.',
			W('saleTax', { choose: true }, { price: 600000, depreciation: 80000, mode: 'sell' }),
			(v) => v.mode === 'inherit',
			{ price: 600000, depreciation: 80000, mode: 'inherit' },
			'Selling owes $72,500 here. Heirs inheriting it start fresh at $600,000.',
			'Switch who ends up with it.'
		),
		Q(
			'Who should you talk to?',
			'',
			['An estate attorney', 'Your tenant', 'A home inspector'],
			0,
			'Trusts and how titles are held change how it passes.'
		),
		Q(
			'What helps your heirs most?',
			'',
			[
				'Good records of what you own and how it runs',
				'A safe full of cash',
				'Nothing written down'
			],
			0,
			'They need to know what they’re inheriting.'
		)
	]
};
