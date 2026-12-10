const t = (id, name, icon, note, summary, sections, calculators = [], guide = '') => ({
	id,
	name,
	icon,
	note,
	status: 'draft',
	summary,
	sections,
	calculators,
	guide
});
const s = (title, points) => ({ title, points });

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
