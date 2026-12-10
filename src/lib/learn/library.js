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
		id: 'insurance',
		name: 'Insurance',
		icon: 'shield',
		note: 'What investors need to know about insuring a property',
		intro:
			'How property insurance works for investors: the right policy, deductibles and premiums, short-term rentals, what drives prices up, where it’s hardest to get, and how to shop. General education only; check every policy’s details with a licensed agent.',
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
