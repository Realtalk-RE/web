export const DRAFT_NOTE = 'Draft summary. David is still writing this page.';
export const OUTLINE_NOTE = 'Coming soon. David is writing this page.';

export const LIBRARY = [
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
					}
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
		id: 'strategies',
		name: 'Strategies',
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
				calculators: ['brrrr', 'brrrr-scale']
			},
			{
				id: 'long-distance-investing',
				name: 'Long-distance investing',
				icon: 'map',
				note: 'Buy in the market that works, run it with a team',
				calculators: ['cash-flow', 'rental-strategy']
			},
			{
				id: 'house-hacking',
				name: 'House hacking',
				icon: 'key',
				note: 'Live in one part, rent the rest',
				calculators: ['house-hack', 'home-cost']
			},
			{
				id: 'the-sneaky-rental',
				name: 'The Sneaky Rental',
				icon: 'home',
				note: 'Move every year or two and keep the last home',
				calculators: ['build-a-portfolio']
			},
			{
				id: 'section-8',
				name: 'Section 8',
				icon: 'shield',
				note: 'Rent with a housing voucher behind it',
				calculators: ['section-8-cash-flow']
			},
			{
				id: 'house-flipping',
				name: 'House flipping',
				icon: 'wrench',
				note: 'Buy, fix and sell for a profit',
				calculators: ['flip', 'rehab', 'max-offer']
			},
			{
				id: 'small-multifamily',
				name: 'Small multifamily',
				icon: 'layers',
				note: 'Two to four units under one roof',
				calculators: ['small-multifamily', 'cap-rate']
			},
			{
				id: 'creative-financing',
				name: 'Creative financing',
				icon: 'key',
				note: 'Seller financing, subject-to and other ways to buy',
				calculators: ['max-offer']
			},
			{
				id: 'long-term-rentals',
				name: 'Long-term rentals',
				icon: 'home',
				note: 'Buy and hold with 12-month leases',
				calculators: ['cash-flow']
			},
			{
				id: 'mid-term-rentals',
				name: 'Mid-term rentals',
				icon: 'calendar',
				note: 'Furnished stays of a month or more',
				calculators: ['mid-term']
			},
			{
				id: 'short-term-rentals',
				name: 'Short-term rentals',
				icon: 'star',
				note: 'Nightly stays on Airbnb, VRBO and direct booking',
				calculators: ['short-term']
			},
			{
				id: 'commercial',
				name: 'Commercial real estate',
				icon: 'briefcase',
				note: 'Five-plus units, retail, office and more',
				calculators: ['commercial', 'cap-rate']
			},
			{
				id: 'buy-and-hold-for-equity',
				name: 'Buying for equity',
				icon: 'growth',
				note: 'Appreciation, loan paydown and tax savings',
				calculators: ['better-than-cash-flow', 'sell-or-keep']
			}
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
				calculators: ['afford']
			},
			{
				id: 'fha-and-low-down',
				name: 'FHA and low-down-payment loans',
				icon: 'key',
				note: 'Small down payments for homes you live in',
				calculators: ['when-can-i-buy', 'house-hack']
			},
			{
				id: 'va-loans',
				name: 'VA loans',
				icon: 'shield',
				note: 'For veterans and service members',
				calculators: ['when-can-i-buy']
			},
			{
				id: 'second-home-loans',
				name: 'Second-home loans',
				icon: 'home',
				note: 'Vacation homes with a lower down payment',
				calculators: ['short-term']
			},
			{
				id: 'dscr',
				name: 'DSCR loans',
				icon: 'percent',
				note: 'Qualify on the rent, not your income',
				calculators: ['dscr']
			},
			{
				id: 'hard-and-private-money',
				name: 'Hard money and private money',
				icon: 'clock',
				note: 'Fast, short loans for flips and BRRRR',
				calculators: ['flip', 'brrrr']
			},
			{
				id: 'heloc',
				name: 'HELOCs and home equity',
				icon: 'refresh',
				note: 'Borrow against the equity you already have',
				calculators: []
			},
			{
				id: 'refinancing',
				name: 'Refinancing and cash-out',
				icon: 'refresh',
				note: 'A new loan to lower the rate or pull cash out',
				calculators: ['refinance']
			},
			{
				id: 'commercial-loans',
				name: 'Commercial and portfolio loans',
				icon: 'briefcase',
				note: 'Five-plus units and loans held by the bank',
				calculators: ['commercial']
			},
			{
				id: 'seller-financing',
				name: 'Seller financing',
				icon: 'people',
				note: 'The seller is the bank',
				calculators: []
			}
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
				calculators: ['max-offer']
			},
			{
				id: 'after-the-inspection',
				name: 'After the inspection',
				icon: 'eye',
				note: 'Repairs, credits and price cuts',
				calculators: ['rehab']
			},
			{
				id: 'seller-concessions',
				name: 'Seller credits and concessions',
				icon: 'receipt',
				note: 'Get help with closing costs or a rate buy-down',
				calculators: []
			},
			{
				id: 'off-market-sellers',
				name: 'Talking to off-market sellers',
				icon: 'mail',
				note: 'Find out what the seller really needs',
				calculators: []
			},
			{
				id: 'working-with-agents',
				name: 'Working with agents',
				icon: 'people',
				note: 'The listing agent, your agent and multiple offers',
				calculators: []
			},
			{
				id: 'contractor-bids',
				name: 'Contractor bids',
				icon: 'wrench',
				note: 'Compare bids and set clear terms',
				calculators: ['rehab']
			},
			{
				id: 'lender-terms',
				name: 'Lender terms',
				icon: 'bank',
				note: 'Rates, fees and what you can ask for',
				calculators: ['refinance']
			},
			{
				id: 'appraisal-gaps',
				name: 'Low appraisals',
				icon: 'scale',
				note: 'What to do when the value comes in short',
				calculators: []
			}
		]
	}
];

export const subjectFor = (id) => LIBRARY.find((s) => s.id === id) ?? null;

export const topicIn = (subject, id) => subject?.topics.find((t) => t.id === id) ?? null;
