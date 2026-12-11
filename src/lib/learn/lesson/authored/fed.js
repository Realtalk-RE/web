import { G, L, M, O, Q, S, W } from './dsl.js';

export const FED = {
	'the-fed/what-the-fed-is': [
		L('The Federal Reserve', {
			prompt: 'The country’s central bank.',
			body: 'It manages the money supply and short-term rates, supervises banks and steps in during crises.',
			widget: W('badge', { icon: 'bank' })
		}),
		M(
			'Match the number.',
			'Tap one, then what it counts.',
			[
				['1913', 'The year Congress created the Fed'],
				['12', 'Regional Federal Reserve Banks'],
				['7', 'Governors on the Board'],
				['8', 'Scheduled FOMC meetings a year']
			],
			'The FOMC has 12 voting members: 7 governors, the New York Fed president and 4 rotating regional presidents.'
		),
		Q(
			'Who votes on Fed rate decisions?',
			'',
			['The FOMC', 'Congress', 'The President'],
			0,
			'The Fed decides on its own. The chair reports to Congress.'
		),
		Q(
			'Can the FOMC meet between scheduled meetings?',
			'',
			['Yes, if needed', 'No, never', 'Only with Congress’s vote'],
			0,
			'It holds eight scheduled meetings and can add more in a crisis.'
		)
	],

	'the-fed/the-dual-mandate': [
		L('The dual mandate', {
			prompt: 'Two goals that pull against each other.',
			body: 'Maximum employment and 2% inflation. Move the rate and watch the balance tip.',
			widget: W('mandate')
		}),
		G(
			'Hit 2% inflation.',
			'Find the rate that lands inflation right on target.',
			W('mandate', {}, { rate: 1 }),
			(v) => v.inflation === 2,
			{ rate: 4 },
			'At 4%, inflation sits at 2% and unemployment at 4.3%.',
			'Raise the rate until inflation drops to 2%.'
		),
		G(
			'Now a price shock hits.',
			'Get inflation to 2.5% or less without unemployment reaching 5.5%.',
			W('mandate', { shock: 2 }, { rate: 4 }),
			(v) => v.inflation <= 2.5 && v.unemployment < 5.5,
			{ rate: 6 },
			'A 6% rate gets inflation to 2.4% and unemployment to 5.3%. Most Fed decisions weigh which risk is bigger.',
			'Raise the rate, but not too far.'
		),
		Q(
			'Which index does the Fed mainly target?',
			'',
			['PCE', 'The S&P 500', 'Home prices'],
			0,
			'The 2% goal is measured mainly with the PCE price index.'
		)
	],

	'the-fed/the-feds-tools': [
		L('The Fed’s tools', {
			prompt: 'It doesn’t set your mortgage rate.',
			body: 'It uses a few tools that ripple through the system.',
			widget: W('badge', { icon: 'sliders' })
		}),
		M(
			'Match the tool.',
			'Tap one, then what it does.',
			[
				['Federal funds rate', 'Overnight rate between banks'],
				['Interest on reserves', 'Holds the funds rate in range'],
				['Discount rate', 'What banks pay to borrow from the Fed'],
				['Forward guidance', 'What the Fed says about the future']
			],
			'Markets react to the words as much as the actions.'
		),
		S(
			'QE or QT?',
			'Sort what each does.',
			['QE: buying bonds', 'QT: letting them run off'],
			[
				['Pushes long-term rates down', 0],
				['Adds money to the system', 0],
				['Pushes long-term rates up', 1],
				['Shrinks the Fed’s balance sheet', 1]
			],
			'Buying Treasuries and mortgage bonds lowers long rates. Letting them run off raises them.'
		),
		Q(
			'The rate in the headlines.',
			'Which one is it?',
			['The federal funds rate', 'The 30-year mortgage rate', 'The prime rate'],
			0,
			'It’s a target range for overnight loans between banks.'
		)
	],

	'the-fed/how-the-fed-moves-mortgage-rates': [
		L('How the Fed reaches mortgages', {
			prompt: 'A mortgage lasts 30 years. The Fed’s rate lasts overnight.',
			body: 'Mortgages track the 10-year Treasury plus a spread.',
			widget: W('chain')
		}),
		O(
			'Follow the chain.',
			'',
			[
				'The Fed moves or signals',
				'Investors change expectations',
				'The 10-year yield moves',
				'Mortgage rates follow'
			],
			'The Fed’s influence on mortgages is indirect.'
		),
		G(
			'Feel a one-point move.',
			'Find the rate where the payment on $350,000 drops under $2,100.',
			W('rate', { loan: 350000 }, { rate: 7.5 }),
			(v) => v.payment < 2100,
			{ rate: 6 },
			'At 6%, the payment on $350,000 is about $2,098.',
			'Slide the rate down.'
		),
		Q(
			'The Fed cuts. Mortgage rates don’t move that day.',
			'Why?',
			['Markets priced the cut in weeks earlier', 'The Fed made a mistake', 'Banks ignore the Fed'],
			0,
			'Rates can even rise after a cut if investors expect more inflation.'
		),
		S(
			'Fast or slow to feel a Fed move?',
			'',
			['Moves soon', 'Moves indirectly'],
			[
				['HELOC', 0],
				['Credit card', 0],
				['Adjustable-rate mortgage', 0],
				['30-year fixed mortgage', 1]
			],
			'Loans tied to prime or short-term indexes feel the Fed first.'
		)
	],

	'the-fed/the-job-market': [
		L('The job market', {
			prompt: 'Half the mandate. All of the demand.',
			body: 'Job reports move rates. Local jobs move rents.',
			widget: W('jobs')
		}),
		G(
			'Push rents up 4%.',
			'How much local job growth does it take?',
			W('jobs', {}, { jobs: 0 }),
			(v) => v.rentGrowth >= 4,
			{ jobs: 3 },
			'People move to where the jobs are. Steady jobs mean steady rent.',
			'Raise job growth.'
		),
		M(
			'Match the report.',
			'',
			[
				['Nonfarm payrolls', 'Jobs added last month'],
				['JOLTS', 'Job openings'],
				['Jobless claims', 'Weekly layoff warning'],
				['Wage growth', 'Can keep inflation up']
			],
			'A hot job market can keep rates higher. A cooling one can bring cuts.'
		),
		Q(
			'Hiring cools fast.',
			'What often falls first?',
			['Bond yields', 'Rents', 'Home prices'],
			0,
			'Markets expect cuts, so yields often drop before the Fed acts.'
		)
	],

	'the-fed/what-it-means-for-investors': [
		L('What the Fed means for you', {
			prompt: 'You can’t time the Fed.',
			body: 'Buy deals that work at today’s rate. Slide the rate and watch buying power change.',
			widget: W('rate')
		}),
		S(
			'Plan or gamble?',
			'Sort each move.',
			['Smart plan', 'Risky bet'],
			[
				['Buying deals that work at today’s rate', 0],
				['Stress-testing your HELOC', 0],
				['Knowing your refinance break-even', 0],
				['Counting on a refinance to make it work', 1],
				['Waiting for the Fed’s next cut to buy', 1]
			],
			'Treat a future refinance as a bonus, not the plan.'
		),
		Q(
			'Which of your loans follow short-term rates?',
			'',
			['HELOCs and adjustable-rate loans', '30-year fixed loans', 'None of them'],
			0,
			'Know which ones move, and stress-test them.'
		),
		Q(
			'Rates drop a full point.',
			'What do you need to know before you refinance?',
			['Your break-even on closing costs', 'The Fed chair’s name', 'Your property tax date'],
			0,
			'If you’ll sell before you break even, the refinance can cost more than it saves.'
		)
	]
};
