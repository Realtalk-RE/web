import { G, L, M, O, Q, S, W } from './dsl.js';

export const PORTFOLIO = {
	'portfolio-architecture/start-with-the-end': [
		L('Start with the end in mind', {
			prompt: 'What is the portfolio for?',
			body: 'Slide the years. Each step adds a property, and the cash flow climbs toward a freedom number of $7,000 a month.',
			widget: W('ladder', { goal: 7000 })
		}),
		Q(
			'What do you decide first?',
			'',
			[
				'Your freedom number, timeline and how hands-on you want to be',
				'Which city to buy in',
				'Which strategy is trending'
			],
			0,
			'The goal picks the strategy, not the other way around.'
		),
		G(
			'Reach your freedom number.',
			'Slide to the first year cash flow covers $7,000 a month.',
			W('ladder', { goal: 7000 }, { year: 0 }),
			(v) => v.cashFlow >= 7000 && v.year === 9,
			{ year: 9 },
			'Year 9: the 1031 trade into a bigger building gets you there.',
			'Watch for the year two small houses become one building.'
		),
		M(
			'Match your strength.',
			'Tap one, then how it helps.',
			[
				['Time', 'Self-manage and do the legwork'],
				['Capital', 'Bigger down payments, cash offers'],
				['Income', 'Qualify for more loans'],
				['Skills', 'Rehab and force equity']
			],
			'Build the plan around what you have most of.'
		)
	],

	'portfolio-architecture/give-every-property-a-job': [
		L('Give every property a job', {
			prompt: 'Equity, cash flow or tax shelter.',
			body: 'A rental with little cash flow can still pay well. Slide appreciation and watch the total return.',
			widget: W('returns', {}, { cashFlow: 1200, appreciation: 0 })
		}),
		S(
			'What’s its job?',
			'Tap a property, then its job.',
			['Equity builder', 'Cash flow', 'Tax shelter'],
			[
				['Bought 20% below value in a growing suburb', 0],
				['New build in a hot market, thin cash flow', 0],
				['Fourplex paying $1,100 a month', 1],
				['Paid-off duplex', 1],
				['Short-term rental with a cost seg study', 2],
				['Big building with bonus depreciation', 2]
			],
			'Most properties do one or two jobs well, not all of them.'
		),
		G(
			'Find a 20% return.',
			'Keep cash flow at $1,200 a year. Raise appreciation.',
			W('returns', {}, { cashFlow: 1200, appreciation: 0 }),
			(v) => v.roi >= 20,
			{ cashFlow: 1200, appreciation: 1.5 },
			'At 1.5% appreciation: $1,200 + $4,500 + $4,000 + $2,500 = $12,200 on $60,000, about 20%.',
			'Small appreciation on a big asset adds up.'
		),
		Q(
			'A BRRRR that hands your cash back for the next deal.',
			'What’s its job?',
			['Capital recycler', 'Lifestyle asset', 'Tax shelter'],
			0,
			'Its main job is to free your money for the next property.'
		)
	],

	'portfolio-architecture/phases': [
		L('The phases of a portfolio', {
			prompt: 'Build, grow, reposition, protect.',
			body: 'Slide the years and watch the phase change. Early buys look different from what you hold late.',
			widget: W('ladder')
		}),
		O(
			'Put the phases in order.',
			'',
			['Foundation', 'Build', 'Grow', 'Reposition', 'Protect'],
			'Savings first, then low-money-down buys, then growth, then trade up and protect it.'
		),
		M(
			'Match the phase.',
			'Tap one, then what you do in it.',
			[
				['Foundation', 'Savings, income and credit'],
				['Build', 'House hacks and sneaky rentals'],
				['Reposition', '1031 into more cash flow'],
				['Protect', 'Reserves, insurance, estate plan']
			],
			'Each phase sets up the next one.'
		),
		G(
			'Find the trade-up.',
			'Slide to the year you reposition: two small houses become one bigger building.',
			W('ladder', {}, { year: 0 }),
			(v) => v.phase === 'Reposition',
			{ year: 9 },
			'Year 9: the house hack and the sneaky rental are exchanged into a fourplex-sized building, tax deferred.',
			'Watch the first two houses disappear.'
		)
	],

	'portfolio-architecture/balance-and-risk': [
		L('Balance and risk', {
			prompt: 'Don’t build a house of cards.',
			body: 'One vacancy, one repair or one rate change shouldn’t knock it over. Reserves come first.',
			widget: W('reserves')
		}),
		S(
			'Guardrail or risk?',
			'Tap one, then where it goes.',
			['Guardrail', 'Risk'],
			[
				['Six months of reserves per door', 0],
				['An umbrella policy', 0],
				['A mix of long- and mid-term rentals', 0],
				['Every loan adjusts the same year', 1],
				['All rentals in one city with a pending STR ban', 1],
				['Cash-out refinance to 80% on every door', 1]
			],
			'Spread out markets, strategies and loan dates.'
		),
		Q(
			'A furnace dies and a unit sits empty for two months.',
			'What keeps it from hurting the rest?',
			['Reserves set aside for that property', 'A bigger loan', 'Raising every rent'],
			0,
			'Reserves turn a crisis into an expense.'
		),
		Q(
			'What should you track across every loan?',
			'',
			['When each one adjusts or comes due', 'Only the rates', 'The lender’s name'],
			0,
			'Balloons and adjustments landing together can force a sale.'
		)
	],

	'portfolio-architecture/review-and-prune': [
		L('Review and prune every year', {
			prompt: 'Keep what works, change what doesn’t.',
			body: 'Once a year, hold every property up against its job.',
			widget: W('badge', { icon: 'refresh' })
		}),
		O(
			'Put the yearly review in order.',
			'',
			[
				'Pull each property’s numbers',
				'Compare it to its job',
				'Check how hard the equity works',
				'Count the hours it takes',
				'Keep, refinance, sell or exchange'
			],
			'Decisions come last, after the numbers.'
		),
		S(
			'Keep it or change it?',
			'Tap one, then your call.',
			['Keep', 'Change'],
			[
				['Duplex beating its cash flow goal', 0],
				['Fourplex paying $1,100 a month', 0],
				['Condo losing $120 a month', 1],
				['$400k of equity earning 2%', 1],
				['Cabin taking 20 hours a month', 1]
			],
			'Change can mean refinance, sell, exchange or hire help.'
		),
		Q(
			'$400,000 of equity and $8,000 a year of cash flow.',
			'What’s the return on that equity?',
			['2%', '8%', '20%'],
			0,
			'$8,000 ÷ $400,000 = 2%. That equity could work harder somewhere else.'
		)
	]
};
