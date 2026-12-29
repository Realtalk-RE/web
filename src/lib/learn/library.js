const t = (id, name, icon, note, summary, sections, calculators = [], guide = '', tool = null) => ({
	id,
	name,
	icon,
	note,
	status: 'draft',
	summary,
	sections,
	calculators,
	guide,
	tool
});
const s = (title, points) => ({ title, points });

export const DRAFT_NOTE = 'Draft summary. David is still writing this page.';
export const OUTLINE_NOTE = 'Coming soon. David is writing this page.';

export const LIBRARY = [
	{
		id: 'how-to-use-this-site',
		name: 'How to use this site',
		icon: 'navigation',
		note: 'A quick tour of everything RealTalk can do for you',
		intro:
			'RealTalk puts the news, the numbers, the markets and the people in one place. Here’s what each part does and when to use it.',
		topics: [
			t(
				'the-news',
				'Start each day with the news',
				'calendar',
				'The News brief and the podcast player',
				'The home page is your daily brief: the market news that matters to investors, today’s mortgage rates, and the newest podcast episodes, with what each story means for you.',
				[
					s('What you’ll find', [
						'Today’s top real estate and economy stories, explained in plain language.',
						'Today’s mortgage rates from The One Brokerage.',
						'The newest Real Talk Real Estate episodes, playing in the bar at the top of every page.'
					]),
					s('Go there', [{ label: 'News brief', href: '/' }])
				],
				[],
				'',
				{ label: 'Open the News brief', href: '/' }
			),
			t(
				'find-a-market',
				'Find where to invest',
				'map',
				'The Map and Research markets',
				'Use the Map to see homes and markets, then scroll down to Research markets to compare every U.S. market by cash flow and growth.',
				[
					s('What you can do', [
						'Search homes for sale and see each one’s numbers.',
						'Spin the globe, take the two-minute quiz, or browse major, secondary and tertiary markets.',
						'Compare up to three markets side by side, and save a shortlist.'
					]),
					s('Go there', [
						{ label: 'Map', href: '/map' },
						{ label: 'Research markets', href: '/map/markets' }
					])
				],
				[],
				'',
				{ label: 'Open the Map', href: '/map' }
			),
			t(
				'run-the-numbers',
				'Run the numbers on a deal',
				'calculator',
				'Calculators, your deals and real prices',
				'Every strategy has a calculator, and every number shows where it came from. Save the deals you’re working on to Deal funnel and follow them to closing.',
				[
					s('What you can do', [
						'Run cash flow, BRRRR, house hacking, flips, Section 8, DSCR and more.',
						'Move a deal through your pipeline, from first numbers to closing.',
						'See what other investors really paid for repairs, services and closing costs.'
					]),
					s('Go there', [
						{ label: 'Calculators', href: '/analyze' },
						{ label: 'Deal funnel', href: '/deals' },
						{ label: 'What did you pay?', href: '/prices' }
					])
				],
				[],
				'',
				{ label: 'Open the calculators', href: '/analyze' }
			),
			t(
				'track-your-doors',
				'Track your properties',
				'home',
				'My doors',
				'My doors keeps your properties in one place, so you can see what each one is worth, what it earns and how your portfolio is growing.',
				[
					s('What you can do', [
						'Add each property you own.',
						'Watch your equity, cash flow and value over time.',
						'Plan your next purchase with Build a portfolio.'
					]),
					s('Go there', [
						{ label: 'My doors', href: '/me/profile?tab=doors' },
						{ label: 'Build a portfolio', href: '/analyze/build-a-portfolio' }
					])
				],
				[],
				'',
				{ label: 'Open My doors', href: '/me/profile?tab=doors' }
			),
			t(
				'learn-here',
				'Learn at your own pace',
				'graduation-cap',
				'Your learning path and free guides',
				'Learn covers every part of investing, from your first 90 days to construction, markets, financing and negotiating.',
				[
					s('How it works', [
						'Learn gives you a path of short lessons. Start at the top and work down.',
						'Answer a few questions and we pick the lessons that fit you, or choose any subject under the path.',
						'David reacts to your answers as you go. You can turn him off in Settings.',
						'Most lessons link to the calculator that goes with them.'
					]),
					s('Go there', [
						{ label: 'Start here: your first 90 days', href: '/learn/start-here' },
						{ label: 'Free guides', href: '/guides' }
					])
				]
			),
			t(
				'get-answers',
				'Get answers from people doing it',
				'people',
				'Forums, polls, Ask David and reviews',
				'You don’t have to figure it out alone. Post your deal, ask a question, or send one to David for the show.',
				[
					s('What you can do', [
						'Post a deal or question in the Forums and get feedback from investors who own rentals.',
						'Vote on real deals in Would you buy this?',
						'Send David your question. He answers listener questions on Seeing Greene.',
						'Read reviews of property managers from verified owners.'
					]),
					s('Go there', [
						{ label: 'Forums', href: '/forums' },
						{ label: 'Would you buy this?', href: '/polls' },
						{ label: 'Ask David', href: '/ask' },
						{ label: 'Manager reviews', href: '/managers' }
					])
				],
				[],
				'',
				{ label: 'Open the Forums', href: '/forums' }
			),
			t(
				'go-further',
				'Go further',
				'star',
				'RealTalk Plus and mentorship',
				'When you’re ready for more, RealTalk Plus and David’s coaching programs help you move faster.',
				[
					s('Your options', [
						'RealTalk Plus: save deals, see every line behind your numbers, and get more from the community.',
						'Mentorship: the GreeneHouse group program, the DG Mastermind, the Spartan League and 1-on-1 calls with David.'
					]),
					s('Go there', [
						{ label: 'RealTalk Plus', href: '/membership' },
						{ label: 'Mentorship', href: '/mentorship' }
					])
				]
			)
		]
	},
	{
		id: 'start-here',
		name: 'Start here: your first 90 days',
		icon: 'graduation-cap',
		note: 'A step-by-step path from first idea to first offer',
		intro:
			'New to investing? Follow these steps in order. Each one points you to the subject and calculator that goes deeper, so you never have to guess what to learn next.',
		topics: [
			t(
				'set-your-goal',
				'Week 1: Set your goal',
				'navigation',
				'Know what you’re investing for before you buy anything',
				'Every good plan starts with a number. Decide how much income you want from real estate, by when, and how much time you can give it.',
				[
					s('Do this week', [
						'Run the Freedom number calculator to find the monthly income that would cover your life.',
						'Write down your timeline: five years, ten years, or longer.',
						'Be honest about what you have most of right now: time, money, income or skills.'
					]),
					s('Why it matters', [
						'Your goal decides your strategy. Someone who needs cash flow now buys differently from someone building equity for later.',
						'A written goal keeps you from chasing every shiny deal or tactic you hear about.'
					])
				],
				['freedom-number']
			),
			t(
				'get-your-money-ready',
				'Weeks 2–3: Get your money ready',
				'bank',
				'Savings, credit and a pre-approval',
				'You can’t make a real offer until you know what you can borrow. Get your finances in order before you start shopping.',
				[
					s('Do these weeks', [
						'Pull your credit report and fix any errors. See Credit scores under Financing.',
						'Add up what you can put toward a down payment, closing costs and reserves.',
						'Talk to two or three lenders and get pre-approved. See Choosing a lender under Financing.',
						'Use the Afford and When can I buy calculators to set a realistic price range.'
					]),
					s('Keep in mind', [
						'Living in the property first can cut your down payment to 3.5% or less. See House hacking.',
						'Keep reserves after closing. Your first surprise repair shouldn’t become a crisis.'
					])
				],
				['afford', 'when-can-i-buy']
			),
			t(
				'pick-strategy-and-market',
				'Weeks 3–4: Pick a strategy and a market',
				'map',
				'One strategy, one market, one buy box',
				'Beginners stall when they try to learn everything at once. Pick one strategy and one market, and get good at it.',
				[
					s('Do these weeks', [
						'Read Ways to invest (under Strategies) and choose the one that fits your goal, money and time.',
						'Use Markets to compare cash flow and growth scores and pick a market.',
						'Write your buy box: price range, property type, neighborhoods, bedrooms and the numbers a deal must hit.'
					]),
					s('A good first choice', [
						'For most people, a house hack or a small rental in a market they understand is the easiest place to start.'
					])
				],
				['rental-strategy']
			),
			t(
				'build-your-team',
				'Weeks 4–6: Build your team',
				'people',
				'An agent, a lender and the people who come after',
				'You don’t have to know everything. You need people who do. Start your team before you find your deal.',
				[
					s('Do these weeks', [
						'Interview at least two investor-friendly agents. See Working with an agent under Finding deals.',
						'Pick your lender from the ones who pre-approved you.',
						'Start a list of contractors, inspectors, property managers and a CPA. See Hiring contractors under Construction and Finding a CPA under Taxes.'
					]),
					s('What a good team member does', [
						'Answers fast, explains things plainly and tells you when a deal is bad.'
					])
				]
			),
			t(
				'analyze-every-week',
				'Weeks 6–10: Analyze deals every week',
				'analyze',
				'Run the numbers until it feels easy',
				'Confidence comes from reps. Analyze at least five properties a week until you can spot a good deal in minutes.',
				[
					s('Do these weeks', [
						'Pull listings that match your buy box and run each one through the calculators.',
						'Read Analyzing a deal to learn what each number means.',
						'Track every deal you analyze in Deal funnel so you can compare them.'
					]),
					s('What you’ll learn', [
						'What rents, prices and expenses really look like in your market.',
						'How fast good deals move, and what you’re willing to pay.'
					])
				],
				['cash-flow', 'max-offer']
			),
			t(
				'make-offers',
				'Weeks 10–13: Make offers',
				'send',
				'Most offers get rejected. Make them anyway.',
				'The only way to buy a property is to make offers. Expect most of them to be turned down, and keep going.',
				[
					s('Do these weeks', [
						'Make offers on the best deals from your analysis, at the price your numbers support.',
						'Read Negotiating before you write your first one.',
						'Once you’re under contract, follow The escrow period and Inspections step by step.'
					]),
					s('Mindset', [
						'A rejected offer costs you nothing. Overpaying costs you for years.',
						'Your first deal doesn’t have to be perfect. It has to be safe and move you toward your goal.'
					])
				],
				['max-offer']
			)
		]
	},
	{
		id: 'books',
		name: 'David’s books',
		icon: 'book',
		note: 'The big ideas from each of David’s books',
		intro:
			'The main lessons from each of David Greene’s books, in a few minutes each. Read the summary, then run the numbers with the calculator that goes with it.',
		topics: [
			{
				id: 'long-distance-real-estate-investing',
				name: 'Long-Distance Real Estate Investing',
				icon: 'map',
				note: 'Buy where the numbers work, not where you live',
				status: 'draft',
				summary:
					'You don’t have to buy rentals in your own city. Pick the market for its numbers, build a local team you trust, and run the business with systems instead of drive-bys.',
				sections: [
					{
						title: 'Why invest out of state',
						points: [
							'Your home market may be too expensive, too competitive or too weak on rent for the deals you want.',
							'Choosing a market for its job growth, rents and prices gives you more options than your zip code does.',
							'Technology, photos, video walkthroughs and a strong team replace being there in person.'
						]
					},
					{
						title: 'Pick the market',
						points: [
							'Look for population and job growth, a mix of employers and rent that supports the price.',
							'Decide what you want first: cash flow now, appreciation later, or a balance.',
							'Narrow to a few neighborhoods instead of a whole metro.'
						]
					},
					{
						title: 'Build your core four',
						points: [
							'Agent: finds and checks deals and becomes your eyes on the ground.',
							'Lender: knows investor loans and gets you pre-approved before you shop.',
							'Contractor: gives honest bids and does the work while you’re away.',
							'Property manager: places and keeps good tenants and tells you the truth about the property.',
							'Interview several of each, check references, and judge them by what they do, not what they promise.'
						]
					},
					{
						title: 'Buy and run it from a distance',
						points: [
							'Analyze every deal with the same numbers so you can compare them fast.',
							'Use inspections, photos and video to see what you can’t walk.',
							'Manage the team with clear expectations, written scopes and regular check-ins.'
						]
					}
				],
				calculators: ['cash-flow', 'rental-strategy', 'max-offer'],
				guide: 'long-distance'
			},
			{
				id: 'brrrr',
				name: 'BRRRR',
				icon: 'refresh',
				note: 'Buy, rehab, rent, refinance, repeat',
				status: 'draft',
				summary:
					'Buy a property below its value, fix it up, rent it, refinance to pull your money back out, and use that money on the next one. Done well, the same cash buys house after house.',
				sections: [
					{
						title: 'Buy',
						points: [
							'You make your money when you buy: the price has to leave room for the rehab and the refinance.',
							'Find motivated sellers and properties that need work other buyers avoid.',
							'Work backward from the value after repairs to find your maximum offer.'
						]
					},
					{
						title: 'Rehab',
						points: [
							'Spend on what raises the value or the rent; skip what doesn’t.',
							'Write a clear scope of work, get bids and pay in draws as work is finished.',
							'Plan for surprises with a contingency in the budget.'
						]
					},
					{
						title: 'Rent',
						points: [
							'Screen tenants carefully: a bad tenant can cost more than a vacancy.',
							'A strong rent supports both cash flow and the refinance.'
						]
					},
					{
						title: 'Refinance',
						points: [
							'A new loan based on the higher value pays off what you put in.',
							'Know your lender’s rules before you buy: how long you must own it and how much of the value they lend.',
							'The appraisal decides how much comes back, so buy and rehab with it in mind.'
						]
					},
					{
						title: 'Repeat',
						points: [
							'Money pulled back out goes into the next deal.',
							'Systems and a steady team are what let you repeat without starting over each time.'
						]
					}
				],
				calculators: ['brrrr', 'rehab', 'refinance', 'brrrr-scale'],
				guide: 'brrrr'
			},
			{
				id: 'better-than-cash-flow',
				name: 'Better Than Cash Flow',
				icon: 'growth',
				note: 'Every way real estate makes you money',
				status: 'draft',
				summary:
					'Cash flow is only one way a rental pays you. Judge a deal by everything it earns: the equity you buy and create, appreciation, rent growth, tax savings and the loan your tenants pay down.',
				sections: [
					{
						title: 'Why cash flow alone misleads',
						points: [
							'A deal with little cash flow can still build more wealth than one with a lot.',
							'Chasing only cash flow can push you into weaker markets and properties.'
						]
					},
					{
						title: 'Equity',
						points: [
							'Buy equity: buying below what it’s worth.',
							'Forced equity: value the rehab adds beyond what it costs.',
							'Appreciation: values rising with the national average.',
							'Market appreciation: your market beating the national average.'
						]
					},
					{
						title: 'Cash flow',
						points: [
							'Cash flow: rent left after every bill and the mortgage.',
							'Forced cash flow: higher rent after improvements.',
							'Rent growth: rents rising faster than expenses.'
						]
					},
					{
						title: 'Taxes and the loan',
						points: [
							'Tax savings: depreciation lowers the tax you owe.',
							'Loan paydown: each payment your tenants cover builds your equity.'
						]
					}
				],
				calculators: ['better-than-cash-flow', 'sell-or-keep'],
				guide: 'better-than-cash-flow'
			},
			{
				id: 'pillars-of-wealth',
				name: 'Pillars of Wealth',
				icon: 'layers',
				note: 'Defense, offense and investing',
				status: 'draft',
				summary:
					'Wealth stands on three pillars: defense (keep more of what you make), offense (make more) and investing (put the gap to work). Real estate works best when all three are strong.',
				sections: [
					{
						title: 'Defense',
						points: [
							'Spend less than you earn, on purpose, and know where every dollar goes.',
							'Save the gap so you have money ready when a deal shows up.'
						]
					},
					{
						title: 'Offense',
						points: [
							'Grow your income: skills, a better job, a business or a side hustle.',
							'Earning more widens the gap faster than cutting costs ever can.'
						]
					},
					{
						title: 'Investing',
						points: [
							'Put the money you saved to work in assets that grow, like real estate.',
							'Choose a strategy that fits your goals, time and skills.'
						]
					},
					{
						title: 'Mindset',
						points: [
							'Small, steady choices made over years build wealth.',
							'Delay comfort now to buy freedom later.'
						]
					}
				],
				calculators: ['freedom-number', 'when-can-i-buy', 'taxes'],
				guide: 'pillars'
			},
			{
				id: 'the-sneaky-rental-strategy',
				name: 'The Sneaky Rental Strategy',
				icon: 'key',
				note: 'House hack your way to a portfolio',
				status: 'draft',
				summary:
					'Buy a home with a low down payment, live in it, then move and keep the old one as a rental. Repeat it and you build a portfolio while you buy homes you live in.',
				sections: [
					{
						title: 'The idea',
						points: [
							'Loans for a home you live in usually need less down and have better terms than investor loans.',
							'Each move turns your last home into a rental.'
						]
					},
					{
						title: 'How it grows',
						points: [
							'One home a cycle becomes several rentals over the years.',
							'Rent from the earlier homes helps carry the newer ones.'
						]
					},
					{
						title: 'Doing it right',
						points: [
							'Live in each home as long as your loan requires and follow its rules.',
							'Buy homes that will still work as rentals after you move.'
						]
					},
					s('Go deeper', [{ label: 'sneakyrental.com', href: 'https://sneakyrental.com' }])
				],
				calculators: ['build-a-portfolio', 'house-hack'],
				guide: 'house-hacking'
			},
			{
				id: 'sold',
				name: 'Sold',
				icon: 'tag',
				note: 'Top Producer Series: how agents win clients',
				status: 'draft',
				summary:
					'Book one of the Top Producer Series for agents: run your business like a sales business, with a steady flow of leads, follow-up and clients who come back and refer you.',
				sections: [
					{
						title: 'Think like a business',
						points: [
							'Your income comes from a pipeline of people, so track it like one.',
							'Pick the clients and lead sources that fit you instead of chasing everything.'
						]
					},
					{
						title: 'Leads and follow-up',
						points: [
							'Most deals come from consistent follow-up, not the first conversation.',
							'Stay in touch with your past clients and sphere so they think of you first.'
						]
					},
					{
						title: 'Win the client',
						points: [
							'Earn trust by helping before you ask for the business.',
							'Set clear expectations at the first meeting.'
						]
					}
				],
				calculators: [],
				guide: 'sold'
			},
			{
				id: 'skill',
				name: 'Skill',
				icon: 'star',
				note: 'Top Producer Series: the skills of a great agent',
				status: 'draft',
				summary:
					'Book two of the Top Producer Series: the skills that separate top agents, from pricing and presenting to negotiating and closing.',
				sections: [
					{
						title: 'Know the market',
						points: [
							'Price homes and write offers from the numbers, not feelings.',
							'Explain the market clearly so clients make good decisions.'
						]
					},
					{
						title: 'Negotiate and close',
						points: [
							'Protect your client’s interests through offers, inspections and appraisals.',
							'Keep deals together when problems come up.'
						]
					},
					{
						title: 'Communicate',
						points: [
							'Clear, frequent updates build trust and referrals.',
							'Practice the conversations you have every week until they’re second nature.'
						]
					}
				],
				calculators: [],
				guide: 'skill'
			},
			{
				id: 'scale',
				name: 'Scale',
				icon: 'people',
				note: 'Top Producer Series: grow past yourself',
				status: 'draft',
				summary:
					'Book three of the Top Producer Series: grow a real estate business beyond what one person can do, with leverage, systems and a team.',
				sections: [
					{
						title: 'Leverage',
						points: [
							'Hand off the work that doesn’t need you so you can do the work that does.',
							'Your time is the limit until someone else can do part of the job.'
						]
					},
					{
						title: 'Systems',
						points: [
							'Write down how things get done so they happen the same way every time.',
							'Good systems let new people get up to speed fast.'
						]
					},
					{
						title: 'Team',
						points: [
							'Hire for the role you need next and train them well.',
							'Lead with clear goals and numbers everyone can see.'
						]
					}
				],
				calculators: [],
				guide: 'scale'
			}
		]
	},
	{
		id: 'support',
		name: 'Support and resources',
		icon: 'people',
		note: 'The podcast, social media, newsletter and David’s companies',
		intro:
			'Everything around RealTalk that helps you keep learning and get things done: the shows, where to follow David, and the companies that can help with your loans and rentals. David Greene owns RealTalk, The One Brokerage and Coast to Coast Getaways. Using them is always optional.',
		topics: [
			t(
				'the-podcast',
				'The podcast',
				'podcasts',
				'The Real Talk Real Estate network',
				'The Real Talk Real Estate network has a show for every part of investing. Listen on the site, or wherever you get your podcasts.',
				[
					s('The shows', [
						'The David Greene Show: rentals, BRRRR and growing a portfolio.',
						'Seeing Greene: David answers listener questions.',
						'Mortgage Monday: rates, loans and refinancing.',
						'Finance Friday: taxes and building wealth.',
						'Short Term Talk: short- and mid-term rentals.',
						'Real CRE: commercial real estate.',
						'Real Talk Realtor: buying, selling and your home.'
					]),
					s('Listen', [
						{ label: 'All shows on RealTalk', href: '/podcasts' },
						{
							label: 'The David Greene Show on Apple Podcasts',
							href: 'https://podcasts.apple.com/us/podcast/the-david-greene-show/id1755485708'
						},
						{ label: 'Send David a question for Seeing Greene', href: '/ask' }
					])
				],
				[],
				'',
				{ label: 'Listen now', href: '/podcasts' }
			),
			t(
				'social-media',
				'Follow David',
				'share',
				'Where David posts every day',
				'David shares market news, deals and lessons on social media. Follow along between episodes.',
				[
					s('Follow', [
						{
							label: 'Instagram: @davidgreene24',
							href: 'https://www.instagram.com/davidgreene24/'
						},
						{ label: 'YouTube: @davidgreene24', href: 'https://www.youtube.com/@davidgreene24' },
						{
							label: 'TikTok: @OfficialDavidGreene',
							href: 'https://www.tiktok.com/@OfficialDavidGreene'
						},
						{ label: 'Facebook: @davidgreene24', href: 'https://www.facebook.com/davidgreene24' },
						{ label: 'X: @davidgreene24', href: 'https://x.com/davidgreene24' },
						{ label: 'LinkedIn: David Greene', href: 'https://www.linkedin.com/in/davidgreene24' }
					])
				]
			),
			t(
				'the-newsletter',
				'The newsletter',
				'mail',
				'Seeing Greene, in your inbox',
				'The Seeing Greene newsletter covers the reports and news that matter, with what they mean for investors.',
				[
					s('How to get it', [
						'Sign up for Behind the Shine with your email and mobile number. It comes each week by email and text.',
						{ label: 'Sign up for Behind the Shine', href: '/behind-the-shine' },
						'You can also get it when you download any free guide.',
						{ label: 'Free guides', href: '/guides' }
					])
				]
			),
			t(
				'the-one-brokerage',
				'The One Brokerage',
				'bank',
				'Loans for homes and rentals',
				'The One Brokerage is a mortgage brokerage that shops many lenders for you, with loans for homes you live in and for investors.',
				[
					s('Loans they help with', [
						'Conventional, FHA and VA loans for homes you live in.',
						'DSCR, hard money and HELOC loans for investors.',
						'Pre-approvals before you make an offer, and refinances.'
					]),
					s('Get in touch', [
						{ label: 'TheOneBrokerage.com', href: 'https://www.theonebrokerage.com' },
						'A David Greene company. NMLS #2142653. Equal Housing Opportunity.'
					])
				],
				[],
				'',
				{ label: 'Talk to The One Brokerage', href: 'https://www.theonebrokerage.com' }
			),
			t(
				'coast-to-coast-getaways',
				'Coast to Coast Getaways',
				'home',
				'Management for furnished rentals, and places to stay',
				'Coast to Coast Getaways manages furnished short-term and mid-term rentals, and you can book its homes directly for your own trips.',
				[
					s('How it can help', [
						'Management for your short-term or mid-term rental.',
						'Book a stay direct and save.'
					]),
					s('Get in touch', [
						{ label: 'CoastToCoastGetaways.com', href: 'https://coasttocoastgetaways.com' },
						'A David Greene company.'
					])
				],
				[],
				'',
				{ label: 'Visit Coast to Coast Getaways', href: 'https://coasttocoastgetaways.com' }
			),
			t(
				'more-help',
				'More ways to get help',
				'people',
				'Coaching, guest screening and our companies',
				'Other ways RealTalk and David’s team can help you along the way.',
				[
					s('Options', [
						{ label: 'Mentorship with David', href: '/mentorship' },
						{
							label: 'Better-Guests: verified guests for hosts',
							href: 'https://www.better-guests.com'
						},
						{ label: 'Our companies, and how we keep it fair', href: '/podcasts?tab=partners' }
					])
				]
			)
		]
	},
	{
		id: 'strategies',
		name: 'Ways to invest',
		icon: 'grid',
		note: 'Every way to invest, and how each one works',
		intro:
			'The main ways to invest in real estate. Each one has its own risks, rewards and the calculator to test a deal.',
		topics: [
			{
				id: 'brrrr',
				name: 'BRRRR',
				icon: 'refresh',
				note: 'Buy, rehab, rent, refinance, repeat',
				status: 'draft',
				summary:
					'Buy a property below its value, fix it up, rent it, refinance to pull your money back out, and use that money on the next one. Done well, the same cash buys house after house.',
				sections: [
					s('Buy', [
						'You make your money when you buy. The price has to leave room for the rehab and the refinance.',
						'Look for homes that need work most buyers avoid, and sellers who need a fast, simple sale.',
						'Work backward from the value after repairs (ARV) to your maximum offer. See ARV and max offer under Analyzing a deal.'
					]),
					s('Rehab and rent', [
						'Fix what adds value and what tenants care about: kitchens, baths, flooring, paint and anything unsafe.',
						'Get a clear scope and bids before you buy, and keep 10 to 15 percent extra for surprises.',
						'Rent it to a well-screened tenant at market rent. The lender will look at the lease.'
					]),
					s('Refinance and repeat', [
						'Lenders usually lend 70 to 75 percent of the new appraised value on a cash-out refinance, and many make you wait several months after you buy.',
						'If the value comes in as planned, most or all of your cash comes back out.',
						'Check the new payment still leaves cash flow, then use the money on the next property.'
					]),
					s('Where it goes wrong', [
						'Paying too much, because the numbers only work if the value goes up a lot.',
						'Rehabs that run over in time and money.',
						'Appraisals that come in low, or rates that rise before you refinance. Run the numbers with a lower value and a higher rate too.'
					])
				],
				calculators: ['brrrr', 'brrrr-scale'],
				guide: 'brrrr'
			},
			{
				id: 'long-distance-investing',
				name: 'Long-distance investing',
				icon: 'map',
				note: 'Buy in the market that works, run it with a team',
				status: 'draft',
				summary:
					'You don’t have to buy rentals in your own city. Pick the market for its numbers, build a local team you trust, and run the business with systems instead of drive-bys.',
				sections: [
					s('Why invest out of state', [
						'Your city may be too expensive, or the rent may not cover the costs.',
						'You can choose the market that fits your goal: cash flow, growth or both. See Choosing a market under Economy.'
					]),
					s('Build your team first', [
						'An investor-friendly agent who sends you deals and helps you judge neighborhoods.',
						'A property manager who will run the rental, and can tell you what rents really are.',
						'A lender, an inspector and a contractor or handyman. Get referrals from each one to the next.'
					]),
					s('Buy without seeing it', [
						'Use video walkthroughs, inspection reports with photos, and the manager’s opinion of the rent and the area.',
						'Visit the market once if you can, to drive the neighborhoods and meet the team.'
					]),
					s('Run it with systems', [
						'Agree on how the manager reports to you, what they can spend without asking, and how fast repairs get done.',
						'Track every property’s rent, costs and vacancies each month, and act on anything that slips.'
					])
				],
				calculators: ['cash-flow', 'rental-strategy'],
				guide: 'long-distance'
			},
			{
				id: 'house-hacking',
				name: 'House hacking',
				icon: 'key',
				note: 'Live in one part, rent the rest',
				status: 'draft',
				summary:
					'Buy a home you live in, rent out the parts you don’t use, and let that rent pay most or all of your housing cost. It’s the easiest way to start, because you buy with a low down payment on a loan for homes you live in.',
				sections: [
					s('Ways to do it', [
						'Buy a duplex, triplex or fourplex, live in one unit and rent the others.',
						'Rent out spare bedrooms in a single-family home.',
						'Rent out a basement, an attached unit or a guest house (an ADU).'
					]),
					s('Why it works', [
						'Loans for homes you live in need as little as 3 to 5 percent down. See FHA and low-down-payment loans under Financing.',
						'Your housing cost goes down, so you save faster for the next purchase.',
						'You learn to be a landlord with the property right next to you.'
					]),
					s('Before you buy', [
						'Check local rules on rooms, ADUs and short-term rentals.',
						'Be honest about privacy: sharing a wall or a kitchen isn’t for everyone.',
						'Plan to move out after a year or two and keep it as a full rental. See The Sneaky Rental.'
					]),
					s('Go deeper', [
						{ label: 'House hacking and the Sneaky Rental', href: '/learn/house-hacking' },
						{ label: 'sneakyrental.com', href: 'https://sneakyrental.com' }
					])
				],
				calculators: ['house-hack', 'home-cost'],
				guide: 'house-hacking'
			},
			{
				id: 'the-sneaky-rental',
				name: 'The Sneaky Rental',
				icon: 'home',
				note: 'Move every year or two and keep the last home',
				status: 'draft',
				summary:
					'Buy a home with a low down payment, live in it, then move and keep the old one as a rental. Repeat it and you build a portfolio while you buy homes you live in.',
				sections: [
					s('How it works', [
						'Buy a home you’d be happy to live in and happy to rent later, with a loan for homes you live in.',
						'Live in it for at least a year, as the loan requires.',
						'Buy your next home, move, and rent out the one you left. Repeat.'
					]),
					s('Why it works', [
						'Each home is bought with a small down payment and a lower rate than a rental loan.',
						'You get to know each property well before it becomes a rental.',
						'Over ten years, moving every year or two can leave you with five or more rentals.'
					]),
					s('Pick homes that will rent well', [
						'Choose areas with steady rental demand and homes that need little upkeep.',
						'Run the numbers as a rental before you buy, not just as a home.',
						'Extra bedrooms or a separate unit let you rent part of it while you live there.'
					]),
					s('Go deeper', [
						{
							label: 'The Sneaky Rental Strategy, in David’s books',
							href: '/learn/books/the-sneaky-rental-strategy'
						},
						{ label: 'House hacking and the Sneaky Rental', href: '/learn/house-hacking' },
						{ label: 'sneakyrental.com', href: 'https://sneakyrental.com' }
					])
				],
				calculators: ['build-a-portfolio']
			},
			{
				id: 'section-8',
				name: 'Section 8',
				icon: 'shield',
				note: 'Rent with a housing voucher behind it',
				status: 'draft',
				summary:
					'Section 8, the Housing Choice Voucher program, pays all or part of a tenant’s rent straight to you through the local housing authority. It can mean reliable rent and long tenancies, with inspections and paperwork in return.',
				sections: [
					s('How it works', [
						'The tenant has a voucher from the local housing authority, which sets the rent it will pay in each area.',
						'The housing authority pays its share to you each month, and the tenant pays the rest.',
						'The home must pass an inspection before the tenant moves in and on a regular schedule after that.'
					]),
					s('Why landlords like it', [
						'A large part of the rent arrives on time from the housing authority.',
						'In many areas the voucher pays at or above market rent.',
						'Tenants often stay for years, which cuts turnover costs.'
					]),
					s('Things to know', [
						'You still screen tenants the same way you would anyone else.',
						'Rent increases and lease changes go through the housing authority.',
						'Some states and cities don’t allow landlords to turn away a tenant because they use a voucher.'
					])
				],
				calculators: ['section-8-cash-flow']
			},
			{
				id: 'house-flipping',
				name: 'House flipping',
				icon: 'wrench',
				note: 'Buy, fix and sell for a profit',
				status: 'draft',
				summary:
					'Buy a home that needs work, fix it up and sell it for more than you put in. Flips can make money fast, but every month you hold the home costs you, and the profit is taxed as income.',
				sections: [
					s('The numbers that matter', [
						'Start from the after-repair value (ARV), based on similar homes that sold recently.',
						'Subtract the rehab, the costs to buy and sell, the loan costs and every month you hold it, then your profit.',
						'What’s left is your maximum offer. Many flippers start with 70 percent of ARV minus repairs and adjust from there.'
					]),
					s('Fix what buyers pay for', [
						'Kitchens, baths, flooring, paint, curb appeal and anything that would fail an inspection.',
						'Don’t over-improve for the neighborhood. Match what the best sales nearby have.'
					]),
					s('Risks', [
						'Rehabs that run over in time and money.',
						'Prices that drop while you work. Run the numbers with a lower sale price too.',
						'Profits are taxed as ordinary income, and often as self-employment income too. See Taxes.'
					]),
					s('Financing', [
						'Most flips use cash, hard money or private money. See Hard money and private money under Financing.'
					])
				],
				calculators: ['flip', 'rehab', 'max-offer'],
				guide: 'rehab-toolkit'
			},
			{
				id: 'small-multifamily',
				name: 'Small multifamily',
				icon: 'layers',
				note: 'Two to four units under one roof',
				status: 'draft',
				summary:
					'Duplexes, triplexes and fourplexes give you several rents under one roof and one loan. They are still financed like homes, which makes them a natural next step after a single-family rental.',
				sections: [
					s('Why investors like them', [
						'More than one rent means a vacancy doesn’t stop all your income.',
						'One roof, one lot and one closing for several units.',
						'You can live in one unit and use an owner-occupied loan. See House hacking.'
					]),
					s('How they’re valued and financed', [
						'Two to four units use residential loans and are valued mostly by comparable sales, like a house.',
						'Rent still matters: lenders and buyers look closely at the income.'
					]),
					s('Watch for', [
						'Older buildings with shared systems, like one water heater or meter for every unit.',
						'Tenant-occupied units you can’t fully inspect before you buy. Ask for leases and rent records.'
					])
				],
				calculators: ['small-multifamily', 'cap-rate']
			},
			{
				id: 'creative-financing',
				name: 'Creative financing',
				icon: 'key',
				note: 'Seller financing, subject-to and other ways to buy',
				status: 'draft',
				summary:
					'Creative financing means buying without a standard bank loan for the whole price. It can open deals other buyers can’t do, but it needs careful paperwork and a good real estate attorney.',
				sections: [
					s('Common ways', [
						'Seller financing: the seller is the bank and you pay them over time. See Seller financing under Financing.',
						'Subject-to: you take over the seller’s existing loan payments while the loan stays in their name.',
						'Lease option: you rent the home with the right to buy it later at a set price.',
						'Partners and private lenders: other people put in the money, and you find and run the deal.'
					]),
					s('When it helps', [
						'The seller has a low-rate loan, or owns the home free and clear.',
						'The seller cares more about steady payments, speed or relief than the top price.',
						'You can’t, or don’t want to, qualify for another bank loan.'
					]),
					s('Risks to understand', [
						'Most loans let the lender demand full payment if the home is sold. With subject-to, that risk stays with you and the seller.',
						'Every deal needs written agreements, title insurance and an attorney who does these deals.',
						'Be fully honest with sellers. Their credit and home are on the line too.'
					])
				],
				calculators: ['max-offer']
			},
			{
				id: 'long-term-rentals',
				name: 'Long-term rentals',
				icon: 'home',
				note: 'Buy and hold with 12-month leases',
				status: 'draft',
				summary:
					'Buy a home and rent it on a 12-month lease. It’s the simplest way to hold real estate: steady rent, less work than nightly rentals, and the tenant pays down your loan while the home grows in value.',
				sections: [
					s('How it pays you', [
						'Cash flow: the rent left after the loan and every expense.',
						'Loan paydown: each payment the tenant covers builds your equity.',
						'Appreciation and rent growth over time, plus tax savings. See Buying for equity.'
					]),
					s('Run the numbers honestly', [
						'Count vacancy, repairs, big-ticket replacements, management, taxes and insurance, even if you plan to do the work yourself.',
						'Use the rent similar homes actually get, not the highest listing you find.'
					]),
					s('Keep good tenants', [
						'Screen every applicant the same way: income, rental history, credit and background, within fair housing law.',
						'Fix things quickly and raise rents fairly. Turnover is usually the biggest cost.',
						'See Property management for collecting rent, repairs and renewals.'
					])
				],
				calculators: ['cash-flow']
			},
			{
				id: 'mid-term-rentals',
				name: 'Mid-term rentals',
				icon: 'calendar',
				note: 'Furnished stays of a month or more',
				status: 'draft',
				summary:
					'Mid-term rentals are furnished homes rented for a month or more, often to travel nurses, people relocating, students and insurance stays. They usually earn more than a 12-month lease with less turnover than nightly rentals.',
				sections: [
					s('Who rents them', [
						'Traveling nurses and medical staff on 13-week contracts.',
						'People moving for a new job or building a home.',
						'Families displaced by a fire or flood, often placed and paid by insurance companies.'
					]),
					s('What makes one work', [
						'Location near hospitals, universities, big employers or business districts.',
						'Fully furnished, with fast internet, a desk, a stocked kitchen and laundry.',
						'Listings on sites for monthly stays, plus direct relationships with local hospitals and relocation companies.'
					]),
					s('Things to plan for', [
						'Gaps between stays. Run the numbers with some empty months.',
						'You pay the utilities, internet and furnishing costs.',
						'Stays of 30 days or more avoid many short-term rental rules, but check your city’s rules and your lease terms. See Short- and mid-term rentals under Strategies.'
					])
				],
				calculators: ['mid-term']
			},
			{
				id: 'short-term-rentals',
				name: 'Short-term rentals',
				icon: 'star',
				note: 'Nightly stays on Airbnb, VRBO and direct booking',
				status: 'draft',
				summary:
					'Short-term rentals are furnished homes rented by the night on Airbnb, VRBO and your own booking site. They can earn the most of any rental, and they take the most work and carry the most rules.',
				sections: [
					s('What drives the income', [
						'Location near what guests travel for: beaches, mountains, parks, events or business.',
						'Nightly price times the nights booked, which changes a lot by season.',
						'Great photos, reviews and an experience that stands out from the listings nearby.'
					]),
					s('The costs are higher', [
						'Cleaning, supplies, furnishing, utilities, internet and platform fees.',
						'Management, if you don’t run it yourself, often 20 to 30 percent of bookings.',
						'Insurance made for short-term rentals. See Short-term rental insurance under Insurance.'
					]),
					s('Check the rules first', [
						'Many cities limit or ban short-term rentals, require permits, or collect extra taxes.',
						'HOAs and condo rules can forbid them.',
						'Rules change. Have a backup plan, like a mid-term or long-term rental that still works.'
					]),
					s('Go deeper', [
						{ label: 'Short- and mid-term rentals', href: '/learn/short-and-mid-term' }
					])
				],
				calculators: ['short-term']
			},
			{
				id: 'commercial',
				name: 'Commercial real estate',
				icon: 'briefcase',
				note: 'Five-plus units, retail, office and more',
				status: 'draft',
				summary:
					'Five or more units, along with retail, office, industrial and self-storage, are commercial real estate. They are valued by the income they produce, which means you can raise the value by raising the income.',
				sections: [
					s('How it’s different from 1–4 units', [
						'Value comes from net operating income divided by the market cap rate, not from comparable home sales.',
						'Raise the income or cut expenses, and the value goes up.',
						'Loans are commercial: shorter terms, larger down payments, and the property’s income matters more than yours. See Commercial and portfolio loans under Financing.'
					]),
					s('Before you buy', [
						'Get the rent roll, leases and at least two years of actual income and expenses.',
						'Check the cap rates of similar buildings that sold recently.',
						'Plan for professional management and reserves for big repairs.'
					]),
					s('Ways in', [
						'Buy a small apartment building yourself, partner with others, or invest passively in a syndication.'
					])
				],
				calculators: ['commercial', 'cap-rate']
			},
			{
				id: 'buy-and-hold-for-equity',
				name: 'Buying for equity',
				icon: 'growth',
				note: 'Appreciation, loan paydown and tax savings',
				status: 'draft',
				summary:
					'Some rentals pay you less each month but build wealth faster through equity. Buying for equity means judging a deal by everything it earns, not cash flow alone.',
				sections: [
					s('The ways a rental builds equity', [
						'Buy equity: buying below market value.',
						'Force equity: adding value with repairs, additions or better management.',
						'Market appreciation: values rising over time.',
						'Loan paydown: tenants paying your loan down every month.'
					]),
					s('When it makes sense', [
						'You have income from work and don’t need the rental’s cash flow right now.',
						'You’re buying in a market with strong job and population growth.',
						'You plan to hold for many years, or to trade up later. See Exit strategies.'
					]),
					s('Protect yourself', [
						'Aim for at least break-even cash flow, so a slow year doesn’t force a sale.',
						'Keep cash reserves for repairs and vacancies.',
						'Read Better Than Cash Flow under David’s books.'
					])
				],
				calculators: ['better-than-cash-flow', 'sell-or-keep'],
				guide: 'better-than-cash-flow'
			},
			t(
				'syndications',
				'Syndications',
				'people',
				'Invest passively in larger deals',
				'In a syndication, a sponsor finds and runs a large property, and investors put in money as limited partners. You own a share without managing anything.',
				[
					s('How it works', [
						'The sponsor (general partner) finds the deal, gets the loan and runs the property.',
						'Investors (limited partners) put in cash and share the profits, usually with a preferred return first.',
						'Your money is usually tied up for several years until the property is sold or refinanced.'
					]),
					s('Check the sponsor, not just the deal', [
						'Ask about their track record, including deals that went badly.',
						'Read the fees, how profits are split and what happens if the plan changes.',
						'Many syndications are only open to accredited investors. Have an attorney or advisor review the documents.'
					])
				],
				['commercial', 'cap-rate']
			)
		]
	},
	{
		id: 'deal-analysis',
		name: 'Analyzing a deal',
		icon: 'analyze',
		note: 'Run the numbers and know what they mean',
		intro:
			'How to tell a good deal from a bad one. Learn each number, then run it on a real property with the calculator that goes with it.',
		topics: [
			t(
				'the-numbers-that-matter',
				'The numbers that matter',
				'calculator',
				'Cash flow, cash-on-cash return and cap rate',
				'Three numbers tell you most of what you need to know about a rental: how much it pays you each month, how hard your cash is working, and what the property earns on its own.',
				[
					s('Cash flow', [
						'Rent minus every expense, including the mortgage, taxes, insurance, repairs, capital expenses, vacancy and management.',
						'Positive cash flow means the property pays you. Negative means you pay it.'
					]),
					s('Cash-on-cash return', [
						'Your yearly cash flow divided by the cash you put in (down payment, closing costs and repairs).',
						'It tells you how hard your money is working compared with other places you could put it.'
					]),
					s('Cap rate', [
						'Net operating income (rent minus expenses, before the mortgage) divided by the price.',
						'It compares properties without the loan. It’s the main number for commercial and larger multifamily.'
					])
				],
				['cash-flow', 'cap-rate']
			),
			t(
				'estimating-rent',
				'Estimating rent',
				'home',
				'Use comps, not hope',
				'Your whole analysis rests on the rent. Guess too high and a good-looking deal turns into a money pit.',
				[
					s('How to find it', [
						'Look at similar rentals nearby: same bedrooms, bathrooms, size and condition.',
						'Check what actually rented and for how much, not just asking prices.',
						'Ask a local property manager what they would list it for.'
					]),
					s('Be conservative', [
						'Use the middle of the range, not the top.',
						'For short- and mid-term rentals, use real occupancy and nightly rates from the area, not the best month of the year.'
					])
				],
				['rental-strategy']
			),
			t(
				'estimating-expenses',
				'Estimating expenses',
				'receipt',
				'The costs new investors forget',
				'Most bad deals look good because expenses were left out. Count every one, even the ones you don’t pay every month.',
				[
					s('Every month', [
						'Mortgage principal and interest, property taxes, insurance, and HOA dues if there are any.',
						'Utilities you pay, lawn care, trash and pest control.'
					]),
					s('Set money aside for', [
						'Vacancy: months with no rent coming in.',
						'Repairs: the small fixes that come up every year.',
						'Capital expenses: big items like a roof, HVAC or water heater that wear out over time.',
						'Property management, even if you self-manage. Your time is worth something, and you may hire it out later.'
					]),
					s('A quick check', [
						'The 50% rule says operating expenses (not the mortgage) often run about half the rent. Use it to screen, then do the real math.'
					])
				],
				['cash-flow']
			),
			t(
				'arv-and-max-offer',
				'After-repair value and max offer',
				'tag',
				'Work backward from what it will be worth',
				'For a flip or a BRRRR, you make your money when you buy. Start with what the property will be worth after the work, then work backward to your highest offer.',
				[
					s('After-repair value (ARV)', [
						'What the property will sell or appraise for once the work is done.',
						'Base it on recently sold homes nearby that are already fixed up, not on list prices.'
					]),
					s('Max offer', [
						'ARV minus repairs, holding costs, closing and selling costs, and your profit.',
						'The 70% rule (pay no more than 70% of ARV minus repairs) is a quick screen for flips. Adjust it for your market.',
						'Decide your max before you negotiate, and walk away above it.'
					])
				],
				['max-offer', 'rehab', 'flip']
			),
			t(
				'quick-screens',
				'Quick screens and their limits',
				'sliders',
				'The 1% rule, the 50% rule and when to ignore them',
				'Rules of thumb help you sort through lots of listings fast. They don’t replace a full analysis.',
				[
					s('The common screens', [
						'1% rule: monthly rent is at least 1% of the price. Rare in expensive markets.',
						'50% rule: operating expenses are about half the rent.',
						'70% rule: for flips, pay no more than 70% of ARV minus repairs.'
					]),
					s('Their limits', [
						'A property that fails the 1% rule can still build wealth through appreciation and equity.',
						'Use screens to decide what to analyze, never what to buy.'
					])
				],
				['cash-flow']
			),
			t(
				'total-return',
				'Looking past cash flow',
				'growth',
				'Equity, appreciation, loan paydown and taxes',
				'Cash flow is only one way a property pays you. Compare deals on everything they earn.',
				[
					s('What else it earns', [
						'Equity you buy by getting a good price, and equity you create with improvements.',
						'Appreciation and rent growth over time.',
						'Loan paydown: your tenants pay off the mortgage for you.',
						'Tax savings from depreciation. See Taxes.'
					]),
					s('Compare deals fairly', [
						'Run every deal you’re considering through the same calculator so you can line them up side by side.',
						'Read Better Than Cash Flow under David’s books for the full approach.'
					])
				],
				['better-than-cash-flow', 'sell-or-keep'],
				'better-than-cash-flow'
			),
			t(
				'deal-checklist',
				'Your deal checklist',
				'check',
				'What to confirm before you make an offer',
				'Run every deal through the same checklist so nothing gets missed when you’re excited about a property.',
				[
					s('Before you offer', [
						'Does it fit your buy box and your goal?',
						'Is the rent based on real comps, and are all expenses counted?',
						'What does it need: repairs now, and big items in the next five years?',
						'Do the numbers still work if rent is 10% lower or rates are higher?',
						'Are there zoning, HOA or rental rules that limit how you can use it?'
					]),
					s('Keep a record', [
						'Save every deal in Deal funnel, even the ones you pass on. They teach you your market.'
					])
				],
				['cash-flow', 'max-offer'],
				'deal-checklist'
			)
		]
	},
	{
		id: 'finding-deals',
		name: 'Finding deals',
		icon: 'search',
		note: 'Where good properties come from and how to get them first',
		intro:
			'Strategies tell you what to buy. This is how to find it: on the market, off the market, and before everyone else does.',
		topics: [
			t(
				'your-buy-box',
				'Write your buy box',
				'grid',
				'Know exactly what you’re looking for',
				'A buy box is a short list of what a deal must have. It saves you time and lets your team find deals for you.',
				[
					s('What goes in it', [
						'Price range and how much cash you’ll put in.',
						'Property type, bedrooms and bathrooms.',
						'Neighborhoods or zip codes.',
						'The numbers it must hit: cash flow, cash-on-cash return or max offer.'
					]),
					s('Share it', [
						'Give it to your agent, lender and wholesalers so they know what to send you.'
					])
				]
			),
			t(
				'working-with-an-agent',
				'Working with an agent',
				'people',
				'How to pick one and get the most from the MLS',
				'A good investor-friendly agent sees new listings first, knows the neighborhoods and can move fast when a deal shows up.',
				[
					s('Pick the right agent', [
						'Ask how many investors they work with and whether they own rentals themselves.',
						'Ask what rents, repairs and resale values look like in your buy box.',
						'Pick someone who answers fast and tells you when a deal is bad.'
					]),
					s('Use the MLS well', [
						'Set up instant alerts for your buy box.',
						'Watch for price drops, listings that have sat for weeks, and expired listings.',
						'Look for properties with bad photos or poor descriptions that other buyers skip.'
					])
				]
			),
			t(
				'off-market-deals',
				'Off-market deals',
				'mail',
				'Reach owners before they list',
				'Off-market deals have less competition, but you have to find the owners yourself.',
				[
					s('Common ways to find them', [
						'Direct mail and texting to owners who fit a pattern, like long-time owners or out-of-state landlords.',
						'Driving for dollars: write down homes that look neglected and contact the owners.',
						'Your network: tell everyone what you buy. Friends, coworkers and contractors hear about properties first.'
					]),
					s('Be patient', [
						'Off-market marketing takes months and many contacts per deal. Consistency matters more than the method.',
						'Follow every contact rule in your state, including do-not-call and texting laws.'
					])
				]
			),
			t(
				'motivated-sellers',
				'Motivated sellers',
				'help',
				'Why some owners take less, and how to help them',
				'The best deals usually come from owners with a problem to solve. Your offer is a solution, not just a price.',
				[
					s('Common situations', [
						'Inherited properties, divorce, a job move, tired landlords, or a house that needs more work than the owner can do.',
						'Owners behind on payments or taxes.'
					]),
					s('How to treat them', [
						'Listen first. Find out what they need: speed, certainty, flexible timing or a certain price.',
						'Be honest and fair. Your reputation will follow you.',
						'Seller financing can help an owner who doesn’t need all the cash at once. See Seller financing under Financing.'
					])
				]
			),
			t(
				'wholesalers',
				'Buying from wholesalers',
				'briefcase',
				'Get on their lists, but check every number',
				'Wholesalers put properties under contract and sell that contract to investors. They can be a great source of deals if you check their math.',
				[
					s('How it works', [
						'The wholesaler signs a contract with the seller, then assigns it to you for a fee.',
						'You usually buy as-is, with a short time to close.'
					]),
					s('Protect yourself', [
						'Run your own numbers. Wholesalers often guess high on value and low on repairs.',
						'Walk the property or send someone you trust before you commit.',
						'Use your own title company and read the assignment contract.'
					])
				],
				['max-offer', 'rehab']
			),
			t(
				'make-lots-of-offers',
				'Make lots of offers',
				'send',
				'Deals are a numbers game',
				'Most offers get rejected. The investors who buy are the ones who make the most offers at prices that work.',
				[
					s('How to keep offers flowing', [
						'Analyze deals every week so you’re ready when a good one appears.',
						'Make offers at your number, even if it’s below asking. Some sellers will say yes later.',
						'Follow up on rejected offers. Listings that don’t sell often come back.'
					]),
					s('Know your walk-away price', [
						'Set your max offer before you negotiate. See Negotiating.'
					])
				],
				['max-offer']
			)
		]
	},
	{
		id: 'house-hacking',
		name: 'House hacking and the Sneaky Rental',
		icon: 'house-split',
		note: 'Live in it, rent part of it, then move and repeat',
		intro:
			'The easiest way for most people to start: buy a home with a low down payment, rent out part of it, and let your tenants cover much of the mortgage. Then move out, keep it as a rental, and do it again.',
		disclaimer:
			'General education. Owner-occupied loans require you to really live in the home, usually for at least a year. Check your loan’s rules and local rental laws.',
		topics: [
			t(
				'what-is-house-hacking',
				'What house hacking is',
				'key',
				'Live in one part, rent the rest',
				'House hacking means living in a property you own and renting out the rest of it. Your rent income lowers or even covers your housing cost.',
				[
					s('Why it works', [
						'Owner-occupied loans let you buy with a much smaller down payment than an investment loan.',
						'You learn landlording with your own home, where you can keep an eye on things.',
						'Lower housing costs mean you save faster for the next one.'
					]),
					s('Common setups', [
						'Renting rooms in a single-family home.',
						'An ADU, basement or split layout with its own entrance.',
						'A duplex, triplex or fourplex where you live in one unit.'
					])
				],
				['house-hack', 'home-cost'],
				'house-hacking'
			),
			t(
				'renting-by-the-room',
				'Renting by the room',
				'home',
				'The most income from a single-family home',
				'Renting bedrooms one at a time often brings in more total rent than renting the whole house.',
				[
					s('Make it work', [
						'Look for homes with more bedrooms and bathrooms than average, or space to add them.',
						'Set clear house rules for shared spaces, guests, noise and cleaning.',
						'Use a written lease for each room and screen every tenant.'
					]),
					s('Watch for', [
						'Local rules on how many unrelated people can live in one home.',
						'More turnover and more management than a single lease.'
					])
				],
				['house-hack']
			),
			t(
				'adus-and-split-layouts',
				'ADUs and split layouts',
				'house-split',
				'Separate space means more privacy and more rent',
				'An accessory dwelling unit (ADU), basement apartment or split floor plan lets you rent a separate living space while you live in the main house.',
				[
					s('What to look for', [
						'A separate entrance, kitchen or kitchenette, and bathroom.',
						'Space that is already permitted, or a city that allows ADUs.'
					]),
					s('Before you buy', [
						'Check whether the space is legal and permitted. Unpermitted units can be hard to rent, insure or refinance.',
						'Ask the city about ADU rules if you plan to build one.'
					])
				],
				['house-hack']
			),
			t(
				'small-multifamily-house-hack',
				'House hacking a two- to four-unit',
				'layers',
				'Live in one unit, rent the others',
				'A duplex, triplex or fourplex can be bought with owner-occupied financing if you live in one of the units.',
				[
					s('Why it’s powerful', [
						'Each unit has its own lease and income, and you live next to your investment.',
						'When you move out, every unit becomes a rental.'
					]),
					s('Check the numbers', [
						'Lenders may count part of the other units’ rent toward your income.',
						'FHA has a self-sufficiency test for three- and four-unit properties. Ask your lender before you shop.'
					])
				],
				['small-multifamily', 'house-hack']
			),
			t(
				'the-sneaky-rental',
				'The Sneaky Rental strategy',
				'refresh',
				'Move every year or two and keep the last home',
				'Buy a home you’d be happy to live in, live there for the time your loan requires, then move to the next one and keep the last as a rental. Repeat.',
				[
					s('How it works', [
						'Each purchase uses an owner-occupied loan with a low down payment.',
						'Each home you leave becomes a rental that pays you and builds equity.',
						'Over ten years, you can own several rentals while always living in a home you like.'
					]),
					s('Keep it legal', [
						'Really live in each home for the time your loan requires. Ask your lender what that is.',
						'Plan each home’s numbers as a rental before you buy it.'
					]),
					s('Go deeper', [
						{
							label: 'The Sneaky Rental Strategy, in David’s books',
							href: '/learn/books/the-sneaky-rental-strategy'
						},
						{ label: 'sneakyrental.com', href: 'https://sneakyrental.com' }
					])
				],
				['house-hack', 'when-can-i-buy']
			),
			t(
				'loans-for-house-hacking',
				'Loans for house hacking',
				'bank',
				'Low down payments for owner-occupied homes',
				'Living in the property opens up loans with much smaller down payments than investment loans.',
				[
					s('Common options', [
						'FHA: as little as 3.5% down on one to four units.',
						'Conventional: as little as 3–5% down on a one-unit home, more for two to four units.',
						'VA: as little as 0% down for eligible veterans and service members, on one to four units.'
					]),
					s('Ask your lender', [
						'How long you must live in the home.',
						'Whether rent from other units or rooms counts toward your income.',
						'See Financing for details on each loan.'
					])
				],
				['afford', 'home-cost'],
				'loan-playbook'
			),
			t(
				'living-with-tenants',
				'Living with your tenants',
				'people',
				'Boundaries make it work',
				'Sharing a home or a building with tenants works best when expectations are clear from the start.',
				[
					s('Set it up right', [
						'Treat it like a business: written leases, written rules and the same screening for everyone.',
						'Decide which spaces are shared and which are yours.',
						'Keep your relationship friendly but professional.'
					]),
					s('When problems come up', [
						'Address them early and in writing.',
						'Know your local landlord-tenant rules. See Property management and Legal and protection.'
					])
				]
			)
		]
	},
	{
		id: 'short-and-mid-term',
		name: 'Short- and mid-term rentals',
		icon: 'star',
		note: 'Furnished rentals by the night or by the month',
		intro:
			'Furnished rentals can earn more than a 12-month lease, but they take more work and depend on local rules. Here’s how to decide, set up and run one.',
		disclaimer:
			'General education. Short-term rental rules, permits and taxes change often and are different in every city. Check local rules before you buy.',
		topics: [
			t(
				'str-vs-mtr',
				'Short-term vs mid-term',
				'scale',
				'Nightly guests or monthly tenants',
				'Short-term rentals (STRs) host guests for a few nights. Mid-term rentals (MTRs) host tenants for a month or more. They earn, cost and work differently.',
				[
					s('Short-term rentals', [
						'Nightly stays on Airbnb, VRBO or direct booking.',
						'Highest income potential, but more cleaning, more guest messages and more rules.',
						'Income swings with seasons and travel demand.'
					]),
					s('Mid-term rentals', [
						'Furnished stays of 30 days or more for traveling nurses, workers, students and people between homes.',
						'Fewer turnovers and often fewer city restrictions than nightly rentals.',
						'Usually earns less than a strong STR but more than a 12-month lease.'
					])
				],
				['short-term', 'mid-term', 'rental-strategy']
			),
			t(
				'rules-and-permits',
				'Rules, permits and taxes',
				'shield',
				'Check before you buy, not after',
				'Many cities limit or ban short-term rentals. Buying without checking the rules is the most expensive STR mistake.',
				[
					s('What to check', [
						'Whether STRs are allowed at that address, and whether you need a permit or license.',
						'Limits on nights per year, owner-occupancy requirements and caps on permits.',
						'HOA rules, which can ban rentals even where the city allows them.',
						'Local lodging and occupancy taxes you must collect and pay.'
					]),
					s('Mid-term rentals', [
						'Stays of 30 days or more are often treated like regular rentals, but check your city and state.'
					])
				]
			),
			t(
				'choosing-a-market',
				'Choosing a market',
				'map',
				'Demand, rules and the numbers',
				'A great STR or MTR market has steady demand, friendly rules and prices that let the numbers work.',
				[
					s('Short-term rentals', [
						'Look for year-round demand: tourism, events, business travel or nearby attractions.',
						'Study real occupancy and nightly rates for similar listings, including the slow season.'
					]),
					s('Mid-term rentals', [
						'Look near hospitals, universities, military bases and large employers.',
						'Check how many furnished monthly listings already compete for those tenants.'
					])
				],
				['short-term', 'mid-term']
			),
			t(
				'furnishing-and-setup',
				'Furnishing and setup',
				'photo',
				'Design for photos and five-star reviews',
				'Guests choose from photos. A well-furnished, well-photographed place earns more and gets better reviews.',
				[
					s('The essentials', [
						'Comfortable beds, good linens, a stocked kitchen, fast Wi-Fi and a workspace.',
						'Smart locks for easy check-in, and smoke and carbon monoxide detectors.'
					]),
					s('Stand out', [
						'Hire a professional photographer.',
						'Add one or two features guests remember, like a great patio, game room or view.',
						'Budget for furniture and setup in your deal analysis.'
					])
				],
				['short-term']
			),
			t(
				'pricing',
				'Pricing',
				'percent',
				'Adjust prices to demand',
				'The right price changes with the season, the day of the week and local events.',
				[
					s('Short-term rentals', [
						'Use a dynamic pricing tool or check competing listings often.',
						'Raise prices for weekends, holidays and events. Lower them to fill gaps.',
						'Set minimum stays that balance income and cleaning costs.'
					]),
					s('Mid-term rentals', [
						'Price by the month, compared with other furnished monthly rentals nearby.',
						'Include utilities and Wi-Fi in the price. Monthly guests expect it.'
					])
				],
				['short-term', 'mid-term']
			),
			t(
				'cleaners-and-turnovers',
				'Cleaners and turnovers',
				'refresh',
				'Your cleaner protects your reviews',
				'Every stay ends with a turnover. A reliable cleaner is the most important person on an STR team.',
				[
					s('Set it up', [
						'Give your cleaner a checklist and ask for photos when they finish.',
						'Keep extra linens and supplies on site.',
						'Have a backup cleaner for busy weeks and emergencies.'
					]),
					s('Inspect regularly', [
						'Ask cleaners to report damage and low supplies right away.',
						'Visit or inspect the property yourself on a regular schedule.'
					])
				]
			),
			t(
				'screening-guests',
				'Screening guests and tenants',
				'verify',
				'Protect the property and the neighbors',
				'Good screening prevents parties, damage and complaints.',
				[
					s('Short-term guests', [
						'Read guest reviews and set clear house rules for parties, noise, pets and occupancy.',
						'Use platform tools to verify identity, and consider noise monitors that don’t record audio.'
					]),
					s('Mid-term tenants', [
						'Screen like a long-term tenant: identity, income or work contract, and rental history.',
						'Use a written lease for every stay. Fair housing laws apply.'
					])
				]
			)
		]
	},
	{
		id: 'financing',
		name: 'Financing',
		icon: 'bank',
		note: 'Loans for homes and rentals, explained',
		intro:
			'How each kind of loan works, who it’s for and what to ask your lender. Run the numbers before you apply.',
		topics: [
			{
				id: 'conventional',
				name: 'Conventional loans',
				icon: 'bank',
				note: 'The standard loan for homes and rentals',
				status: 'draft',
				summary:
					'A conventional loan isn’t backed by the government. It’s the most common loan for homes and for rentals, with good rates for borrowers with solid credit, and down payments that depend on whether you live there.',
				sections: [
					s('Who it’s for', [
						'Buyers with steady income and good credit.',
						'Homes you live in, second homes, and rentals of one to four units.'
					]),
					s('Down payments', [
						'Homes you live in: as little as 3 to 5 percent down for many buyers.',
						'Rentals: usually 15 to 25 percent down, with a higher rate than a home you live in.',
						'Less than 20 percent down on a home you live in usually means mortgage insurance until you reach enough equity.'
					]),
					s('What lenders look at', [
						'Your credit score, your debts compared with your income, your savings after closing, and the property.',
						'For rentals, lenders may count part of the expected rent as income.'
					]),
					s('Ask your lender', [
						'How many financed properties they allow, and what changes as you add more.',
						'The rate, points and fees in writing. Compare at least three lenders. See Choosing a lender.'
					])
				],
				calculators: ['afford'],
				guide: 'loan-playbook'
			},
			{
				id: 'fha-and-low-down',
				name: 'FHA and low-down-payment loans',
				icon: 'key',
				note: 'Small down payments for homes you live in',
				status: 'draft',
				summary:
					'FHA loans and other low-down-payment loans let you buy a home you live in with a small down payment. For new investors, they’re the starting point for house hacking and the Sneaky Rental.',
				sections: [
					s('The main options', [
						'FHA: as little as 3.5 percent down, with easier credit rules. Can be used on one to four units.',
						'Conventional low-down loans: as little as 3 to 5 percent down for many buyers.',
						'VA and USDA: no down payment for those who qualify. See VA loans.'
					]),
					s('The rules', [
						'You must live in the home, usually for at least a year.',
						'FHA has mortgage insurance, and on many loans it lasts for the life of the loan unless you refinance.',
						'The home must meet the loan’s condition standards, so major fixer-uppers may not qualify.'
					]),
					s('How investors use them', [
						'Buy a two-to-four unit home, live in one unit and rent the others. See House hacking.',
						'Live there a year, then move, keep it as a rental and buy the next one. See The Sneaky Rental.'
					])
				],
				calculators: ['when-can-i-buy', 'house-hack'],
				guide: 'loan-playbook'
			},
			{
				id: 'va-loans',
				name: 'VA loans',
				icon: 'shield',
				note: 'For veterans and service members',
				status: 'draft',
				summary:
					'VA loans help veterans, service members and some surviving spouses buy a home they live in, often with no down payment and no monthly mortgage insurance.',
				sections: [
					s('The benefits', [
						'No down payment for many borrowers.',
						'No monthly mortgage insurance.',
						'Competitive rates, and limits on some closing costs.'
					]),
					s('The rules', [
						'You need a certificate of eligibility based on your service.',
						'You must live in the home. Like other owner-occupied loans, you can move later and keep it as a rental.',
						'Most borrowers pay a one-time VA funding fee, which some veterans with a service-connected disability don’t pay.'
					]),
					s('How investors use them', [
						'Buy a two-to-four unit home, live in one unit and rent the rest.',
						'In some cases you can use your VA benefit again while you still own an earlier VA home. Ask a lender who does many VA loans.'
					])
				],
				calculators: ['when-can-i-buy']
			},
			{
				id: 'second-home-loans',
				name: 'Second-home loans',
				icon: 'home',
				note: 'Vacation homes with a lower down payment',
				status: 'draft',
				summary:
					'A second-home loan is for a home you use yourself for part of the year, like a vacation home. It usually needs a smaller down payment and a lower rate than a rental loan, with rules on how you use it.',
				sections: [
					s('How it compares', [
						'Down payments often start around 10 percent, versus 15 to 25 percent for a rental.',
						'Rates are usually between a home you live in and a rental.'
					]),
					s('The rules', [
						'You must use it yourself for part of the year, and it’s usually a reasonable distance from your main home or in a vacation area.',
						'It can’t be run as a full-time rental. Some lenders allow occasional renting. Ask before you sign.',
						'Saying a home is a second home when it’s really a rental is mortgage fraud.'
					]),
					s('When it fits', [
						'You want a vacation home you’ll use, and you’d like it to earn some income when you’re away.'
					])
				],
				calculators: ['short-term']
			},
			{
				id: 'dscr',
				name: 'DSCR loans',
				icon: 'percent',
				note: 'Qualify on the rent, not your income',
				status: 'draft',
				summary:
					'A DSCR loan is a rental loan that qualifies on the property’s rent instead of your personal income. It’s popular with self-employed investors and with people who own many rentals.',
				sections: [
					s('How it works', [
						'DSCR means debt service coverage ratio: the rent divided by the monthly payment, taxes, insurance and HOA dues.',
						'Lenders often want a ratio of 1.0 to 1.25 or higher, meaning the rent covers the payment with some room.',
						'Your credit and savings still matter, but you usually don’t show tax returns or pay stubs.'
					]),
					s('Trade-offs', [
						'Rates and fees are usually higher than a conventional loan.',
						'Down payments are often 20 to 25 percent.',
						'Many have prepayment penalties if you sell or refinance in the first few years. Ask before you sign.'
					]),
					s('When it fits', [
						'Your tax returns don’t show enough income because of write-offs or self-employment.',
						'You’ve reached the number of conventional loans lenders will give you.',
						'You want to buy in an LLC. Many DSCR lenders allow it.'
					])
				],
				calculators: ['dscr']
			},
			{
				id: 'hard-and-private-money',
				name: 'Hard money and private money',
				icon: 'clock',
				note: 'Fast, short loans for flips and BRRRR',
				status: 'draft',
				summary:
					'Hard money and private money are short loans for buying and fixing a property fast. They cost more than a bank loan, and they’re made to be paid off by a sale or a refinance.',
				sections: [
					s('Hard money', [
						'Loans from companies that lend on the property’s value, often including the rehab cost.',
						'Higher rates plus points up front, with terms of months to a few years.',
						'Approval is fast, and the deal matters more than your income.'
					]),
					s('Private money', [
						'Loans from people you know, or investors who want a return on their savings.',
						'Terms are whatever you agree on: rate, length and how payments work.',
						'Put it all in writing with a promissory note and a lien on the property, prepared by an attorney.'
					]),
					s('Use them wisely', [
						'Have a clear exit: sell the flip or refinance the BRRRR before the loan comes due.',
						'Count every point, fee and month of interest in your numbers.',
						'Plan for the rehab taking longer than expected.'
					])
				],
				calculators: ['flip', 'brrrr']
			},
			{
				id: 'heloc',
				name: 'HELOCs and home equity',
				icon: 'refresh',
				note: 'Borrow against the equity you already have',
				status: 'draft',
				summary:
					'A HELOC, or home equity line of credit, lets you borrow against the equity in a home you already own. Investors use it for down payments and rehabs, then pay it back from a refinance or sale.',
				sections: [
					s('How it works', [
						'You get a credit line based on your home’s value minus what you owe.',
						'You only pay interest on what you use, and the rate usually changes with the market.',
						'Many HELOCs let you pay interest only for the first years, then switch to paying it back.'
					]),
					s('How investors use it', [
						'A down payment or the cash for a rehab.',
						'Pay it down with the cash-out refinance or sale, then use it again on the next deal.'
					]),
					s('Risks', [
						'Your home secures the loan. If a deal goes wrong, your home is on the line.',
						'Rising rates raise your payment.',
						'Banks can freeze or lower credit lines in a downturn, so don’t count on it as your only reserve.'
					])
				],
				calculators: []
			},
			{
				id: 'refinancing',
				name: 'Refinancing and cash-out',
				icon: 'refresh',
				note: 'A new loan to lower the rate or pull cash out',
				status: 'draft',
				summary:
					'A refinance replaces your loan with a new one, to lower your rate or payment, change the loan’s length, or pull cash out of your equity.',
				sections: [
					s('Two kinds', [
						'Rate-and-term: a new rate or length, with no cash out.',
						'Cash-out: a bigger loan than you owe, and you keep the difference. For rentals, lenders usually lend up to 70 to 75 percent of the value.'
					]),
					s('When it makes sense', [
						'Rates have fallen enough that the savings beat the closing costs in a reasonable time.',
						'You’ve added value, as in BRRRR, and want your cash back for the next deal.',
						'You want to move from a short, expensive loan, like hard money, to a long-term one.'
					]),
					s('Watch for', [
						'Closing costs, which can be several percent of the loan.',
						'Waiting periods: many lenders require you to own the property for some months first.',
						'A higher payment after cash-out. Make sure the rental still cash flows.'
					])
				],
				calculators: ['refinance']
			},
			{
				id: 'commercial-loans',
				name: 'Commercial and portfolio loans',
				icon: 'briefcase',
				note: 'Five-plus units and loans held by the bank',
				status: 'draft',
				summary:
					'Commercial loans are for five or more units and other commercial property. Portfolio loans are held by the bank that makes them, so they can bend the usual rules. Both lean on the property’s income.',
				sections: [
					s('Commercial loans', [
						'Based mostly on the property’s net operating income and how well it covers the payment.',
						'Down payments are often 20 to 35 percent.',
						'Terms are often five to ten years, with a large balance due at the end that you refinance or pay off.'
					]),
					s('Portfolio loans', [
						'Made by local banks and credit unions that keep the loan instead of selling it.',
						'They can lend on properties or borrowers that don’t fit standard rules, like many properties on one loan.',
						'Build a relationship: banks lend more easily to people who bank with them.'
					]),
					s('What to ask', [
						'The rate, how long it’s fixed, the fees and any prepayment penalty.',
						'Whether you have to sign a personal guarantee.'
					])
				],
				calculators: ['commercial']
			},
			{
				id: 'seller-financing',
				name: 'Seller financing',
				icon: 'people',
				note: 'The seller is the bank',
				status: 'draft',
				summary:
					'With seller financing, the seller is the bank. Instead of getting all the money at closing, they take a down payment and you pay them over time.',
				sections: [
					s('When sellers agree', [
						'They own the home free and clear, or close to it.',
						'They want monthly income, or want to spread out the taxes on their gain.',
						'The property is hard to finance with a bank, or the seller wants a fast close.'
					]),
					s('What you negotiate', [
						'Price, down payment, rate, monthly payment and how long until the balance is due.',
						'You can often trade a higher price for a lower rate, or a bigger down payment for better terms.'
					]),
					s('Protect both sides', [
						'Use a real estate attorney to write the promissory note and the mortgage or deed of trust.',
						'Get title insurance, and record the documents.',
						'Plan how you’ll pay the balance when it comes due, usually with a refinance.'
					])
				],
				calculators: []
			},
			t(
				'choosing-a-lender',
				'Choosing a lender',
				'search',
				'Compare at least three, and ask the right questions',
				'Your lender can make or break a deal. Talk to several before you shop, and pick one who knows investors.',
				[
					s('Ask every lender', [
						'Which loans do you offer for my plan, and what are the down payment and reserve rules?',
						'What are your rate, points and lender fees? Ask for a Loan Estimate to compare.',
						'How fast can you close, and how do you handle appraisals?',
						'Do you count rental income, and how?'
					]),
					s('Types of lenders', [
						'Banks and credit unions, mortgage brokers who shop many lenders, and investor-focused lenders for DSCR, hard money and portfolio loans.'
					])
				],
				['afford', 'refinance'],
				'loan-playbook'
			),
			t(
				'credit-scores',
				'Credit scores',
				'chart',
				'What lenders look at and how to improve it',
				'Your credit score affects which loans you qualify for and the rate you pay. Small improvements can save thousands.',
				[
					s('What moves your score', [
						'Paying on time matters most.',
						'Keep credit card balances low compared with your limits.',
						'Avoid opening lots of new accounts right before you apply for a mortgage.'
					]),
					s('Before you apply', [
						'Pull your free credit reports and dispute any errors.',
						'Don’t take on new debt, like a car loan, while you’re buying.',
						'Ask your lender which score they use and the score that gets their best pricing.'
					])
				]
			),
			t(
				'saving-for-a-down-payment',
				'Saving for your first deal',
				'currency-dollar',
				'Down payment, closing costs and reserves',
				'You need more than a down payment. Plan for closing costs, repairs and a cushion after you buy.',
				[
					s('What to save for', [
						'Down payment: from 0–5% for owner-occupied loans to 20–25% for investment loans.',
						'Closing costs: often a few percent of the price.',
						'Reserves: money left over for repairs and vacancies. Lenders often require some.'
					]),
					s('Ways to get there faster', [
						'Set a monthly savings goal and automate it.',
						'Cut your housing cost with a house hack.',
						'Ask about seller credits toward closing costs, and down payment assistance programs in your area.'
					])
				],
				['when-can-i-buy', 'afford']
			)
		]
	},
	{
		id: 'insurance',
		name: 'Insurance',
		icon: 'shield',
		note: 'What investors need to know about insuring a property',
		intro:
			'How property insurance works for investors: the right policy, deductibles and premiums, short-term rentals, what drives prices up, where it’s hardest to get, and how to shop.',
		disclaimer:
			'General education, not insurance advice. Coverage and prices vary by state, company and property. Confirm every policy’s details with a licensed agent.',
		topics: [
			{
				id: 'policy-types',
				name: 'The right policy for each property',
				icon: 'home',
				note: 'Homeowner, landlord, condo and vacant policies',
				status: 'draft',
				summary:
					'The policy has to match how the property is used. A homeowner policy on a rental, or a regular policy on a short-term rental, can leave you with a denied claim.',
				sections: [
					{
						title: 'The main types',
						points: [
							'Homeowner policy (often called an HO-3): for the home you live in, including a house hack where you live on site.',
							'Landlord or dwelling policy (often called a DP-3, or DP-1 for a basic one): for a long-term rental you don’t live in. It covers the building, your liability as the owner and usually lost rent, but not the tenant’s belongings.',
							'Condo policy (HO-6): covers the inside of your unit and what the HOA’s master policy doesn’t. Read the HOA policy to see where its coverage stops.',
							'Short-term rental policy: built for nightly guests (see the short-term rental topic).',
							'Vacant home or builder’s risk policy: for a property sitting empty or under a big rehab.'
						]
					},
					{
						title: 'What a good policy covers',
						points: [
							'Dwelling: the cost to rebuild, not the market value or the price you paid.',
							'Other structures: a garage, fence or shed.',
							'Liability: if someone is hurt on the property. Investors usually carry more than the minimum.',
							'Loss of rent: replaces rent while a covered repair makes the unit unlivable. Make sure every rental has it.',
							'Replacement cost vs. actual cash value: replacement cost pays to fix it new; actual cash value subtracts wear and age and pays much less.'
						]
					},
					{
						title: 'Common gaps',
						points: [
							'Flood is not covered by standard policies. It’s a separate policy, and the federal flood program usually has a 30-day wait before it starts.',
							'Earthquake is usually separate too.',
							'Vacancy: many policies limit or drop coverage once a property sits empty for a set time, often around 60 days. Tell your agent before a long vacancy or a rehab.'
						]
					}
				],
				calculators: ['cash-flow'],
				guide: ''
			},
			{
				id: 'deductibles-and-premiums',
				name: 'Deductibles and premiums',
				icon: 'receipt',
				note: 'How to trade one against the other',
				status: 'draft',
				summary:
					'The premium is what you pay every year. The deductible is what you pay before the insurer pays a claim. Raising one lowers the other.',
				sections: [
					{
						title: 'Picking a deductible',
						points: [
							'A higher deductible lowers your premium. It only makes sense if your reserves can cover it on every property at once.',
							'Many investors treat insurance as protection against big losses, not small repairs, and pay small fixes themselves.',
							'Small claims can raise your rates or get a policy dropped, so a low deductible often isn’t worth the cost.'
						]
					},
					{
						title: 'Percentage deductibles',
						points: [
							'In storm areas, wind, hail or hurricane deductibles are often a percentage of the dwelling coverage, not a flat amount.',
							'Example: a 2% hurricane deductible on $400,000 of dwelling coverage means you pay the first $8,000 of a hurricane claim.',
							'Read the declarations page for every deductible, not just the main one.'
						]
					},
					{
						title: 'Put the real number in your analysis',
						points: [
							'Get a real quote during your inspection period, not after closing. Online estimates can be far off.',
							'Plan for increases. Premiums have risen sharply in many states, so a deal that only works at today’s premium is a risky deal.'
						]
					}
				],
				calculators: ['cash-flow', 'home-cost'],
				guide: ''
			},
			{
				id: 'short-term-rental-insurance',
				name: 'Short-term rental insurance',
				icon: 'star',
				note: 'Why a regular policy isn’t enough for nightly guests',
				status: 'draft',
				summary:
					'Renting nightly is a business. Most homeowner and landlord policies exclude or limit it, so a short-term rental needs a policy written for short-term rentals.',
				sections: [
					{
						title: 'Why you need a short-term rental policy',
						points: [
							'Standard homeowner and long-term landlord policies often exclude business use or stays under 30 days.',
							'Tell your insurer exactly how you use the property. A claim can be denied if the use wasn’t disclosed.'
						]
					},
					{
						title: 'What to look for',
						points: [
							'Liability coverage for guests, often $1 million or more.',
							'Loss of income for cancelled bookings while a covered repair is made.',
							'Contents: furniture, linens, electronics and supplies.',
							'Coverage for guest damage and theft.',
							'Coverage for extras like pools, hot tubs, docks and bikes. Some policies exclude them unless they’re listed.'
						]
					},
					{
						title: 'Platform protections aren’t insurance',
						points: [
							'Booking sites offer host damage and liability programs. They have limits and exclusions and don’t replace your own policy.',
							'Use them as a backup, not your main coverage.'
						]
					},
					{
						title: 'Mid-term rentals',
						points: [
							'Stays of 30 days or more sometimes fit a landlord policy and sometimes don’t. Ask how your insurer treats furnished stays of a month or more.'
						]
					}
				],
				calculators: ['short-term', 'mid-term'],
				guide: ''
			},
			{
				id: 'what-raises-prices',
				name: 'What makes premiums go up',
				icon: 'growth',
				note: 'The property, the location and you',
				status: 'draft',
				summary:
					'Insurers price the risk of a claim and the cost to rebuild. Some of that you can change before you buy; some you can’t.',
				sections: [
					{
						title: 'The location',
						points: [
							'Weather risk: hurricanes, hail, tornadoes, wildfire and flood zones.',
							'Rebuilding costs: labor and materials in that area.',
							'Fewer insurers: when companies stop writing policies in an area, prices go up and choices go down.'
						]
					},
					{
						title: 'The property',
						points: [
							'Roof age and material: often the biggest single factor. An old roof can mean a higher premium, payment only for the roof’s depreciated value, or no policy at all.',
							'Old electrical, plumbing or heating systems.',
							'Pools, trampolines and some dog breeds add liability risk.',
							'Vacancy, and the distance to a fire hydrant and fire station.'
						]
					},
					{
						title: 'You',
						points: [
							'Your claims history. Insurers share it through a national claims database.',
							'Your credit-based insurance score, in states that allow it.',
							'How much coverage and what deductible you choose.'
						]
					},
					{
						title: 'What can lower it',
						points: [
							'A new roof, impact-rated windows and storm shutters. In Florida, a wind mitigation inspection can earn credits.',
							'Monitored alarms, water leak sensors and automatic water shutoffs.',
							'Updating older electrical and plumbing.',
							'Bundling and a higher deductible (see the other topics).'
						]
					}
				],
				calculators: ['cash-flow'],
				guide: ''
			},
			{
				id: 'hardest-states',
				name: 'Where insurance is hardest and most expensive',
				icon: 'map',
				note: 'Check insurance before you pick a market',
				status: 'draft',
				summary:
					'In some states, insurance can decide whether a deal works. Get a quote before you pick a market, not after you’re under contract.',
				sections: [
					{
						title: 'Most expensive states (2026 averages)',
						points: [
							'Florida is the most expensive by far, averaging about $8,471 a year, roughly three times the national average of about $2,872.',
							'Nebraska, Colorado, Oklahoma, Kansas and Louisiana also average over $5,000 a year.',
							'Hail and severe storms drive the Plains states; hurricanes drive Florida and Louisiana.',
							'Source: Insurance.com 2026 rate study, for a policy with $300,000 of dwelling coverage. Your quote will differ.'
						]
					},
					{
						title: 'Hardest to get coverage',
						points: [
							'Florida has the highest share of policies dropped at renewal.',
							'California and Florida have seen insurers stop renewing policies or leave the state. Many owners end up on the state’s insurer of last resort, which costs more and often covers less.',
							'In wildfire areas, insurers may require clearing brush and plants around the house before they’ll write a policy.'
						]
					},
					{
						title: 'What to do about it',
						points: [
							'Get a quote for the exact address before you make an offer, and add it to your numbers.',
							'Ask local agents how many companies are still writing new policies there.',
							'Compare markets with insurance included. A cheap house with an $8,000 premium can cash flow worse than a pricier house with a $2,000 one.'
						]
					}
				],
				calculators: ['cash-flow', 'rental-strategy'],
				guide: 'long-distance'
			},
			{
				id: 'bundling',
				name: 'Bundling and umbrella policies',
				icon: 'layers',
				note: 'Save money and protect more of what you own',
				status: 'draft',
				summary:
					'Putting more of your policies with one company can earn discounts, and an umbrella policy adds liability protection on top of all of them.',
				sections: [
					{
						title: 'Bundling',
						points: [
							'Home and auto with the same insurer is the most common discount.',
							'Some insurers offer portfolio or multi-property policies that cover several rentals under one policy and one renewal date.',
							'Compare the bundle with buying each policy separately. A bundle isn’t always cheaper.'
						]
					},
					{
						title: 'Umbrella policies',
						points: [
							'An umbrella adds liability coverage, often $1 million or more, on top of your home, rental and auto policies.',
							'It usually costs little for the protection, and the insurer may require minimum liability limits on your other policies first.',
							'Make sure it covers your rentals. Some personal umbrellas leave them out.'
						]
					},
					{
						title: 'If you own in an LLC',
						points: [
							'The policy should name the owner on the deed. If the LLC owns it, the LLC should be the insured, or listed as an additional insured.',
							'Ask an attorney and your agent how to set this up so your coverage matches your ownership.'
						]
					}
				],
				calculators: [],
				guide: ''
			},
			{
				id: 'how-to-shop',
				name: 'How to shop for insurance',
				icon: 'search',
				note: 'Compare coverage, not just price',
				status: 'draft',
				summary:
					'The cheapest quote is often the one with the least coverage. Compare the same coverage across several quotes.',
				sections: [
					{
						title: 'Where to get quotes',
						points: [
							'An independent agent or broker can quote many companies at once. That helps most in hard markets.',
							'Get at least three quotes, and include a company that specializes in investors or short-term rentals if that fits the property.'
						]
					},
					{
						title: 'Compare line by line',
						points: [
							'Dwelling amount and whether it pays replacement cost or actual cash value.',
							'Every deductible, including wind, hail and hurricane.',
							'Liability limits, loss of rent, and coverage for your use (long-term, short-term or vacant).',
							'Exclusions, the roof settlement terms and the vacancy rules.'
						]
					},
					{
						title: 'When to shop',
						points: [
							'Before you make an offer in a high-cost state, and again during your inspection period.',
							'Every year at renewal. Premiums change, and loyalty rarely gets you the best price.',
							'Have the inspection report ready. Insurers ask about the roof, electrical, plumbing and heating.'
						]
					}
				],
				calculators: ['cash-flow'],
				guide: 'deal-checklist'
			},
			{
				id: 'escrow',
				name: 'Insurance in your mortgage payment',
				icon: 'bank',
				note: 'How escrow works and why your payment changes',
				status: 'draft',
				summary:
					'Most lenders collect your insurance and property taxes with your monthly mortgage payment and pay the bills for you. That’s called escrow.',
				sections: [
					{
						title: 'How escrow works',
						points: [
							'Part of each payment goes into an escrow account. The lender pays your premium and property taxes from it when they’re due.',
							'Lenders require insurance and must be listed on the policy as the mortgagee. If the policy lapses, the lender can buy expensive coverage and charge you for it.'
						]
					},
					{
						title: 'Why your payment goes up',
						points: [
							'Once a year the lender reviews the account. If your premium or taxes rose, your payment rises, and you may owe a shortage.',
							'This is why a rental’s payment can jump even on a fixed-rate loan. Watch your premium at every renewal.',
							'If you switch insurers, send the new policy to your lender so it pays the right company.'
						]
					},
					{
						title: 'Paying it yourself',
						points: [
							'Some loans let you waive escrow and pay insurance and taxes yourself, sometimes for a fee or with a bigger down payment.',
							'It gives you control, but you must set the money aside and never let a policy lapse.'
						]
					}
				],
				calculators: ['home-cost', 'afford'],
				guide: 'loan-playbook'
			},
			{
				id: 'claims',
				name: 'Filing claims the smart way',
				icon: 'clock',
				note: 'When to file and how to protect yourself',
				status: 'draft',
				summary:
					'Insurance is for big losses. Know when a claim is worth filing and how to document it so it gets paid.',
				sections: [
					{
						title: 'Before anything happens',
						points: [
							'Take photos and video of every property, inside and out, at closing and after each turnover.',
							'Keep receipts for upgrades, like a new roof or HVAC, to prove their age and value.'
						]
					},
					{
						title: 'When something happens',
						points: [
							'Stop further damage right away, for example by shutting off water or tarping a roof. Policies expect you to prevent more loss.',
							'Document everything before cleanup, and keep every receipt.',
							'If the loss is close to your deductible, paying it yourself is often smarter. Claims stay on your record for years.'
						]
					}
				],
				calculators: [],
				guide: ''
			}
		]
	},
	{
		id: 'taxes',
		name: 'Taxes',
		icon: 'receipt',
		note: 'How real estate lowers your taxes, and the rules to know',
		intro: 'The tax rules that matter most to real estate investors, in plain English.',
		disclaimer:
			'General education, not tax advice. Tax rules change and depend on your situation. Work with a CPA who knows real estate before you act.',
		topics: [
			t(
				'depreciation',
				'Depreciation',
				'growth',
				'The deduction that makes rentals tax-friendly',
				'Depreciation lets you deduct the cost of a building over time, even while it may be gaining value. It’s the main reason rental income is often taxed lightly.',
				[
					s('How it works', [
						'Residential rentals are depreciated over 27.5 years; commercial buildings over 39 years.',
						'Only the building depreciates, not the land. Your county assessor’s split between land and building is a common starting point.',
						'Improvements you make, like a new roof, are depreciated too, often over their own schedule.'
					]),
					s('The catch: recapture', [
						'When you sell, the depreciation you took (or could have taken) is “recaptured” and taxed, at up to 25%.',
						'A 1031 exchange can defer it (see that topic).'
					])
				],
				['better-than-cash-flow', 'taxes']
			),
			t(
				'cost-segregation-and-bonus-depreciation',
				'Cost segregation and bonus depreciation',
				'layers',
				'Take years of depreciation up front',
				'A cost segregation study splits a property into parts with shorter lives, like appliances, flooring and landscaping, so you can deduct them much faster.',
				[
					s('Bonus depreciation', [
						'The One Big Beautiful Bill Act (July 2025) made 100% bonus depreciation permanent for qualifying property acquired after January 19, 2025.',
						'That means the short-life parts a cost segregation study finds can often be deducted in the first year.'
					]),
					s('Is it worth it?', [
						'Studies cost money, so they usually make the most sense on larger or more expensive properties.',
						'The deduction only helps you if you can use the loss. See passive losses, the short-term rental rules and real estate professional status.',
						'Faster depreciation means more recapture when you sell, unless you exchange.'
					])
				],
				['taxes']
			),
			t(
				'passive-losses',
				'Passive losses and the $25,000 allowance',
				'scale',
				'Why rental losses often can’t offset your paycheck',
				'Rental income and losses are usually “passive,” which means losses generally can only offset other passive income, not your W-2 wages.',
				[
					s('The rules', [
						'If you actively participate, up to $25,000 of rental losses a year can offset other income.',
						'That allowance phases out as modified adjusted gross income goes from $100,000 to $150,000.',
						'Losses you can’t use carry forward and can be used later, including when you sell.'
					]),
					s('Ways around the limit', [
						'Real estate professional status (next topic).',
						'Short-term rentals that qualify for different treatment (the short-term rental topic).'
					])
				],
				['taxes']
			),
			t(
				'real-estate-professional-status',
				'Real estate professional status',
				'briefcase',
				'When rental losses can offset any income',
				'If you qualify as a real estate professional and materially participate in your rentals, rental losses aren’t limited by the passive rules.',
				[
					s('The tests', [
						'More than 750 hours a year in real property businesses you materially participate in.',
						'More than half of all your working hours spent in those businesses. A full-time W-2 job usually makes this impossible.',
						'Material participation in the rentals themselves.'
					]),
					s('Keep proof', [
						'Keep a detailed log of hours: dates, what you did and how long. The IRS often asks for it.',
						'For married couples, one spouse can qualify for the household.'
					])
				],
				['taxes']
			),
			t(
				'short-term-rental-tax-strategy',
				'The short-term rental tax strategy',
				'star',
				'How short stays can change the tax picture',
				'A short-term rental where the average guest stay is seven days or less usually isn’t treated as a “rental activity” for the passive rules. If you materially participate, losses may offset other income.',
				[
					s('What has to be true', [
						'Average stay of seven days or less across the year.',
						'Material participation: for example, more than 100 hours and more than anyone else, or 500+ hours. Cleaners and co-hosts count against you.',
						'Keep a log of your hours and what you did.'
					]),
					s('Why investors use it', [
						'Paired with cost segregation and bonus depreciation, it can create a large first-year loss.',
						'It’s audited often. Do it with a CPA, not on your own.'
					])
				],
				['short-term', 'taxes']
			),
			t(
				'1031-exchange',
				'1031 exchanges',
				'refresh',
				'Sell and buy again without paying tax now',
				'A 1031 exchange lets you sell an investment property and buy another one while deferring the capital gains and depreciation recapture taxes.',
				[
					s('The rules', [
						'Both properties must be held for investment or business; your home doesn’t count.',
						'Use a qualified intermediary. If the sale money touches your account, the exchange fails.',
						'Identify replacement properties within 45 days of the sale and close within 180 days.',
						'Buy equal or greater value and reinvest all the cash to defer all the tax. Cash you keep (“boot”) is taxed.'
					]),
					s('Why it matters', [
						'You can trade up, from small rentals to bigger ones, or from a high-tax-bill market to a better one, without losing a chunk to taxes.',
						'Many investors exchange again and again.'
					])
				],
				['sell-or-keep']
			),
			t(
				'selling-your-home',
				'Selling a home you lived in',
				'key',
				'The home sale exclusion and what it means for house hackers',
				'If you owned and lived in a home for at least two of the last five years, up to $250,000 of gain ($500,000 for married couples filing jointly) can be tax-free.',
				[
					s('For house hackers and sneaky renters', [
						'Moving out and renting the home doesn’t end the exclusion right away. You have a window within the five-year rule.',
						'Depreciation you took while it was a rental isn’t covered and is taxed when you sell.',
						'Time it with your CPA before you list, especially if the home was a rental first.'
					])
				],
				['sell-or-keep', 'build-a-portfolio']
			),
			t(
				'deductions-and-records',
				'Deductions and record keeping',
				'spreadsheet',
				'What you can write off and how to prove it',
				'Rental expenses are generally deductible against rental income. Good records turn into real savings.',
				[
					s('Common deductions', [
						'Mortgage interest, property taxes, insurance, repairs and maintenance, property management, utilities you pay, advertising, legal and accounting fees, and travel to your rentals.',
						'Repairs are deducted now; improvements are depreciated. Ask your CPA where the line falls.'
					]),
					s('Records', [
						'Use a separate bank account and card for your rentals.',
						'Save every receipt and keep a mileage log.',
						'Bookkeeping software or a simple spreadsheet, updated monthly, saves money at tax time.'
					])
				],
				['taxes']
			),
			t(
				'finding-a-cpa',
				'Finding a CPA',
				'people',
				'Hire one who knows real estate',
				'A CPA who works with investors can save you far more than they cost. Find one before you buy, not at tax time.',
				[
					s('Ask every CPA', [
						'How many of your clients own rental property?',
						'Do you own rentals yourself?',
						'How do you handle depreciation, cost segregation and short-term rental rules?',
						'Do you help with planning during the year, or only filing?'
					]),
					s('Bring them in early', [
						'Talk to them before you buy, form an LLC or sell a property. The best tax moves happen before the deal, not after.'
					])
				]
			)
		]
	},
	{
		id: 'property-management',
		name: 'Property management',
		icon: 'people',
		note: 'Run your rentals yourself or hire it out',
		intro: 'How to manage rentals well, whether you do it yourself or hire a property manager.',
		disclaimer:
			'General education. Landlord-tenant law is different in every state and many cities. Check local rules before you act.',
		topics: [
			t(
				'self-manage-or-hire',
				'Self-manage or hire a manager',
				'scale',
				'What each costs you in money and time',
				'Self-managing saves the fee but costs your time. A good manager costs money but lets you scale and invest long-distance.',
				[
					s('What managers usually charge', [
						'A monthly fee, often a percentage of collected rent.',
						'A leasing fee when they place a new tenant, plus possible fees for renewals, maintenance markups and evictions.',
						'Get every fee in writing and run it through your numbers.'
					]),
					s('When to hire', [
						'You live far away, have a full schedule, or own more units than you can answer calls for.',
						'Self-managing your first property teaches you what to expect from a manager later.'
					])
				],
				['cash-flow']
			),
			t(
				'hiring-a-manager',
				'Hiring a property manager',
				'search',
				'Questions that filter out the bad ones',
				'Interview at least three managers. Judge them by their numbers and their process, not their promises.',
				[
					s('Ask every manager', [
						'How many doors do you manage, and how many per manager?',
						'What’s your average vacancy, days to lease and tenant turnover?',
						'How do you screen tenants, and what are your criteria?',
						'How do you handle maintenance and approve repairs above a set amount?',
						'What reports do I get, and how often?',
						'Can I see your management agreement, including how to cancel it?'
					]),
					s('Red flags', [
						'Can’t give you numbers, slow to answer during the interview, or a contract that’s hard to exit.'
					])
				]
			),
			t(
				'screening-and-leases',
				'Screening and leases',
				'verify',
				'The best way to avoid problems is to pick the right tenant',
				'Most landlord problems start with the wrong tenant. Written criteria and a strong lease prevent most of them.',
				[
					s('Screening', [
						'Write your criteria before you advertise: income, credit, rental history, eviction history and references.',
						'Apply them the same way to every applicant. Fair housing laws apply.',
						'Verify income and call past landlords, not just the current one.'
					]),
					s('The lease', [
						'Use a lease written for your state.',
						'Cover rent, due date, late fees, deposit, pets, maintenance responsibilities, entry notice and renewal.',
						'Do a move-in inspection with photos, signed by the tenant.'
					])
				]
			),
			t(
				'maintenance-and-reserves',
				'Maintenance and reserves',
				'wrench',
				'Plan for repairs before they happen',
				'Every rental needs repairs. Reserves turn a big repair from a crisis into a line item.',
				[
					s('Budgeting', [
						'Set aside money every month for repairs and for big-ticket items like roofs, HVAC and water heaters.',
						'Know the age of each major system; the Construction subject shows typical lifespans.'
					]),
					s('Running maintenance', [
						'Take requests in writing through an app or portal.',
						'Build a list of reliable vendors before you need them.',
						'Fix small things fast. Small leaks become big claims.'
					])
				],
				['cash-flow', 'rehab']
			),
			t(
				'turnovers-and-evictions',
				'Turnovers and evictions',
				'refresh',
				'Keep vacancies short and follow the law',
				'Turnovers are where rentals lose money. Evictions are rare with good screening, but you need to know the process.',
				[
					s('Turnovers', [
						'Market the unit before the current tenant leaves.',
						'Do a move-out inspection against the move-in photos, and return the deposit on your state’s timeline.',
						'Keep turnover work simple and durable: paint, flooring and fixtures that last.'
					]),
					s('Evictions', [
						'Follow your state’s process exactly: proper notice, court filing and law enforcement for the lockout.',
						'Never change locks, remove belongings or shut off utilities yourself. “Self-help” evictions are illegal in most states.',
						'Use a local eviction attorney or service.'
					])
				]
			),
			t(
				'short-term-rental-management',
				'Managing short-term rentals',
				'star',
				'Guests, cleaners and pricing',
				'Short-term rentals are a hospitality business. The best ones run on systems.',
				[
					s('The systems', [
						'Reliable cleaners with a checklist and photos after every stay.',
						'Dynamic pricing tools that adjust nightly rates for demand.',
						'Automated guest messages, a guidebook and smart locks.',
						'Check local permits, taxes and HOA rules before you list.'
					]),
					s('Self-manage, co-host or hire', [
						'Self-managing keeps the most money; a co-host or full-service manager costs a larger share of revenue than long-term management.',
						'Coast to Coast Getaways is a David Greene company that manages short-term rentals.'
					])
				],
				['short-term', 'mid-term']
			),
			t(
				'collecting-rent',
				'Collecting rent',
				'currency-dollar',
				'Make it easy to pay and clear what happens when they don’t',
				'Steady rent starts with a simple way to pay and a policy you enforce the same way every time.',
				[
					s('Set it up', [
						'Use online rent payments so tenants can pay automatically.',
						'Put the due date, grace period and late fee in the lease. Follow your state’s limits on late fees.'
					]),
					s('When rent is late', [
						'Reach out right away and in writing.',
						'Follow the same steps for every tenant, and follow your state’s notice rules.',
						'Talk to an attorney before you start an eviction. See Turnovers and evictions.'
					])
				]
			),
			t(
				'repair-requests',
				'Handling repair requests',
				'wrench',
				'Fast answers keep good tenants',
				'Tenants stay longer when repairs are handled quickly. A simple system keeps small problems from getting expensive.',
				[
					s('A simple system', [
						'Give tenants one way to submit requests, with photos.',
						'Sort requests by urgency: emergencies like no heat, no water or leaks get fixed right away.',
						'Keep a list of trusted plumbers, electricians and handymen before you need them.'
					]),
					s('Keep records', [
						'Log every request, what was done and what it cost.',
						'Records help at tax time, at move-out and if there’s ever a dispute.'
					])
				]
			),
			t(
				'renewals-and-rent-increases',
				'Renewals and rent increases',
				'calendar',
				'Keep good tenants and keep up with the market',
				'Turnover is expensive. Renewing a good tenant at a fair rent usually beats finding a new one.',
				[
					s('Renewals', [
						'Start the conversation two to three months before the lease ends.',
						'Check market rents first so your offer is fair.'
					]),
					s('Raising rent', [
						'Small, regular increases are easier on tenants than big jumps.',
						'Give the written notice your state requires, and check for rent control rules in your city.'
					])
				],
				['cash-flow']
			)
		]
	},
	{
		id: 'inspections',
		name: 'Inspections',
		icon: 'eye',
		note: 'What to inspect, and what to do with the report',
		intro:
			'How inspections protect you before you buy, which ones to order, and how to use the report.',
		topics: [
			t(
				'types-of-inspections',
				'Types of inspections',
				'layers',
				'The general inspection and the add-ons that matter',
				'A general home inspection is the start. Add specialty inspections when the property or the report calls for them.',
				[
					s('The general inspection', [
						'A visual check of the roof, structure, plumbing, electrical, heating and cooling, and more.',
						'It doesn’t open walls or check everything in depth; it flags what needs a specialist.'
					]),
					s('Common add-ons', [
						'Sewer scope: a camera down the main line. Older homes and big trees make it a must.',
						'Roof inspection, HVAC inspection, and a structural engineer for foundation concerns.',
						'Termite or wood-destroying pest inspection (some loans require it).',
						'Mold, radon, lead paint (pre-1978 homes) and pool inspections when they apply.',
						'In Florida, a 4-point and wind mitigation inspection can affect insurance.'
					])
				],
				['rehab'],
				'deal-checklist'
			),
			t(
				'the-inspection-period',
				'Your inspection period',
				'clock',
				'Use every day of it',
				'Most contracts give you a set number of days to inspect and back out or renegotiate. Schedule inspections the day you’re under contract.',
				[
					s('Do this right away', [
						'Book the general inspector and any specialists on day one.',
						'Get repair bids from contractors while you still have time to negotiate.',
						'Get an insurance quote using what the inspection finds about the roof and systems.'
					]),
					s('Multifamily', [
						'Inspect every unit, not just the empty one. Confirm each unit is legal and permitted.'
					])
				],
				['rehab', 'max-offer']
			),
			t(
				'reading-the-report',
				'Reading the report',
				'sheet',
				'Sort the findings into what matters',
				'Reports are long and every house has issues. Sort findings so you negotiate the ones that matter.',
				[
					s('Sort into three groups', [
						'Safety and big money: roof, foundation, electrical hazards, sewer, water intrusion, HVAC near the end of its life.',
						'Normal wear: small fixes any owner handles.',
						'Cosmetic: ignore for negotiating.'
					]),
					s('Get prices', [
						'Turn the big items into dollar amounts with contractor bids, then re-run your numbers.'
					])
				],
				['rehab']
			),
			t(
				'negotiating-after-inspection',
				'Negotiating after the inspection',
				'tag',
				'Repairs, credits or a lower price',
				'Ask for what matters, backed by bids. Credits are often better than seller repairs.',
				[
					s('Your options', [
						'A credit at closing, which you control and use for the work yourself.',
						'A price reduction.',
						'Seller repairs, with receipts and a re-inspection.',
						'Walking away if the numbers no longer work.'
					]),
					s('Tips', [
						'Lenders limit how much credit a seller can give, so check with your loan officer.',
						'See the Negotiating subject for more.'
					])
				],
				['max-offer']
			)
		]
	},
	{
		id: 'escrow-period',
		name: 'The escrow period',
		icon: 'calendar',
		note: 'What happens between accepted offer and keys',
		intro:
			'What happens from the day your offer is accepted to the day you get the keys, and how to keep the deal on track. Timelines and steps vary by state and loan.',
		topics: [
			t(
				'timeline',
				'The timeline, step by step',
				'calendar',
				'A typical 30 to 45 days',
				'Most financed purchases take about 30 to 45 days from accepted offer to closing. Here’s the usual order.',
				[
					s('The steps', [
						'Offer accepted, and the contract goes to escrow or the title company.',
						'Earnest money deposited, usually within a few days.',
						'Inspections during your inspection period.',
						'Loan application completed, then processing and underwriting.',
						'Appraisal ordered by the lender.',
						'Title search and title insurance.',
						'Homeowner’s insurance bound.',
						'Contingencies removed or waived as each deadline passes.',
						'Loan approval and “clear to close.”',
						'Closing Disclosure delivered at least three business days before closing.',
						'Final walkthrough, signing, funding and recording. Then you get the keys.'
					])
				],
				['when-can-i-buy']
			),
			t(
				'earnest-money-and-contingencies',
				'Earnest money and contingencies',
				'shield',
				'How you protect your deposit',
				'Earnest money shows the seller you’re serious. Contingencies are the conditions that let you cancel and keep it.',
				[
					s('Common contingencies', [
						'Inspection: lets you cancel or renegotiate after inspecting.',
						'Appraisal: protects you if the home appraises below the price.',
						'Loan: protects you if financing falls through.',
						'Others can include selling your home, HOA documents or title review.'
					]),
					s('Watch the deadlines', [
						'Every contingency has a deadline. Miss it and your deposit may be at risk.',
						'Put every date on your calendar the day you go under contract.'
					])
				]
			),
			t(
				'appraisal-and-underwriting',
				'Appraisal and underwriting',
				'bank',
				'What the lender is checking',
				'Underwriting confirms you can repay the loan. The appraisal confirms the property is worth the loan.',
				[
					s('Underwriting', [
						'Expect requests for pay stubs, bank statements, tax returns and explanations. Answer fast.',
						'For rentals, leases and rent estimates may be part of qualifying.'
					]),
					s('If the appraisal comes in low', [
						'Ask the seller to lower the price, cover the gap with cash, split the difference, or challenge the appraisal with better comps.',
						'Your appraisal contingency may let you cancel.'
					])
				],
				['dscr', 'refinance']
			),
			t(
				'title-and-closing',
				'Title, closing costs and closing day',
				'receipt',
				'What you’re paying for and what to check',
				'Title work makes sure you get clean ownership. Closing costs cover the loan, title, escrow and prepaid items.',
				[
					s('Title', [
						'The title company searches for liens, judgments and ownership problems.',
						'Owner’s title insurance protects you; the lender’s policy protects the lender.'
					]),
					s('Closing costs', [
						'Lender fees, title and escrow fees, recording fees, and prepaid taxes, insurance and interest.',
						'Compare your Closing Disclosure to your Loan Estimate and ask about anything that changed.'
					])
				],
				['home-cost']
			),
			t(
				'mistakes-to-avoid',
				'Mistakes to avoid during escrow',
				'block',
				'The things that blow up closings',
				'Most closings that fall apart do so for avoidable reasons.',
				[
					s('Don’t', [
						'Open new credit, buy a car or furniture on credit, or change jobs before closing.',
						'Move large sums of money without a paper trail your lender can see.',
						'Miss a contingency deadline.'
					]),
					s('Wire fraud', [
						'Scammers send fake wiring instructions by email. Always call the title company at a number you already know to confirm before you wire money.',
						'Title companies rarely change wiring instructions by email.'
					])
				]
			)
		]
	},
	{
		id: 'investor-terms',
		name: 'Common investor terms',
		icon: 'book',
		note: 'The words investors use, in plain English',
		intro:
			'The terms you’ll hear on the podcast, in the forums and from lenders, explained simply.',
		topics: [
			t(
				'deal-numbers',
				'Deal numbers',
				'calculator',
				'Cash flow, cap rate, cash-on-cash and more',
				'The numbers investors use to judge a deal.',
				[
					s('Terms', [
						'Cash flow: rent left after every expense and the mortgage.',
						'NOI (net operating income): income minus operating expenses, before the mortgage.',
						'Cap rate: NOI divided by the price. A way to compare properties without the loan.',
						'Cash-on-cash return: yearly cash flow divided by the cash you put in.',
						'ARV (after repair value): what it’s worth after the rehab.',
						'Rent-to-price ratio: monthly rent divided by price. The “1% rule” is a quick screen, not a decision.',
						'Gross rent multiplier: price divided by yearly rent.',
						'Equity: value minus what you owe.'
					])
				],
				['cash-flow', 'cap-rate', 'rent-vs-buy']
			),
			t(
				'loan-terms',
				'Loan terms',
				'bank',
				'What your lender is talking about',
				'Words you’ll see on every loan estimate.',
				[
					s('Terms', [
						'PITI: principal, interest, taxes and insurance, your full monthly payment.',
						'LTV (loan-to-value): the loan divided by the property value.',
						'DTI (debt-to-income): your monthly debts divided by your monthly income.',
						'DSCR (debt service coverage ratio): the property’s income divided by its debt payment.',
						'PMI or MIP: mortgage insurance on low-down-payment loans.',
						'Points: fees paid up front to lower the interest rate.',
						'Seasoning: how long you must own a property before a lender will refinance it on the new value.',
						'Prepayment penalty: a fee for paying off some investor loans early.',
						'Escrow account: where your lender holds money for taxes and insurance.'
					])
				],
				['dscr', 'afford'],
				'loan-playbook'
			),
			t(
				'strategy-terms',
				'Strategy terms',
				'grid',
				'BRRRR, house hacking and more',
				'The strategies you’ll hear about most.',
				[
					s('Terms', [
						'BRRRR: buy, rehab, rent, refinance, repeat.',
						'House hacking: live in part of a property and rent the rest.',
						'Sneaky rental: buying a new home with low-down-payment financing every year or two and keeping the last one as a rental.',
						'STR / MTR / LTR: short-term (nightly), mid-term (30+ days, furnished) and long-term (12-month lease) rentals.',
						'Wholesaling: putting a property under contract and selling the contract to another buyer.',
						'Subject-to: buying a property while leaving the seller’s loan in place.',
						'Seller financing: the seller acts as the bank.',
						'Value-add: buying a property you can improve to raise its value or rent.'
					])
				],
				[],
				'brrrr'
			),
			t(
				'buying-and-ownership-terms',
				'Buying and ownership terms',
				'key',
				'Contracts, title and closing',
				'Words from contracts and closings.',
				[
					s('Terms', [
						'Earnest money: your good-faith deposit when the offer is accepted.',
						'Contingency: a condition that lets you cancel the contract.',
						'Escrow (the period): the time between accepted offer and closing, run by a neutral third party.',
						'Title: legal ownership. A deed is the document that transfers it.',
						'Lien: a legal claim against a property, like a mortgage or unpaid taxes.',
						'Closing costs: fees and prepaid items paid at closing.',
						'1031 exchange: selling and buying investment property while deferring taxes.',
						'Depreciation: a yearly tax deduction for the building’s wear.',
						'LLC: a limited liability company, a common way to hold rentals.'
					])
				]
			)
		]
	},
	{
		id: 'legal-and-protection',
		name: 'Legal and protection',
		icon: 'shield',
		note: 'Protect yourself and your properties',
		intro:
			'The basics of protecting yourself as an investor: entities, insurance, leases, fair housing and contracts.',
		disclaimer:
			'This is general education, not legal advice, and it doesn’t create an attorney-client relationship. Laws differ by state and city and change over time. Talk to a licensed attorney in your state before you act.',
		topics: [
			t(
				'llcs-and-entities',
				'LLCs and entities',
				'briefcase',
				'What an LLC does and doesn’t do',
				'Many investors hold rentals in an LLC to separate liability. It helps, but it isn’t a force field.',
				[
					s('What an LLC can do', [
						'Separate a property’s liabilities from your personal assets, if it’s set up and run correctly.',
						'Keep finances clean with its own bank account.'
					]),
					s('What to watch', [
						'Moving a financed property into an LLC can trigger the loan’s due-on-sale clause. Ask your lender and attorney first.',
						'Commingling money or skipping paperwork can let a court ignore the LLC.',
						'Many conventional loans are made to individuals, not LLCs; DSCR loans often lend to LLCs.',
						'Your insurance should name the LLC (see the Insurance subject).'
					])
				]
			),
			t(
				'insurance-first',
				'Insurance is your first line of defense',
				'shield',
				'Coverage before entities',
				'For most investors, the right insurance and an umbrella policy do more to protect them day to day than any entity.',
				[
					s('Basics', [
						'Carry the right policy for how each property is used, with enough liability.',
						'Add an umbrella policy that covers your rentals.',
						'See the Insurance subject for details.'
					])
				]
			),
			t(
				'fair-housing',
				'Fair housing',
				'people',
				'Rules every landlord must follow',
				'Federal law bans housing discrimination based on race, color, religion, sex, national origin, familial status and disability. Many states and cities add more protected groups.',
				[
					s('In practice', [
						'Use written screening criteria and apply them the same way to everyone.',
						'Watch the wording in ads; describe the property, not the tenant you want.',
						'Allow reasonable accommodations, such as assistance animals, under the rules that apply.',
						'Check your state and city for extra protections, like source of income.'
					])
				]
			),
			t(
				'leases-and-landlord-law',
				'Leases and landlord-tenant law',
				'sheet',
				'Your state sets the rules',
				'Security deposits, notice periods, entry rules, late fees and evictions are set by state and local law.',
				[
					s('Get it right', [
						'Use a lease written for your state, and update it when the law changes.',
						'Know your deposit limits and return deadlines.',
						'Follow the legal eviction process. Never lock out a tenant yourself.',
						'Short-term rentals add permits, occupancy taxes and HOA rules.'
					])
				]
			),
			t(
				'contracts',
				'Contracts and deals',
				'tag',
				'Read before you sign',
				'Most investor losses from contracts come from deadlines and terms nobody read.',
				[
					s('Basics', [
						'Know every contingency and its deadline.',
						'Get partnership and private money deals in writing, reviewed by an attorney.',
						'Be careful with creative deals like subject-to and seller financing. They carry legal and lender risks; use an experienced attorney.'
					])
				]
			),
			t(
				'when-to-call-an-attorney',
				'When to call an attorney',
				'help',
				'Worth the fee',
				'Some situations are worth paying for advice up front.',
				[
					s('Call one when', [
						'Setting up entities or moving properties into them.',
						'Partnering, raising money or doing creative financing.',
						'Facing an eviction, a lawsuit, a code violation or a contract dispute.',
						'Buying in a new state for the first time.'
					])
				]
			)
		]
	},
	{
		id: 'exit-strategies',
		name: 'Exit strategies',
		icon: 'navigation',
		note: 'Every way out of a property, and when to use each',
		intro:
			'Every property needs a plan for how you’ll eventually get out, or why you won’t. Know your exit before you buy.',
		disclaimer:
			'General education, not tax or legal advice. Talk to a CPA before you sell or exchange.',
		topics: [
			t(
				'keep-and-hold',
				'Keep and hold',
				'home',
				'Let time do the work',
				'Holding lets equity grow from appreciation, loan paydown and rising rents. It’s the default exit for most long-term investors.',
				[
					s('When to hold', [
						'The property cash flows or is close, the market is growing and you don’t need the equity.',
						'Re-check it every year with the Sell or Keep calculator.'
					])
				],
				['sell-or-keep', 'better-than-cash-flow']
			),
			t(
				'refinance',
				'Refinance',
				'refresh',
				'Pull equity out and keep the property',
				'A cash-out refinance turns equity into cash for the next deal without selling or paying tax on the money.',
				[
					s('Watch out', [
						'A higher loan raises your payment and can kill cash flow.',
						'Check seasoning rules and closing costs.'
					])
				],
				['refinance', 'brrrr']
			),
			t(
				'sell',
				'Sell',
				'tag',
				'Take the gain',
				'Selling turns equity into cash but triggers capital gains and depreciation recapture taxes.',
				[
					s('Before you list', [
						'Estimate taxes with your CPA, and compare the after-tax cash to keeping or exchanging.',
						'Long-term capital gains rates apply after you’ve held it more than a year.',
						'If you lived there two of the last five years, the home sale exclusion may apply (see Taxes).'
					])
				],
				['sell-or-keep']
			),
			t(
				'1031-into-something-better',
				'1031 into something better',
				'growth',
				'Trade up without the tax hit now',
				'Exchange into a bigger property, a better market or more cash flow while deferring taxes.',
				[
					s('Common moves', [
						'Several small rentals into one larger building.',
						'A slow-growth market into a stronger one.',
						'A management-heavy property into an easier one.',
						'See the 1031 topic in Taxes for the deadlines.'
					])
				],
				['sell-or-keep']
			),
			t(
				'change-the-use',
				'Change how it’s used',
				'calendar',
				'Long-term to short- or mid-term, and back',
				'Sometimes the best exit is a new strategy for the same property.',
				[
					s('Options', [
						'Long-term rental into a short-term or mid-term rental for more income.',
						'Short-term back into long-term when rules or demand change.',
						'Your old home into a rental, which is The Sneaky Rental Strategy.'
					])
				],
				['rental-strategy', 'short-term', 'mid-term']
			),
			t(
				'seller-financing-your-sale',
				'Seller-finance your sale',
				'bank',
				'Be the bank',
				'Selling with seller financing can earn interest, attract more buyers and spread the tax on the gain over time.',
				[
					s('Watch out', [
						'If you still have a mortgage, its due-on-sale clause may apply.',
						'Use an attorney and a loan servicer, and screen the buyer like a lender would.'
					])
				]
			),
			t(
				'pass-it-on',
				'Pass it on',
				'people',
				'Estate planning',
				'Under current law, heirs who inherit property usually get a “stepped-up” basis, which can wipe out the built-in capital gain.',
				[
					s('Plan ahead', [
						'Talk to an estate attorney about trusts and how titles are held.',
						'Keep good records so your heirs know what you own and how it’s run.'
					])
				]
			)
		]
	},
	{
		id: 'portfolio-architecture',
		name: 'Portfolio architecture',
		icon: 'perspective',
		note: 'Design your portfolio the way David teaches it',
		intro:
			'Don’t just collect properties. Design a portfolio where each property has a job and the whole thing moves you toward freedom.',
		disclaimer:
			'Draft outline built from David’s books. David will replace it with his full Portfolio Architecture teaching.',
		topics: [
			t(
				'start-with-the-end',
				'Start with the end in mind',
				'navigation',
				'What is the portfolio for?',
				'Design starts with the goal: how much income you need, by when, and how much time you want to spend running it.',
				[
					s('Define it', [
						'Your freedom number: the monthly income that covers your life.',
						'Your timeline and how hands-on you want to be.',
						'Your strengths: time, capital, income, skills.'
					])
				],
				['freedom-number']
			),
			t(
				'give-every-property-a-job',
				'Give every property a job',
				'layers',
				'Equity builders, cash flow and tax shelter',
				'Every property should earn its place. Most do one or two jobs well, not all of them.',
				[
					s('Common jobs', [
						'Equity builder: bought below value or in a growing market, often with lower cash flow now.',
						'Cash flow producer: pays you every month.',
						'Tax shelter: depreciation and cost segregation offset income.',
						'Capital recycler: a BRRRR that returns your money for the next deal.',
						'Lifestyle asset: a vacation home that also earns.'
					]),
					s('From Better Than Cash Flow', [
						'Judge each property by every way it makes money, not cash flow alone.'
					])
				],
				['better-than-cash-flow']
			),
			t(
				'phases',
				'The phases of a portfolio',
				'growth',
				'Build, grow, reposition, protect',
				'Portfolios change over time. What you buy early is often different from what you hold late.',
				[
					s('Phases', [
						'Foundation: strong defense and offense from Pillars of Wealth, meaning savings, income and credit.',
						'Build: buy with low money down, like house hacking and The Sneaky Rental Strategy, and recycle capital with BRRRR.',
						'Grow: buy in strong markets (Long-Distance Real Estate Investing) and force equity.',
						'Reposition: refinance or 1031 equity into more cash flow, bigger assets or easier management.',
						'Protect: reserves, insurance, entities and estate planning.'
					])
				],
				['build-a-portfolio', 'brrrr-scale']
			),
			t(
				'balance-and-risk',
				'Balance and risk',
				'scale',
				'Don’t build a house of cards',
				'Growth is good until one bad year knocks it over. Build so a vacancy, a repair or a rate change can’t break you.',
				[
					s('Guardrails', [
						'Keep reserves for every property.',
						'Spread out markets and strategies so one rule change doesn’t hit everything.',
						'Watch total debt, payments and when loans adjust or come due.',
						'Insure properly (see Insurance).'
					])
				]
			),
			t(
				'review-and-prune',
				'Review and prune every year',
				'refresh',
				'Keep what works, change what doesn’t',
				'Once a year, review every property against its job.',
				[
					s('Questions to ask', [
						'Is it doing its job?',
						'Is the equity working hard enough, or should you refinance, sell or exchange it?',
						'Is it taking more of your time than it’s worth?',
						'Use the Sell or Keep and Better Than Cash Flow calculators.'
					])
				],
				['sell-or-keep', 'better-than-cash-flow']
			),
			t(
				'mindset-and-habits',
				'Mindset and habits',
				'star',
				'The habits that build a portfolio',
				'Portfolios are built by people who keep learning, keep saving and keep making offers, year after year.',
				[
					s('Habits that compound', [
						'Save a set amount every month for your next deal.',
						'Analyze deals every week, even when you’re not buying.',
						'Review your portfolio once a year against your goal.'
					]),
					s('Mindset', [
						'Think in decades, not months. Real estate rewards patience.',
						'Treat mistakes as tuition, and learn from them fast.',
						'Read Skill and Pillars of Wealth under David’s books.'
					])
				]
			)
		]
	},
	{
		id: 'choosing-a-market',
		name: 'Choosing a market',
		icon: 'map',
		note: 'How to judge a city before you invest there',
		intro:
			'The market you pick matters as much as the property. Learn what makes a market strong, then use Research markets to compare real numbers for every U.S. market.',
		topics: [
			t(
				'what-makes-a-strong-market',
				'What makes a strong market',
				'growth',
				'Jobs, people and a mix of employers',
				'Strong markets have more people moving in, more jobs being created, and employers in more than one industry.',
				[
					s('Look for', [
						'Population growth over the last five to ten years.',
						'Job growth, and employers in several industries so one layoff doesn’t sink the city.',
						'Rising incomes, which support rising rents.',
						'New construction and investment, like hospitals, universities, and company headquarters moving in.'
					]),
					s('Be careful with', [
						'Cities that depend on one employer or one industry.',
						'Shrinking populations, even when prices look cheap.'
					])
				],
				[],
				'',
				{ label: 'Research markets', href: '/map/markets' }
			),
			t(
				'rent-to-price',
				'Rent compared with price',
				'percent',
				'Where cash flow is possible',
				'How much a home rents for compared with what it costs tells you whether cash flow is realistic in that market.',
				[
					s('How to use it', [
						'Divide monthly rent by the purchase price. Higher means more cash flow is possible.',
						'Expensive markets usually have lower rent-to-price but more appreciation. Cheaper markets often cash flow better but grow slower.',
						'Decide which you need most right now: cash flow or growth. See Better Than Cash Flow under David’s books.'
					])
				],
				['cash-flow', 'rental-strategy'],
				'',
				{ label: 'Compare markets', href: '/map/markets/compare' }
			),
			t(
				'landlord-laws',
				'Landlord laws',
				'shield',
				'Some states make it much easier to be a landlord',
				'Rules on deposits, notices, rent increases and evictions are very different from state to state, and they change your risk.',
				[
					s('What to check', [
						'How long an eviction usually takes and what it costs.',
						'Rent control or limits on rent increases.',
						'Rules on security deposits, notices and tenant screening.',
						'Short-term rental rules if you plan to host guests.'
					]),
					s('Why it matters', [
						'Landlord-friendly rules lower the cost of a bad tenant. They don’t replace good screening.'
					])
				]
			),
			t(
				'costs-that-vary',
				'Costs that change by market',
				'receipt',
				'Taxes, insurance and the weather',
				'Two homes with the same price and rent can have very different profits because of local costs.',
				[
					s('Compare these', [
						'Property tax rates, which can be several times higher in one state than another.',
						'Insurance, especially in areas with hurricanes, wildfires, hail or flooding. See Insurance.',
						'HOA dues, utilities you pay, and how much repairs and labor cost locally.'
					])
				],
				['cash-flow']
			),
			t(
				'neighborhoods',
				'From city to neighborhood',
				'pin',
				'A great city still has streets to avoid',
				'Once you pick a market, narrow it down. Neighborhoods inside the same city can perform very differently.',
				[
					s('How to narrow it', [
						'Ask local agents and property managers where rentals perform best and where tenants want to live.',
						'Look at schools, commute times, crime trends and nearby jobs.',
						'Drive or video-tour the area, at different times of day.',
						'Pick a few neighborhoods and learn them deeply instead of shopping the whole metro.'
					])
				],
				[],
				'',
				{ label: 'Research markets', href: '/map/markets' }
			),
			t(
				'using-research-markets',
				'Using Research markets',
				'chart',
				'Turn what you learned into a shortlist',
				'Research markets scores every U.S. market for cash flow and growth, so you can compare them side by side.',
				[
					s('How to use it', [
						'Start with our picks, or search for a city you’re curious about.',
						'Compare up to three markets side by side.',
						'Save a shortlist, then dig into neighborhoods in the markets you like.',
						'Take your top market to Finding deals and Analyzing a deal.'
					])
				],
				[],
				'',
				{ label: 'Open Research markets', href: '/map/markets' }
			)
		]
	},
	{
		id: 'economics',
		name: 'Economics',
		icon: 'chart',
		note: 'How money and the economy move real estate',
		intro:
			'The economics every investor should understand: what money is, how the economy is measured, and how inflation, rates and the money supply push real estate values.',
		disclaimer:
			'General education, not investment advice. Economic data changes constantly; check current numbers before you make a decision.',
		topics: [
			t(
				'fiat-currency',
				'What fiat currency is',
				'bank',
				'Money backed by trust, not gold',
				'Fiat money has value because a government says it’s legal tender and people trust it, not because it can be traded for gold or silver. The U.S. dollar is fiat money.',
				[
					s('How it works', [
						'The Federal Reserve and the banking system create dollars. Banks also create money when they make loans.',
						'Because there’s no fixed limit tied to gold, the money supply can grow over time.',
						'Its value depends on trust in the government, the economy and how much money is created.'
					]),
					s('Why it matters to investors', [
						'When more money is created faster than the economy grows, each dollar tends to buy less. That’s inflation.',
						'Real estate is a hard asset. Its value in dollars tends to rise as dollars lose buying power.'
					])
				]
			),
			t(
				'leaving-the-gold-standard',
				'Why the dollar left gold',
				'refresh',
				'From gold-backed to fiat',
				'The U.S. dollar used to be tied to gold. It was separated in steps, ending in 1971.',
				[
					s('The history', [
						'Under a gold standard, each dollar could be exchanged for a set amount of gold, which limited how much money could be printed.',
						'In 1933, during the Depression, Americans could no longer trade dollars for gold.',
						'After World War II, the Bretton Woods system tied other currencies to the dollar and the dollar to gold for foreign governments.',
						'In 1971, President Nixon ended that link. Since then, the dollar has been pure fiat money.'
					]),
					s('Why governments moved away from gold', [
						'Gold limits how much money can be created, which makes it hard to respond to recessions, wars and bank crises.',
						'Fiat money gives flexibility. The trade-off is the risk of inflation if money is created too fast.'
					])
				]
			),
			t(
				'inflation-and-real-estate',
				'Inflation and real estate',
				'growth',
				'Why real estate is a hedge',
				'Inflation means prices rise and each dollar buys less. Real estate tends to hold up because its value and rents rise with prices.',
				[
					s('How inflation helps owners', [
						'Rebuilding costs rise, which supports the value of existing homes.',
						'Rents tend to rise over time with prices and wages.',
						'A fixed-rate mortgage stays the same while incomes and rents grow, so the debt gets lighter in real terms.'
					]),
					s('How it can hurt', [
						'Expenses like insurance, taxes and repairs rise too.',
						'High inflation pushes interest rates up, which can lower what buyers can pay.'
					])
				],
				['better-than-cash-flow']
			),
			t(
				'gdp',
				'How GDP works',
				'chart',
				'The size of the economy',
				'Gross domestic product (GDP) is the value of all goods and services produced in the country. It’s the main measure of whether the economy is growing.',
				[
					s('What makes up GDP', [
						'Consumer spending: the biggest piece.',
						'Business investment, including new homes and buildings.',
						'Government spending.',
						'Net exports: exports minus imports.'
					]),
					s('Reading it', [
						'Nominal GDP includes inflation; real GDP removes it. Real GDP shows true growth.',
						'Falling real GDP for a sustained stretch usually signals a recession.',
						'Housing affects GDP through construction, renovations, furniture and everything people buy when they move.'
					])
				]
			),
			t(
				'economy-and-property-values',
				'How the economy drives property values',
				'map',
				'Jobs, incomes and people',
				'Home values follow what buyers and renters can pay. That comes from local jobs, incomes and population.',
				[
					s('The big drivers', [
						'Job growth, especially higher-paying jobs, brings people and raises what they can spend on housing.',
						'Wage growth lets buyers and tenants pay more.',
						'Population growth and household formation add demand.',
						'Supply: how many homes exist and how fast new ones get built.'
					]),
					s('National vs. local', [
						'GDP describes the country; real estate is local. A strong national economy can hide weak markets, and the reverse.',
						'Use the Markets subject to compare job growth, incomes and rents city by city.'
					])
				],
				['rental-strategy']
			),
			t(
				'interest-rates-and-the-fed',
				'Interest rates and the Fed',
				'percent',
				'Why mortgage rates move',
				'Interest rates decide how much house a buyer can afford, so they move prices and demand.',
				[
					s('How rates are set', [
						'The Federal Reserve sets a short-term rate (the federal funds rate) to fight inflation or support jobs.',
						'Mortgage rates don’t follow the Fed directly. They track longer-term bond yields, especially the 10-year Treasury, plus a spread.',
						'The Fed also affects mortgage rates by buying or selling mortgage-backed securities.'
					]),
					s('What rates do to real estate', [
						'Lower rates raise buying power and push prices up; higher rates do the reverse.',
						'Owners with low rates often don’t sell, which keeps inventory tight. This is called the lock-in effect.',
						'Run the Afford calculator at different rates to see how much buying power changes.'
					])
				],
				['afford', 'refinance']
			),
			t(
				'money-supply-and-velocity',
				'Money supply and the velocity of money',
				'refresh',
				'How much money there is and how fast it moves',
				'The money supply is how many dollars exist. The velocity of money is how often each dollar gets spent in a year.',
				[
					s('Money supply', [
						'M2 is a common measure: cash, checking and savings accounts, and similar balances.',
						'When the money supply grows much faster than the economy, inflation and asset prices often rise.'
					]),
					s('Velocity of money', [
						'Velocity = GDP ÷ money supply. High velocity means dollars change hands quickly; low velocity means money sits still.',
						'Economists link them as MV = PQ: money supply × velocity = prices × output.',
						'If lots of money is created but sits in savings (low velocity), prices may not rise much right away. When it starts moving, inflation can follow.'
					]),
					s('For real estate', [
						'Fast money growth has often lifted asset prices, including homes.',
						'Watch both: a big money supply with rising velocity is a common setup for inflation and higher rents.'
					])
				]
			),
			t(
				'housing-supply-and-demand',
				'Housing supply and demand',
				'scale',
				'Inventory, building and prices',
				'Prices rise when demand outruns supply and fall when supply outruns demand.',
				[
					s('Measures to watch', [
						'Months of supply: how long current listings would last at the current sales pace. Low numbers favor sellers; high numbers favor buyers.',
						'Days on market and price cuts.',
						'Building permits and housing starts, which show future supply.'
					]),
					s('What limits supply', [
						'Zoning, land costs, building costs and labor.',
						'Owners locked into low mortgage rates who don’t want to sell.'
					])
				]
			),
			t(
				'real-estate-cycles',
				'Real estate cycles',
				'growth',
				'Expansion, peak, slowdown and recovery',
				'Real estate moves in cycles. Knowing where a market is helps you buy, hold and sell at better times.',
				[
					s('The phases', [
						'Recovery: prices bottom out, vacancies start falling.',
						'Expansion: jobs and demand grow, rents rise, building picks up.',
						'Peak: building catches up, prices stretch, deals get thin.',
						'Slowdown: demand cools, inventory builds, prices soften.'
					]),
					s('How investors use it', [
						'Buy for long-term holding power, so you can ride out any phase.',
						'Recessions don’t always cause price drops; 2008 was a credit and housing crisis, not a typical recession.',
						'Keep reserves and avoid loans that force a sale in a down market.'
					])
				],
				['sell-or-keep']
			),
			t(
				'reading-economic-news',
				'Reading economic news',
				'today',
				'The reports that move real estate',
				'A handful of reports explain most of what happens to rates and housing.',
				[
					s('Reports to know', [
						'CPI and PCE: inflation. Higher inflation usually means higher rates.',
						'The monthly jobs report: hiring, unemployment and wage growth.',
						'Fed meetings: rate decisions and what the Fed says about the future.',
						'GDP: quarterly growth.',
						'Housing reports: existing and new home sales, housing starts, building permits and home price indexes.'
					]),
					s('Where to follow them', [
						'RealTalk’s news feed and the Seeing Greene newsletter cover the reports that matter, with what they mean for investors.'
					])
				]
			)
		]
	},
	{
		id: 'the-fed',
		name: 'The Fed',
		icon: 'bank',
		note: 'The Federal Reserve, its dual mandate, rates and jobs',
		intro:
			'What the Federal Reserve does, why it watches jobs and inflation, and how its choices reach mortgage rates and the housing market.',
		disclaimer:
			'General education, not investment advice. Check current rates and Fed decisions before you act.',
		topics: [
			t(
				'what-the-fed-is',
				'What the Fed is',
				'bank',
				'The central bank of the United States',
				'The Federal Reserve is the country’s central bank. It manages the money supply and short-term interest rates, supervises banks and steps in during financial crises.',
				[
					s('How it’s set up', [
						'Created by Congress in 1913.',
						'A Board of Governors in Washington, D.C., and 12 regional Federal Reserve Banks around the country.',
						'Rate decisions are made by the Federal Open Market Committee (FOMC), which has 12 voting members: the seven governors, the New York Fed president, and four other regional bank presidents who rotate.',
						'The FOMC holds eight scheduled meetings a year and can meet in between if needed.'
					]),
					s('Independent, but accountable', [
						'The Fed makes rate decisions on its own, without a vote by Congress or the President.',
						'The chair reports to Congress, and the Fed publishes its decisions and projections.'
					])
				]
			),
			t(
				'the-dual-mandate',
				'The dual mandate',
				'scale',
				'Maximum jobs and stable prices',
				'Congress gave the Fed two main goals: maximum employment and stable prices. Together they’re called the dual mandate.',
				[
					s('The two goals', [
						'Maximum employment: as many people working as the economy can support without overheating.',
						'Stable prices: the Fed targets 2% inflation a year over time, measured mainly by the PCE price index.'
					]),
					s('Why they pull against each other', [
						'To fight inflation, the Fed raises rates, which slows borrowing and hiring.',
						'To help jobs, it lowers rates, which can push inflation up.',
						'Most Fed decisions are a judgment about which risk is bigger right now.'
					])
				]
			),
			t(
				'the-feds-tools',
				'The Fed’s tools',
				'sliders',
				'How the Fed steers the economy',
				'The Fed doesn’t set your mortgage rate. It uses a few tools that ripple through the financial system.',
				[
					s('The main tools', [
						'The federal funds rate: a target range for the rate banks charge each other for overnight loans. This is the rate in the headlines.',
						'Interest on reserves: what the Fed pays banks on money they keep at the Fed, which helps hold the federal funds rate in range.',
						'The discount rate: what the Fed charges banks that borrow from it directly.',
						'Balance sheet: buying Treasury bonds and mortgage-backed securities (quantitative easing, or QE) pushes long-term rates down; letting them run off (quantitative tightening, or QT) pushes them up.',
						'Forward guidance: what the Fed says about future moves. Markets react to the words as much as the actions.'
					])
				]
			),
			t(
				'how-the-fed-moves-mortgage-rates',
				'How the Fed moves mortgage rates',
				'percent',
				'Indirectly, through bonds and expectations',
				'The Fed sets an overnight rate, but a mortgage lasts up to 30 years. Mortgage rates follow longer-term bond yields, so the Fed’s influence is indirect.',
				[
					s('The chain', [
						'The Fed changes the federal funds rate or signals it will.',
						'Investors adjust what they expect for inflation and future rates.',
						'Long-term bond yields, especially the 10-year Treasury, move on those expectations.',
						'Mortgage rates track the 10-year Treasury plus a spread that covers lender costs and risk.'
					]),
					s('Why mortgage rates can surprise you', [
						'Markets often price in a Fed cut weeks or months early, so rates may not drop on the day of the cut.',
						'Mortgage rates can even rise after a cut if investors expect more inflation or more government borrowing.',
						'The Fed’s purchases or sales of mortgage-backed securities move the spread directly.'
					]),
					s('What the Fed moves more directly', [
						'HELOCs, credit cards and many business loans track the prime rate, which usually moves with the federal funds rate.',
						'Adjustable-rate mortgages reset based on short-term indexes, so they feel Fed moves sooner than fixed loans.'
					])
				],
				['afford', 'refinance']
			),
			t(
				'the-job-market',
				'The job market',
				'people',
				'Why jobs reports move rates and housing',
				'Jobs are half of the Fed’s mandate and the engine of housing demand. Job reports move rates, and local job growth moves prices and rents.',
				[
					s('The reports to watch', [
						'The monthly jobs report: jobs added (nonfarm payrolls), the unemployment rate and wage growth.',
						'Job openings (JOLTS): how many jobs employers are trying to fill.',
						'Weekly jobless claims: an early warning of layoffs.'
					]),
					s('How jobs reach rates', [
						'A hot job market with fast wage growth can keep inflation up, so rates tend to stay higher.',
						'A cooling job market can lead the Fed to cut, and bond yields often fall first.'
					]),
					s('How jobs reach your rentals', [
						'People move to where the jobs are, which drives local demand, rents and values.',
						'Steady jobs mean steady rent payments and lower vacancy.',
						'The Markets subject compares job growth city by city.'
					])
				],
				['rental-strategy']
			),
			t(
				'what-it-means-for-investors',
				'What the Fed means for investors',
				'growth',
				'How to plan around rate moves',
				'You can’t control the Fed or time it perfectly. Plan so your deals work no matter what it does.',
				[
					s('Practical moves', [
						'Buy deals that work at today’s rate. Treat a future refinance as a bonus, not the plan.',
						'Know which of your loans follow short-term rates, like HELOCs and adjustable-rate loans, and stress-test them.',
						'When rates drop, be ready to refinance: know your break-even on closing costs.',
						'Watch Fed meetings and inflation and jobs reports; the Seeing Greene newsletter and Mortgage Monday cover them.'
					])
				],
				['refinance', 'cash-flow']
			)
		]
	},
	{
		id: 'negotiating',
		name: 'Negotiating',
		icon: 'chat',
		note: 'Get a better price and better terms',
		intro:
			'How to negotiate with sellers, agents, contractors and lenders without losing the deal.',
		topics: [
			{
				id: 'making-the-offer',
				name: 'Making the offer',
				icon: 'tag',
				note: 'Price, terms and how to stand out',
				status: 'draft',
				summary:
					'A strong offer is more than a price. Know your maximum before you write it, then use terms like timing, deposit and conditions to make your offer the one the seller wants.',
				sections: [
					s('Before you write it', [
						'Run the numbers and set your maximum price. Don’t go past it in the moment.',
						'Ask your agent what the seller cares about: price, speed, certainty or a later move-out.'
					]),
					s('Terms that win', [
						'A closing date that fits the seller’s plans.',
						'A larger earnest money deposit, which shows you’re serious.',
						'Fewer or shorter contingencies, but never give up an inspection on a home you haven’t checked.'
					]),
					s('How to stand out', [
						'Include a pre-approval letter, or proof of funds for cash.',
						'Keep it clean and simple, with few requests.',
						'Offer to rent the home back to the seller for a short time if they need it.'
					]),
					s('Know when to walk away', [
						'Another buyer paying more than your numbers allow isn’t a deal you lost. It’s a deal you avoided.'
					])
				],
				calculators: ['max-offer'],
				guide: 'deal-checklist'
			},
			{
				id: 'after-the-inspection',
				name: 'After the inspection',
				icon: 'eye',
				note: 'Repairs, credits and price cuts',
				status: 'draft',
				summary:
					'The inspection report is your chance to renegotiate. Focus on real problems, not small ones, and decide whether you want repairs, a credit or a lower price.',
				sections: [
					s('Sort the report', [
						'Safety issues and big systems: roof, foundation, electrical, plumbing, heating and cooling, and water damage.',
						'Normal wear and small fixes, which most sellers won’t pay for.',
						'Get bids from contractors for the big items, so your request is based on real numbers.'
					]),
					s('Three ways to ask', [
						'Repairs: the seller fixes it before closing, but you don’t control the quality.',
						'A credit at closing: you get money toward your costs and do the work yourself.',
						'A lower price: lowers your loan, your down payment and sometimes your taxes.'
					]),
					s('Keep it reasonable', [
						'Ask for the few things that matter most. A long list of small items can sour the deal.',
						'Share the report pages and bids to back up your request.',
						'Know your walk-away point before you send it.'
					])
				],
				calculators: ['rehab']
			},
			{
				id: 'seller-concessions',
				name: 'Seller credits and concessions',
				icon: 'receipt',
				note: 'Get help with closing costs or a rate buy-down',
				status: 'draft',
				summary:
					'A seller concession is money the seller puts toward your costs at closing. It can lower the cash you need to buy, or pay to lower your interest rate.',
				sections: [
					s('What it can pay for', [
						'Closing costs, like lender fees, title fees and prepaid taxes and insurance.',
						'Points to buy down your interest rate, either for the life of the loan or for the first years.',
						'Loans limit concessions to a percentage of the price, which depends on the loan type and down payment. Ask your lender.'
					]),
					s('When to ask', [
						'When homes are sitting on the market and sellers are cutting prices.',
						'After the inspection, as a credit instead of repairs.'
					]),
					s('Price or concession?', [
						'A price cut lowers your loan and payment for good.',
						'A concession lowers the cash you need now, or your rate.',
						'Ask your lender to compare both. A rate buy-down often saves more each month than the same money off the price.'
					])
				],
				calculators: []
			},
			{
				id: 'off-market-sellers',
				name: 'Talking to off-market sellers',
				icon: 'mail',
				note: 'Find out what the seller really needs',
				status: 'draft',
				summary:
					'Off-market sellers aren’t listed with an agent, and most aren’t thinking about price first. Find out what problem they need solved, and build your offer around it.',
				sections: [
					s('Listen first', [
						'Ask why they’re thinking about selling, what they’d do with the money, and when they need to move.',
						'Common reasons: an inherited home, a move, money trouble, a tired landlord or a home that needs too much work.'
					]),
					s('Solve the problem', [
						'Speed: a fast, certain close.',
						'Simplicity: buying as-is, with no repairs or showings.',
						'Flexibility: letting them stay a while, taking what they leave behind, or seller financing. See Seller financing.'
					]),
					s('Be honest', [
						'Explain how you got to your price, and what you’ll need to spend on the home.',
						'Never pressure or mislead a seller. Your reputation is how future deals find you.',
						'Encourage them to talk to family or an advisor before signing.'
					])
				],
				calculators: []
			},
			{
				id: 'working-with-agents',
				name: 'Working with agents',
				icon: 'people',
				note: 'The listing agent, your agent and multiple offers',
				status: 'draft',
				summary:
					'Agents are on both sides of most deals. Know who each agent works for, make the listing agent’s job easy, and lean on your own agent for what they know about the market.',
				sections: [
					s('Your agent', [
						'Works for you and should know investment property, rents and local values.',
						'Find one who will send you deals that fit your numbers and help you move fast.',
						'Agree on how they’re paid before you start, in writing.'
					]),
					s('The listing agent', [
						'Works for the seller and wants a clean, sure close.',
						'Ask what matters most to the seller, and whether there are other offers.',
						'Be easy to work with: quick answers, a complete offer and a lender who returns calls.'
					]),
					s('Multiple offers', [
						'Decide your best price and terms before the deadline, not after.',
						'Escalation clauses can help, but set a cap you can afford.',
						'Don’t waive protections you need just to win.'
					])
				],
				calculators: []
			},
			{
				id: 'contractor-bids',
				name: 'Contractor bids',
				icon: 'wrench',
				note: 'Compare bids and set clear terms',
				status: 'draft',
				summary:
					'Getting several bids for the same work helps you find a fair price and a contractor you can trust. The key is a clear scope, so every bid prices the same job.',
				sections: [
					s('Write a clear scope', [
						'List every item, with materials and finish levels, room by room.',
						'Give the same scope to at least three contractors.'
					]),
					s('Compare more than price', [
						'Check licenses, insurance, reviews and recent jobs you can see.',
						'Look at what each bid leaves out: permits, materials, cleanup or dumpster.',
						'The lowest bid often becomes the highest cost through change orders.'
					]),
					s('Set the terms', [
						'A written contract with the scope, price, start and finish dates and payment schedule.',
						'Pay as work is completed, never most of the money up front.',
						'Get lien waivers when you pay, so suppliers can’t put a lien on your property.',
						'See Hiring contractors under Construction.'
					])
				],
				calculators: ['rehab'],
				guide: 'rehab-toolkit'
			},
			{
				id: 'lender-terms',
				name: 'Lender terms',
				icon: 'bank',
				note: 'Rates, fees and what you can ask for',
				status: 'draft',
				summary:
					'Loans aren’t take-it-or-leave-it. Compare offers from several lenders, and ask each one to beat the others on the rate, fees and terms.',
				sections: [
					s('Compare apples to apples', [
						'Get official loan estimates from at least three lenders on the same day, for the same loan.',
						'Compare the rate, points and lender fees together, not just the rate.',
						'Ask about prepayment penalties, especially on DSCR and commercial loans.'
					]),
					s('What you can ask for', [
						'Lower lender fees or a lower rate to match a competitor.',
						'A rate lock that lasts long enough to close.',
						'Credits toward closing costs.'
					]),
					s('Build relationships', [
						'A lender who closes on time is worth more than one who is slightly cheaper.',
						'Local banks and credit unions often give better terms to repeat borrowers.',
						'See Choosing a lender under Financing.'
					])
				],
				calculators: ['refinance']
			},
			{
				id: 'appraisal-gaps',
				name: 'Low appraisals',
				icon: 'scale',
				note: 'What to do when the value comes in short',
				status: 'draft',
				summary:
					'When the appraisal comes in below the price, your lender lends on the lower value. You can renegotiate, challenge it, pay the gap or walk away, depending on your contract.',
				sections: [
					s('Your options', [
						'Ask the seller to lower the price to the appraised value.',
						'Split the difference with the seller.',
						'Pay the gap in cash, if the deal still works at your numbers.',
						'Cancel, if your contract has an appraisal contingency.'
					]),
					s('Challenge the appraisal', [
						'Ask your lender for a reconsideration of value.',
						'Send recent sales the appraiser missed, along with upgrades they didn’t count.',
						'It doesn’t always work, so plan for your other options at the same time.'
					]),
					s('Prevent it', [
						'Don’t offer far above recent sales unless you’re ready to pay the gap.',
						'Give your agent a list of upgrades and recent sales to share with the appraiser.',
						'In BRRRR, base your plan on a conservative value. See BRRRR.'
					])
				],
				calculators: []
			}
		]
	}
];

export const subjectFor = (id) => LIBRARY.find((s) => s.id === id) ?? null;

export const topicIn = (subject, id) => subject?.topics.find((t) => t.id === id) ?? null;
