import { G, L, M, O, Q, S, W } from './dsl.js';

export const ECONOMICS = {
	'economics/fiat-currency': [
		L('Fiat money', {
			prompt: 'Why is a dollar worth anything?',
			body: 'Not gold. A government says it’s legal tender, and people trust it. Add dollars and watch the grocery basket.',
			widget: W('money', { showVelocity: false })
		}),
		G(
			'Make groceries cost $150.',
			'The economy makes the same amount of stuff. How many dollars does it take?',
			W('money', { showVelocity: false }, { supply: 20, velocity: 1.5 }),
			(v) => v.basket >= 150,
			{ supply: 30, velocity: 1.5 },
			'50% more dollars chasing the same goods: each dollar buys less. That’s inflation.',
			'Add dollars.'
		),
		Q(
			'Who creates dollars?',
			'',
			['The Fed and banks, when they make loans', 'Only the U.S. Mint', 'Gold miners'],
			0,
			'Banks create money when they lend. There’s no fixed limit tied to gold.'
		),
		Q(
			'Dollars lose buying power. What tends to happen to a house’s price in dollars?',
			'',
			['It rises', 'It falls', 'It stays fixed'],
			0,
			'Real estate is a hard asset. Its price in dollars tends to rise as dollars buy less.'
		)
	],

	'economics/leaving-the-gold-standard': [
		L('Leaving the gold standard', {
			prompt: 'A dollar used to mean gold.',
			body: 'Each dollar could be traded for a set amount of gold. That capped how much money could be printed.',
			widget: W('badge', { icon: 'bank' })
		}),
		O(
			'Put the history in order.',
			'',
			[
				'The dollar trades for gold',
				'1933: Americans can no longer trade dollars for gold',
				'Bretton Woods: foreign governments still can',
				'1971: Nixon ends the gold link'
			],
			'Since 1971 the dollar has been pure fiat money.'
		),
		S(
			'Gold or fiat?',
			'Sort each trait.',
			['Gold standard', 'Fiat money'],
			[
				['Money supply capped by gold', 0],
				['Hard to fight a recession', 0],
				['Flexible in a crisis', 1],
				['Risk of inflation if overprinted', 1]
			],
			'The trade-off: gold gives limits, fiat gives flexibility.'
		),
		Q(
			'Why did governments leave gold?',
			'',
			[
				'It limited their response to recessions, wars and bank crises',
				'Gold ran out',
				'It was illegal'
			],
			0,
			'Fiat money lets the money supply grow when it needs to. The cost is inflation risk.'
		)
	],

	'economics/inflation-and-real-estate': [
		L('Inflation and real estate', {
			prompt: 'Debt shrinks. Rent grows.',
			body: 'Slide time forward. The dollar buys less, rent rises, and a fixed mortgage payment stays put.',
			widget: W('inflation')
		}),
		G(
			'Find when rent hits $2,400.',
			'Rent starts at $1,800 and grows with 3% inflation.',
			W('inflation', {}, { year: 0 }),
			(v) => v.rentNow >= 2400,
			{ year: 10 },
			'About 10 years. The mortgage payment hasn’t moved at all.',
			'Slide time forward.'
		),
		G(
			'Find when a dollar buys half.',
			'At 3% inflation, when is a dollar worth 50 cents?',
			W('inflation', {}, { year: 5 }),
			(v) => v.dollar <= 0.5,
			{ year: 24 },
			'About 24 years. Your fixed debt is paid back with cheaper dollars.',
			'Keep sliding.'
		),
		S(
			'Help or hurt?',
			'How does inflation hit an owner?',
			['Helps', 'Hurts'],
			[
				['Rents rise', 0],
				['Rebuilding costs rise', 0],
				['A fixed payment gets lighter', 0],
				['Insurance and taxes rise', 1],
				['Rates go up for buyers', 1]
			],
			'Owners with fixed-rate debt usually come out ahead, but expenses rise too.'
		)
	],

	'economics/gdp': [
		L('GDP', {
			prompt: 'Is the economy growing?',
			body: 'Gross domestic product is everything the country makes. Inflation can make it look bigger than it is.',
			widget: W('gdp')
		}),
		G(
			'Find a hidden shrink.',
			'Set nominal GDP growing, but the real economy shrinking.',
			W('gdp', {}, { nominal: 5, inflation: 3 }),
			(v) => v.real < 0 && v.nominal > 0,
			{ nominal: 2, inflation: 3 },
			'2% nominal growth with 3% inflation is −1% real. Real GDP is what counts.',
			'Push inflation above nominal growth.'
		),
		M(
			'Match the piece of GDP.',
			'Tap one, then what it means.',
			[
				['Consumer spending', 'The biggest piece'],
				['Business investment', 'Includes new homes'],
				['Government spending', 'Roads, schools, defense'],
				['Net exports', 'Exports minus imports']
			],
			'Housing touches all of it: building, renovating and everything people buy when they move.'
		),
		Q(
			'Real GDP falls for a sustained stretch.',
			'What does that usually signal?',
			['A recession', 'A housing boom', 'Lower inflation for sure'],
			0,
			'A sustained drop in real output is the classic recession signal.'
		)
	],

	'economics/economy-and-property-values': [
		L('What drives home values', {
			prompt: 'Values follow what people can pay.',
			body: 'That comes from local jobs, incomes and population. Grow the jobs and watch the town fill up.',
			widget: W('jobs')
		}),
		G(
			'Fill the town.',
			'Get vacancy to 4% or lower.',
			W('jobs', {}, { jobs: 0 }),
			(v) => v.vacancy <= 4,
			{ jobs: 3 },
			'Strong job growth pulls people in. Homes fill and rents rise.',
			'Raise local job growth.'
		),
		S(
			'More demand or more supply?',
			'Sort each one.',
			['Adds demand', 'Adds supply'],
			[
				['Job growth', 0],
				['Wage growth', 0],
				['Population growth', 0],
				['New building permits', 1],
				['Owners listing homes', 1]
			],
			'Prices settle where demand meets supply.'
		),
		Q(
			'National GDP is strong.',
			'Is every local market strong?',
			['No: real estate is local', 'Yes, always', 'Only in big cities'],
			0,
			'A strong national economy can hide weak markets. Compare cities in the Markets subject.'
		)
	],

	'economics/interest-rates-and-the-fed': [
		L('Rates and buying power', {
			prompt: 'Rates decide how much house a buyer can afford.',
			body: 'Slide the rate and watch buying power move.',
			widget: W('rate')
		}),
		G(
			'Rates and buying power.',
			'Find a rate where $2,200 a month buys $400,000 or more.',
			W('rate', { budget: 2200 }, { rate: 7 }),
			(v) => v.buyingPower >= 400000,
			{ rate: 5 },
			'At 5%, $2,200 covers principal and interest on about $410,000.',
			'Lower the rate.'
		),
		G(
			'Build a 6% mortgage.',
			'Lenders keep a 2.6% spread. What 10-year yield gets the mortgage to 6%?',
			W('chain', {}, { tenYear: 4.2, spread: 2.6 }),
			(v) => v.mortgage <= 6 && v.spread >= 2.6,
			{ tenYear: 3.4, spread: 2.6 },
			'Mortgages track the 10-year Treasury plus a spread, not the Fed’s rate.',
			'Lower the 10-year yield and leave the spread.'
		),
		Q(
			'The lock-in effect.',
			'Owners with 3% mortgages don’t want to sell. What happens to inventory?',
			['It stays tight', 'It floods the market', 'Nothing'],
			0,
			'Low-rate owners stay put, so fewer homes get listed.'
		)
	],

	'economics/money-supply-and-velocity': [
		L('Money supply and velocity', {
			prompt: 'MV = PQ.',
			body: 'Money times how often it’s spent equals prices times output. Try both sliders.',
			widget: W('money')
		}),
		G(
			'Money that sits still.',
			'Grow the money supply to $30T but keep groceries at $100.',
			W('money', {}, { supply: 20, velocity: 1.5 }),
			(v) => v.basket === 100 && v.supply >= 30,
			{ supply: 30, velocity: 1 },
			'If new money sits in savings, velocity falls and prices barely move. When it starts moving, inflation can follow.',
			'Raise the supply, then lower velocity.'
		),
		M(
			'Match the term.',
			'',
			[
				['M2', 'Cash, checking and savings'],
				['Velocity', 'How often a dollar is spent'],
				['MV = PQ', 'Money × velocity = prices × output'],
				['High velocity', 'Dollars change hands fast']
			],
			'Watch both: a big money supply with rising velocity is a common setup for inflation.'
		),
		Q(
			'A big money supply starts moving fast.',
			'What often follows for rents?',
			['They rise', 'They fall', 'Nothing'],
			0,
			'More dollars changing hands quickly pushes prices and rents up.'
		)
	],

	'economics/housing-supply-and-demand': [
		L('Supply and demand', {
			body: 'Move buyers and homes. Where the lines cross sets the price.',
			widget: W('supplyDemand')
		}),
		G(
			'Push prices up.',
			'Make the price rise at least $20k.',
			W('supplyDemand', {}, { demand: 0, supply: 0 }),
			(v) => v.price >= 320,
			{ demand: 6, supply: -2 },
			'More buyers and fewer homes push prices up.',
			'Add buyers or remove homes for sale.'
		),
		S(
			'Seller’s or buyer’s market?',
			'',
			['Favors sellers', 'Favors buyers'],
			[
				['2 months of supply', 0],
				['Homes sell in a week', 0],
				['8 months of supply', 1],
				['Lots of price cuts', 1]
			],
			'Low months of supply favors sellers. High favors buyers.'
		),
		Q(
			'A big employer moves in.',
			'Few new homes are being built. What happens to prices?',
			['They rise', 'They fall', 'Nothing'],
			0,
			'Demand goes up, supply doesn’t, so prices rise.'
		),
		Q(
			'Which shows future supply?',
			'',
			['Building permits and housing starts', 'Days on market', 'Mortgage rates'],
			0,
			'Permits and starts are homes that will hit the market later.'
		)
	],

	'economics/real-estate-cycles': [
		L('The real estate cycle', {
			body: 'Markets move in a wave. Slide through it.',
			widget: W('cycle')
		}),
		O(
			'Put the cycle in order.',
			'Starting from the bottom.',
			['Recovery', 'Expansion', 'Peak', 'Slowdown'],
			'Recovery, expansion, peak, slowdown, then around again.',
			{ scene: 'loop', token: '↻' }
		),
		G(
			'Find the peak.',
			'Slide to the phase where building catches up and deals get thin.',
			W('cycle', {}, { t: 10 }),
			(v) => v.phase === 'Peak',
			{ t: 60 },
			'At the peak, prices stretch and new supply catches up with demand.',
			'It comes right after expansion.'
		),
		Q(
			'How do investors ride out any phase?',
			'',
			[
				'Buy for long-term holding power and keep reserves',
				'Time the bottom perfectly',
				'Use loans that must be paid off soon'
			],
			0,
			'Avoid loans that force a sale in a down market.'
		)
	],

	'economics/reading-economic-news': [
		L('Reading economic news', {
			prompt: 'A few reports explain most of it.',
			widget: W('badge', { icon: 'chart' })
		}),
		M(
			'Match the report.',
			'Tap one, then what it tells you.',
			[
				['CPI and PCE', 'Inflation'],
				['Jobs report', 'Hiring, unemployment and wages'],
				['Fed meeting', 'Rate decisions'],
				['Housing starts', 'New homes being built']
			],
			'RealTalk’s news feed and the Seeing Greene newsletter cover the ones that matter.'
		),
		Q(
			'CPI comes in hot.',
			'What usually happens to rates?',
			['They go up', 'They go down', 'Nothing'],
			0,
			'Higher inflation usually means higher rates.'
		),
		Q(
			'How often is GDP reported?',
			'',
			['Quarterly', 'Weekly', 'Once a decade'],
			0,
			'GDP comes out each quarter. Jobs and CPI come monthly.'
		)
	]
};
