const bars = (chip, value, sub, read, unit, rows, extra = {}) => ({
	kind: 'bars',
	chip,
	value,
	sub,
	read,
	unit,
	rows,
	...extra
});
const donut = (chip, value, sub, read, unit, center, parts, extra = {}) => ({
	kind: 'donut',
	chip,
	value,
	sub,
	read,
	unit,
	center,
	parts,
	...extra
});
const dots = (chip, value, sub, read, total, done, marks, card, extra = {}) => ({
	kind: 'dots',
	chip,
	value,
	sub,
	read,
	total,
	done,
	marks,
	card,
	...extra
});
const table = (chip, value, sub, read, rows) => ({ kind: 'table', chip, value, sub, read, rows });

const BOOKS = {
	'long-distance-real-estate-investing': table(
		'Your remote team',
		'5 of 6',
		'seats filled before the first deal',
		'Investing far away works when every seat on your team is filled.',
		[
			['Agent', '3 deals sent', 'ok'],
			['Property manager', '8% of rent', 'ok'],
			['Inspector', '$450', 'ok'],
			['Contractor', '3 bids', 'wait'],
			['Lender', 'Pre-approved', 'ok', 'up']
		]
	),
	brrrr: bars(
		'Cash in the deal',
		'$8k',
		'left in the deal after the refinance, down from $95k',
		'Value climbs while the cash you have tied up drops at the refinance.',
		'$k',
		[
			['Buy', 150, 60],
			['Rehab', 210, 95],
			['Rent', 210, 95],
			['Refi', 210, 8]
		],
		{ legend: ['Value', 'Your cash'] }
	),
	'better-than-cash-flow': donut(
		'Total return',
		'$19.1k',
		'a year from a rental that cash flows $300 a month',
		'Cash flow is the smallest of four ways a rental pays you.',
		'$',
		'$19.1k',
		[
			['Appreciation', 9000],
			['Loan paydown', 4000],
			['Cash flow', 3600],
			['Tax savings', 2500]
		]
	),
	'pillars-of-wealth': bars(
		'Savings by year',
		'$42k',
		'saved in year 5 vs $13k on the old budget',
		'Earning more and spending less widen the gap you invest.',
		'$k',
		[
			['Y1', 8, 5],
			['Y2', 14, 7],
			['Y3', 22, 9],
			['Y4', 31, 11],
			['Y5', 42, 13]
		],
		{ legend: ['New plan', 'Old budget'] }
	),
	'the-sneaky-rental-strategy': table(
		'Live in, then rent',
		'5%',
		'down instead of 25% for a rental loan',
		'Buy a home you live in first, then keep it as a rental.',
		[
			['Bought as a home', '5% down', 'ok'],
			['Lived in it', '1 year', 'ok'],
			['Moved out, kept it', 'Year 2', 'ok'],
			['Rented for', '$2,100', 'ok', 'up'],
			['Cash flow', '+$350', 'ok', 'up']
		]
	),
	sold: bars(
		'Closings',
		'23',
		'closings this year vs 13 last year',
		'A steady lead system turns into more closings every month.',
		'',
		[
			['Jan', 2, 1],
			['Feb', 3, 2],
			['Mar', 3, 2],
			['Apr', 4, 2],
			['May', 5, 3],
			['Jun', 6, 3]
		],
		{ legend: ['This year', 'Last year'] }
	),
	skill: dots(
		'Practice',
		'18 days',
		'in a row of analyzing a deal',
		'Skill comes from reps: one deal analyzed every day.',
		28,
		18,
		[
			[3, 'First offer'],
			[10, '10th analysis'],
			[18, 'Under contract']
		],
		[
			['First offer', 'Day 3'],
			['10th analysis', 'Day 10'],
			['Under contract', 'Day 18']
		],
		{ cardTitle: 'Milestones' }
	),
	scale: bars(
		'Doors',
		'16',
		'doors by year 6 vs 3 working alone',
		'A team and systems let the portfolio grow faster than you can alone.',
		'',
		[
			['Y1', 1, 1],
			['Y2', 2, 1],
			['Y3', 4, 2],
			['Y4', 7, 2],
			['Y5', 11, 3],
			['Y6', 16, 3]
		],
		{ legend: ['With a team', 'Alone'] }
	)
};

const STRATEGIES = {
	brrrr: donut(
		'Where the cash went',
		'$157k back',
		'at refinance, 75% of a $210k value',
		'Most of the cash comes back out when the bank lends on the new value.',
		'$',
		'$165k',
		[
			['Purchase', 120000],
			['Rehab', 35000],
			['Closing', 6000],
			['Holding', 4000]
		],
		{ centerLabel: 'all in' }
	),
	'long-distance-investing': bars(
		'Cap rate by market',
		'8.9%',
		'in market C vs 3.5% at home',
		'The same money buys more income in some markets than others.',
		'%',
		[
			['Home', 3.5, 3.2],
			['Mkt A', 4.8, 4.1],
			['Mkt B', 8.2, 7.9],
			['Mkt C', 8.9, 8.5],
			['Mkt D', 7.4, 7.1]
		],
		{ hi: 3, legend: ['This year', 'Last year'] }
	),
	'house-hacking': table(
		'Fourplex, you live in one',
		'$250/mo',
		'your housing cost vs $1,900 renting',
		'Your tenants pay most of the mortgage while you live there.',
		[
			['Unit 2 rent', '+$1,450', 'ok', 'up'],
			['Unit 3 rent', '+$1,400', 'ok', 'up'],
			['Unit 4 rent', '+$1,000', 'ok', 'up'],
			['Mortgage', '−$4,100', 'wait'],
			['You pay', '$250', 'ok']
		]
	),
	'the-sneaky-rental': bars(
		'Equity',
		'$95k',
		'equity in 5 years vs $25k saved renting',
		'Owning the home you live in builds equity that renting never will.',
		'$k',
		[
			['Y1', 20, 5],
			['Y2', 38, 10],
			['Y3', 55, 15],
			['Y4', 74, 20],
			['Y5', 95, 25]
		],
		{ legend: ['Owning', 'Renting'] }
	),
	'section-8': donut(
		'Rent paid',
		'$2,000',
		'rent, 83% paid by the housing authority',
		'The voucher pays most of the rent, on time, every month.',
		'$',
		'$2,000',
		[
			['Voucher', 1650],
			['Tenant', 350]
		],
		{ centerLabel: 'a month' }
	),
	'house-flipping': donut(
		'A $300k sale',
		'$48k',
		'profit on a $300k sale, 16%',
		'Profit is what is left after buying, fixing, holding and selling.',
		'$',
		'$300k',
		[
			['Purchase', 180000],
			['Rehab', 45000],
			['Profit', 48000],
			['Selling', 18000],
			['Holding', 9000]
		],
		{ centerLabel: 'sale price' }
	),
	'small-multifamily': bars(
		'Cash flow, one unit empty',
		'$650',
		'a month at a fourplex even with one unit empty',
		'More units means one vacancy hurts less.',
		'$',
		[
			['House', 250, -1600],
			['Duplex', 520, -300],
			['Triplex', 780, 300],
			['Fourplex', 1100, 650]
		],
		{ legend: ['All rented', 'One empty'] }
	),
	'creative-financing': table(
		'Deal structure',
		'3.1%',
		'rate you take over vs 7% on a new loan',
		'Creative deals swap the bank for the seller’s loan or the seller’s note.',
		[
			['Existing loan', '3.1%', 'ok', 'up'],
			['Seller note', '$40k at 5%', 'ok'],
			['Cash to seller', '$10k', 'ok'],
			['New bank loan', 'None', 'no']
		]
	),
	'long-term-rentals': bars(
		'Monthly cash flow',
		'$850',
		'in 6 months, after one $1,200 turnover',
		'Steady months carry the occasional turnover.',
		'$',
		[
			['Jan', 410, 380],
			['Feb', 410, 380],
			['Mar', -1200, 380],
			['Apr', 410, 380],
			['May', 410, -900],
			['Jun', 410, 380]
		],
		{ hi: 2, legend: ['This year', 'Last year'] }
	),
	'mid-term-rentals': bars(
		'Rent vs costs',
		'$1,500',
		'a month left at mid-term vs $900 long-term',
		'Furnished monthly stays earn more than a lease with less work than nightly.',
		'$',
		[
			['Long', 1800, 900],
			['Mid', 3000, 1500],
			['Short', 3600, 2400]
		],
		{ hi: 1, legend: ['Rent', 'Costs'] }
	),
	'short-term-rentals': dots(
		'Bookings',
		'68%',
		'of nights booked this month',
		'Occupancy and nightly rate together set the month.',
		28,
		19,
		[
			[5, 'Clean'],
			[12, 'Clean'],
			[19, 'Clean']
		],
		[
			['Nightly rate', '$185'],
			['Booked', '19 nights'],
			['Revenue', '$3,515']
		],
		{ cardTitle: 'This month' }
	),
	commercial: table(
		'Rent roll',
		'75%',
		'leased, valued on income not comps',
		'Commercial buildings are priced by the rent they collect.',
		[
			['Dental office', '$4,200', 'ok'],
			['Coffee shop', '$3,100', 'ok'],
			['Gym', '$5,500', 'wait'],
			['Suite 4', 'Vacant', 'no']
		]
	),
	'buy-and-hold-for-equity': bars(
		'Equity vs loan',
		'$820k',
		'equity at year 30 on a $300k house',
		'Time pays the loan down while the value keeps rising.',
		'$k',
		[
			['Y1', 60, 240],
			['Y5', 145, 205],
			['Y10', 260, 160],
			['Y15', 390, 110],
			['Y20', 540, 55],
			['Y30', 820, 0]
		],
		{ legend: ['Equity', 'Loan'] }
	)
};

const FINANCING = {
	conventional: table(
		'Conventional loan',
		'20%',
		'down skips mortgage insurance',
		'Good credit and 20% down get the cleanest conventional loan.',
		[
			['Down payment', '20%', 'ok'],
			['Mortgage insurance', '$0', 'ok', 'up'],
			['Rate', '6.9%', 'ok'],
			['Credit score', '740', 'ok'],
			['Max debt-to-income', '45%', 'wait']
		]
	),
	'fha-and-low-down': bars(
		'Down on a $300k home',
		'$10.5k',
		'down with FHA at 3.5%',
		'Low-down loans get you in for a fraction of 20%.',
		'$k',
		[
			['VA', 0],
			['FHA', 10.5],
			['3% conv', 9],
			['20% conv', 60]
		],
		{ hi: 1 }
	),
	'va-loans': table(
		'VA loan',
		'$0',
		'down and no mortgage insurance',
		'Veterans can buy with nothing down.',
		[
			['Down payment', '$0', 'ok', 'up'],
			['Mortgage insurance', '$0', 'ok', 'up'],
			['Funding fee', '2.15%', 'wait'],
			['Rate', '6.3%', 'ok']
		]
	),
	'second-home-loans': table(
		'Second home',
		'10%',
		'down vs 25% for an investment loan',
		'A second home you use yourself gets better terms than a rental.',
		[
			['Down payment', '10%', 'ok', 'up'],
			['Rate', '+0.25%', 'wait'],
			['You use it', 'Part of the year', 'ok'],
			['Rented full-time', 'Not allowed', 'no']
		]
	),
	dscr: bars(
		'DSCR by deal',
		'1.35',
		'rent covers the loan 1.35 times; lenders want 1.2+',
		'DSCR lenders qualify the property’s rent, not your paycheck.',
		'',
		[
			['A', 0.9, 1.2],
			['B', 1.05, 1.2],
			['C', 1.2, 1.2],
			['D', 1.35, 1.2],
			['E', 1.5, 1.2]
		],
		{ hi: 3, legend: ['DSCR', 'Minimum'] }
	),
	'hard-and-private-money': donut(
		'Cost of a $300k flip loan',
		'12% + 2 pts',
		'short-term money, priced for speed',
		'Fast money costs more, so it only fits short projects.',
		'$',
		'$25.5k',
		[
			['Interest, 6 mo', 18000],
			['Points', 6000],
			['Fees', 1500]
		],
		{ centerLabel: '6-month cost' }
	),
	heloc: bars(
		'Your borrowing room',
		'$145k',
		'line available at 85% of value, minus what you owe',
		'A HELOC lends against the equity you already have.',
		'$k',
		[
			['Value', 500],
			['85% cap', 425],
			['Owed', 280],
			['Line', 145]
		]
	),
	refinancing: table(
		'Refinance math',
		'$350',
		'saved a month, paid back in 17 months',
		'A refinance pays off when savings beat costs before you sell.',
		[
			['Old payment', '$2,450', 'ok'],
			['New payment', '$2,100', 'ok', 'up'],
			['Closing costs', '$6,000', 'wait'],
			['Break-even', '17 months', 'ok']
		]
	),
	'commercial-loans': table(
		'Commercial loan',
		'75%',
		'max loan to value, sized on the building’s income',
		'Commercial loans are shorter and sized on income.',
		[
			['Term', '5–10 years', 'wait'],
			['Amortization', '25 years', 'ok'],
			['Loan to value', '70–75%', 'ok'],
			['Minimum DSCR', '1.25', 'ok'],
			['Balloon', 'At term end', 'wait']
		]
	),
	'seller-financing': table(
		'Seller note',
		'$1,533',
		'a month to the seller, no bank',
		'The seller becomes the bank and you pay them instead.',
		[
			['Price', '$300k', 'ok'],
			['Down', '$30k', 'ok'],
			['Note', '$270k at 5.5%', 'ok'],
			['Payment', '$1,533', 'ok', 'up'],
			['Balloon', 'Year 7', 'wait']
		]
	)
};

const INSURANCE = {
	'policy-types': table(
		'Rental coverage',
		'$2,500',
		'a year to cover a rental properly',
		'A rental needs a landlord policy, not a homeowner policy.',
		[
			['Landlord (DP-3)', '$1,450', 'ok'],
			['Umbrella', '$350', 'ok'],
			['Flood', '$700', 'wait'],
			['Homeowner (HO-3)', 'Wrong policy', 'no']
		]
	),
	'deductibles-and-premiums': bars(
		'Premium by deductible',
		'$1,600',
		'premium with a $5k deductible vs $2,400 at $500',
		'A bigger deductible lowers what you pay every year.',
		'$',
		[
			['$500', 2400],
			['$1k', 2150],
			['$2.5k', 1850],
			['$5k', 1600]
		]
	),
	'short-term-rental-insurance': table(
		'Short-term rental policy',
		'$2,800',
		'a year for a short-term rental policy',
		'Guests bring risks a regular landlord policy won’t cover.',
		[
			['Guest injury', '$1M', 'ok'],
			['Guest damage', 'Covered', 'ok'],
			['Lost bookings', '12 months', 'ok'],
			['Landlord policy', 'Excludes STR', 'no']
		]
	),
	'what-raises-prices': bars(
		'What adds to the premium',
		'+$1,800',
		'for a coastal zip, the biggest driver',
		'Location, roof age and claims move the price most.',
		'$',
		[
			['Base', 1400],
			['Old roof', 600],
			['Claims', 400],
			['Coastal', 1800],
			['Credit', 500]
		],
		{ hi: 3 }
	),
	'hardest-states': bars(
		'Average premium',
		'+41%',
		'on the hurricane coast in two years',
		'Storm-prone regions have seen the fastest price jumps.',
		'$',
		[
			['Hail', 3900, 2600],
			['Coast', 5200, 3700],
			['Fire', 4100, 2800],
			['Mild', 1500, 1350]
		],
		{ hi: 1, legend: ['Now', '2 years ago'] }
	),
	bundling: bars(
		'Bundled vs separate',
		'$450',
		'saved a year by bundling',
		'One carrier for home, auto and umbrella often costs less.',
		'$',
		[
			['Home', 1300, 1500],
			['Auto', 1100, 1250],
			['Umbrella', 300, 400],
			['Total', 2700, 3150]
		],
		{ legend: ['Bundled', 'Separate'] }
	),
	'how-to-shop': table(
		'Quotes',
		'$680',
		'between the highest and lowest quote',
		'The same coverage can cost very different amounts.',
		[
			['Carrier A', '$1,850', 'ok'],
			['Carrier B', '$2,300', 'ok'],
			['Carrier C', '$1,620', 'ok', 'up'],
			['Broker quote', 'Pending', 'wait']
		]
	),
	escrow: donut(
		'Monthly payment',
		'$500',
		'a month into escrow for taxes and insurance',
		'Escrow collects taxes and insurance with your payment.',
		'$',
		'$2,200',
		[
			['Principal & interest', 1700],
			['Taxes', 350],
			['Insurance', 150]
		],
		{ centerLabel: 'a month' }
	),
	claims: dots(
		'Claim',
		'21 days',
		'from damage to payout',
		'A quick, documented claim gets paid faster.',
		28,
		21,
		[
			[1, 'Damage'],
			[2, 'Filed'],
			[6, 'Adjuster'],
			[21, 'Paid']
		],
		[
			['Damage', 'Day 1'],
			['Claim filed', 'Day 2'],
			['Adjuster visit', 'Day 6'],
			['Payout', 'Day 21']
		]
	)
};

const TAXES = {
	depreciation: table(
		'Depreciation',
		'$9,091',
		'a year deducted, no cash spent',
		'You deduct the building’s cost over 27.5 years.',
		[
			['Price', '$325k', 'ok'],
			['Land', '$75k', 'no'],
			['Building', '$250k', 'ok'],
			['Years', '27.5', 'ok'],
			['Yearly deduction', '$9,091', 'ok', 'up']
		]
	),
	'cost-segregation-and-bonus-depreciation': bars(
		'Deduction by year',
		'$62k',
		'year-one deduction vs $9k without a study',
		'A cost segregation study pulls deductions into year one.',
		'$k',
		[
			['Y1', 62, 9.1],
			['Y2', 6.5, 9.1],
			['Y3', 6.5, 9.1]
		],
		{ hi: 0, legend: ['Cost seg', 'Straight line'] }
	),
	'passive-losses': table(
		'Rental loss',
		'$15,000',
		'of an $18,000 loss you can use at $120k income',
		'The $25k allowance shrinks as income passes $100k.',
		[
			['Rental loss', '−$18,000', 'wait'],
			['Your income', '$120k', 'ok'],
			['Allowance', '$25k → $15k', 'wait'],
			['You can deduct', '$15,000', 'ok', 'up']
		]
	),
	'real-estate-professional-status': table(
		'Hours test',
		'820 h',
		'real estate hours, past the 750 line',
		'Hit both tests and rental losses offset any income.',
		[
			['Real estate hours', '820', 'ok'],
			['Other job hours', '600', 'ok'],
			['Over half your time', 'Yes', 'ok'],
			['Losses vs W-2', 'Unlimited', 'ok', 'up']
		]
	),
	'short-term-rental-tax-strategy': table(
		'STR test',
		'7 nights',
		'or less average stay unlocks it',
		'Short stays plus your own hours let losses offset W-2 income.',
		[
			['Average stay', '4 nights', 'ok'],
			['Your hours', '120', 'ok'],
			['Cost seg', '$48k', 'ok'],
			['Offsets W-2', 'Yes', 'ok', 'up']
		]
	),
	'1031-exchange': dots(
		'Exchange clock',
		'180 days',
		'to close, 45 to name the property',
		'Two deadlines run from the day you sell.',
		26,
		7,
		[
			[7, 'Identify'],
			[26, 'Close']
		],
		[
			['Sold', 'Day 0'],
			['Name properties', 'Day 45'],
			['Close', 'Day 180']
		],
		{ cardTitle: 'Weeks', hi: 7 }
	),
	'selling-your-home': bars(
		'Gain vs exclusion',
		'$500k',
		'of gain tax-free for a married couple',
		'Live there 2 of 5 years and most gains are tax-free.',
		'$k',
		[
			['Single', 300, 250],
			['Married', 300, 500]
		],
		{ hi: 1, legend: ['Gain', 'Tax-free'] }
	),
	'deductions-and-records': donut(
		'Deductions',
		'$31.6k',
		'deducted this year from one rental',
		'Every receipt you keep is a deduction you can use.',
		'$',
		'$31.6k',
		[
			['Interest', 12000],
			['Depreciation', 9091],
			['Taxes', 4200],
			['Management', 2400],
			['Repairs', 2300],
			['Insurance', 1600]
		]
	)
};

const MANAGEMENT = {
	'self-manage-or-hire': bars(
		'Hours a month',
		'16 h',
		'a month self-managing 4 units',
		'A manager buys back most of your time.',
		'h',
		[
			['Leasing', 6, 1],
			['Repairs', 5, 1],
			['Rent', 2, 0],
			['Calls', 3, 1]
		],
		{ hi: 0, legend: ['Yourself', 'With manager'] }
	),
	'hiring-a-manager': table(
		'Manager fees',
		'8%',
		'of rent, plus the fees around it',
		'Read every fee, not just the headline percent.',
		[
			['Management', '8%', 'ok'],
			['Leasing', 'Half a month', 'wait'],
			['Renewal', '$250', 'wait'],
			['Repair markup', '10%', 'no']
		]
	),
	'screening-and-leases': table(
		'Applicants',
		'2 of 4',
		'applicants pass a 3x-rent income rule',
		'Same rules for everyone, written down first.',
		[
			['Applicant A', '3.2x rent', 'ok'],
			['Applicant B', '2.1x rent', 'no'],
			['Applicant C', 'Prior eviction', 'no'],
			['Applicant D', '3.5x rent', 'ok', 'up']
		]
	),
	'maintenance-and-reserves': donut(
		'Yearly upkeep',
		'$425',
		'a month to set aside per door',
		'Save for repairs before they happen.',
		'$',
		'$5.1k',
		[
			['Big items', 2400],
			['Repairs', 1800],
			['Turnover', 900]
		],
		{ centerLabel: 'a year' }
	),
	'turnovers-and-evictions': bars(
		'One turnover',
		'$4,200',
		'for one turnover on an $1,800 rental',
		'Keeping a good tenant is cheaper than finding a new one.',
		'$',
		[
			['Vacancy', 1800],
			['Paint', 900],
			['Repairs', 600],
			['Leasing', 900]
		],
		{ hi: 0 }
	),
	'short-term-rental-management': donut(
		'Booking dollars',
		'52%',
		'of bookings left after running costs',
		'Cleaning and co-hosting take a big share of nightly revenue.',
		'%',
		'52%',
		[
			['You keep', 52],
			['Cleaning', 20],
			['Co-host', 20],
			['Supplies', 5],
			['Platform', 3]
		],
		{ centerLabel: 'kept' }
	)
};

const INSPECTIONS = {
	'types-of-inspections': table(
		'Inspections',
		'$1,250',
		'for a full set on an older house',
		'Each specialist inspection sees what the general one misses.',
		[
			['General', '$450', 'ok'],
			['Sewer scope', '$250', 'ok'],
			['Roof', '$300', 'wait'],
			['Pest', '$100', 'ok'],
			['Radon', '$150', 'wait']
		]
	),
	'the-inspection-period': dots(
		'Inspection period',
		'10 days',
		'to inspect and ask for repairs',
		'The clock starts the day your offer is accepted.',
		10,
		6,
		[
			[1, 'Book'],
			[3, 'Inspect'],
			[6, 'Report'],
			[9, 'Request']
		],
		[
			['Book inspector', 'Day 1'],
			['Inspection', 'Day 3'],
			['Report', 'Day 6'],
			['Repair request', 'Day 9']
		]
	),
	'reading-the-report': table(
		'Report items',
		'2 big',
		'items out of 48 actually matter',
		'Sort the report into safety, big money and small stuff.',
		[
			['Roof at end of life', '$12k', 'no'],
			['Water heater, 14 yrs', '$1.5k', 'wait'],
			['Missing GFCI', '$200', 'wait'],
			['Paint scuffs', '$0', 'ok']
		]
	),
	'negotiating-after-inspection': bars(
		'Asked vs won',
		'$9.5k',
		'credit won of $15.5k asked',
		'Ask for the big items and let the small ones go.',
		'$k',
		[
			['Roof', 8, 12],
			['Heater', 1.5, 1.5],
			['Wiring', 0, 2]
		],
		{ hi: 0, legend: ['Won', 'Asked'] }
	)
};

const ESCROW = {
	timeline: dots(
		'Escrow',
		'30 days',
		'from accepted offer to keys',
		'Each deadline protects you only until it passes.',
		30,
		17,
		[
			[1, 'Offer'],
			[3, 'Earnest'],
			[10, 'Inspection'],
			[17, 'Appraisal'],
			[21, 'Loan'],
			[30, 'Close']
		],
		[
			['Earnest money', 'Day 3'],
			['Inspection', 'Day 10'],
			['Appraisal', 'Day 17'],
			['Loan approval', 'Day 21'],
			['Closing', 'Day 30']
		]
	),
	'earnest-money-and-contingencies': table(
		'Your protections',
		'3%',
		'earnest money, protected by contingencies',
		'Contingencies let you walk away and keep your deposit.',
		[
			['Earnest money', '$9,000', 'wait'],
			['Inspection', '10 days', 'ok'],
			['Appraisal', 'Included', 'ok'],
			['Financing', '21 days', 'ok'],
			['Waived any?', 'No', 'ok', 'up']
		]
	),
	'appraisal-and-underwriting': bars(
		'Appraisal gap',
		'$20k',
		'gap you cover in cash',
		'The bank lends on the appraisal, not your price.',
		'$k',
		[
			['Offer', 400],
			['Appraisal', 380],
			['Loan', 304]
		],
		{ hi: 1 }
	),
	'title-and-closing': donut(
		'Closing costs',
		'$11k',
		'to close on a $350k house, about 3%',
		'Closing costs come from the lender, title and prepaid bills.',
		'$',
		'$11k',
		[
			['Lender', 4200],
			['Prepaids', 3500],
			['Title', 2100],
			['Escrow', 900],
			['Recording', 300]
		]
	),
	'mistakes-to-avoid': table(
		'During escrow',
		'5',
		'ways buyers break a deal in escrow',
		'Keep your finances frozen until you have keys.',
		[
			['New car loan', 'Don’t', 'no'],
			['Change jobs', 'Don’t', 'no'],
			['Big cash deposit', 'Explain it', 'wait'],
			['Miss a deadline', 'Don’t', 'no'],
			['Wire to a verified number', 'Do', 'ok', 'up']
		]
	)
};

const TERMS = {
	'deal-numbers': table(
		'A $240k rental',
		'6.0%',
		'cap rate on a $240k rental',
		'A few numbers tell you if a deal works.',
		[
			['Rent', '$2,000', 'ok'],
			['NOI', '$14,400', 'ok'],
			['Cap rate', '6.0%', 'ok'],
			['Cash flow', '+$310', 'ok', 'up'],
			['Cash on cash', '8.1%', 'ok', 'up']
		]
	),
	'loan-terms': table(
		'Loan terms',
		'75%',
		'loan to value on an investment loan',
		'These terms show up on every loan estimate.',
		[
			['Loan to value', '75%', 'ok'],
			['Rate', '7.0%', 'ok'],
			['Points', '1', 'wait'],
			['Amortization', '30 years', 'ok'],
			['DSCR', '1.25', 'ok']
		]
	),
	'strategy-terms': bars(
		'Cash to start',
		'$15k',
		'to start with a house hack',
		'Each strategy needs a different amount of cash to begin.',
		'$k',
		[
			['Hack', 15],
			['BRRRR', 60],
			['Flip', 80],
			['STR', 70],
			['Hold', 60]
		],
		{ hi: 0 }
	),
	'buying-and-ownership-terms': table(
		'At closing',
		'Clear',
		'title, so the deed can record',
		'These words describe what you own and what you owe.',
		[
			['Earnest money', '$9,000', 'ok'],
			['Title insurance', '$2,100', 'ok'],
			['Liens', 'Cleared', 'ok', 'up'],
			['Deed', 'Recorded', 'ok']
		]
	)
};

const LEGAL = {
	'llcs-and-entities': table(
		'LLC',
		'$1,100',
		'first-year cost of an LLC',
		'An LLC only protects you if you run it like a business.',
		[
			['Formation', '$300', 'ok'],
			['Yearly fee', '$800', 'wait'],
			['Separate bank account', 'Yes', 'ok'],
			['Personal assets', 'Shielded', 'ok', 'up']
		]
	),
	'insurance-first': donut(
		'Liability coverage',
		'$1.5M',
		'of liability coverage for about $2k a year',
		'Insurance pays the claim before any entity has to.',
		'$',
		'$1.5M',
		[
			['Umbrella', 1000000],
			['Landlord policy', 500000]
		],
		{ centerLabel: 'coverage' }
	),
	'fair-housing': table(
		'Protected classes',
		'7',
		'federal protected classes',
		'Same rules, same questions, for every applicant.',
		[
			['Race and color', 'Protected', 'ok'],
			['Religion', 'Protected', 'ok'],
			['Sex', 'Protected', 'ok'],
			['National origin', 'Protected', 'ok'],
			['Family, disability', 'Protected', 'ok']
		]
	),
	'leases-and-landlord-law': table(
		'Lease basics',
		'30 days',
		'to return a deposit in many states',
		'State law sets deposits, notices and entry rules.',
		[
			['Security deposit', '1 month', 'ok'],
			['Return deposit', 'Check state law', 'wait'],
			['Entry notice', '24 hours', 'ok'],
			['Late fee', '5%', 'ok']
		]
	),
	contracts: table(
		'Your exits',
		'5',
		'exits written into a good offer',
		'Contingencies are the doors out of a contract.',
		[
			['Inspection', 'Included', 'ok'],
			['Financing', 'Included', 'ok'],
			['Appraisal', 'Included', 'ok'],
			['Title', 'Included', 'ok'],
			['Sale of your home', 'Optional', 'wait']
		]
	),
	'when-to-call-an-attorney': bars(
		'Attorney vs mistake',
		'$400',
		'to review a lease vs $6k for a bad one',
		'A small fee up front beats a big bill later.',
		'$',
		[
			['Lease', 400, 6000],
			['Entity', 1200, 25000],
			['Eviction', 1500, 9000]
		],
		{ hi: 0, legend: ['Attorney', 'Mistake'] }
	)
};

const EXITS = {
	'keep-and-hold': bars(
		'Equity over time',
		'$500k',
		'equity at year 20',
		'Holding lets equity and cash flow pile up.',
		'$k',
		[
			['Y1', 70, 4],
			['Y5', 140, 25],
			['Y10', 240, 60],
			['Y15', 360, 110],
			['Y20', 500, 175]
		],
		{ legend: ['Equity', 'Cash flow'] }
	),
	refinance: bars(
		'Cash-out refi',
		'$120k',
		'pulled out without selling',
		'A new loan on the new value hands you equity as cash.',
		'$k',
		[
			['Value', 400],
			['New loan', 300],
			['Old loan', 180],
			['Cash out', 120]
		]
	),
	sell: donut(
		'A $400k sale',
		'$160k',
		'kept from a $400k sale',
		'Selling turns equity into cash after payoff, fees and tax.',
		'$',
		'$400k',
		[
			['Loan payoff', 180000],
			['You keep', 160000],
			['Taxes', 30000],
			['Agent fees', 24000],
			['Closing', 6000]
		],
		{ centerLabel: 'sale price' }
	),
	'1031-into-something-better': table(
		'Trade up',
		'$0',
		'tax owed when you trade up',
		'An exchange moves all your equity into a better property.',
		[
			['Sold', '$400k', 'ok'],
			['Tax owed', '$0', 'ok', 'up'],
			['Bought', 'A fourplex', 'ok'],
			['Cash flow', '+$1,400', 'ok', 'up']
		]
	),
	'change-the-use': bars(
		'Rent vs costs by use',
		'+$500',
		'a month by switching to mid-term',
		'The same house can earn more under a different use.',
		'$',
		[
			['Long', 1900, 1100],
			['Mid', 3100, 1800],
			['Short', 3800, 2700]
		],
		{ hi: 1, legend: ['Rent', 'Costs'] }
	),
	'seller-financing-your-sale': table(
		'You hold the note',
		'$2,158',
		'a month to you, gain taxed as you’re paid',
		'Carrying the note turns a sale into income.',
		[
			['Sale price', '$400k', 'ok'],
			['Down', '$40k', 'ok'],
			['Note', '$360k at 6%', 'ok'],
			['Payment to you', '$2,158', 'ok', 'up'],
			['Tax', 'Spread out', 'ok']
		]
	),
	'pass-it-on': bars(
		'Tax on the gain',
		'$0',
		'tax for heirs with the step-up, vs $70k if sold',
		'Heirs get a new basis, so the old gain disappears.',
		'$k',
		[
			['Gain tax', 0, 45],
			['Recapture', 0, 25]
		],
		{ hi: 0, legend: ['Inherited', 'Sold'] }
	)
};

const PORTFOLIO = {
	'start-with-the-end': bars(
		'Monthly cash flow',
		'$10k',
		'a month by year 10, the goal set first',
		'Pick the finish line, then plan each step toward it.',
		'$',
		[
			['Y2', 500, 10000],
			['Y4', 1800, 10000],
			['Y6', 4200, 10000],
			['Y8', 7000, 10000],
			['Y10', 10000, 10000]
		],
		{ legend: ['Actual', 'Goal'] }
	),
	'give-every-property-a-job': donut(
		'Portfolio jobs',
		'4 jobs',
		'every door earns its place',
		'Each property has one clear job in the plan.',
		'',
		'8 doors',
		[
			['Cash flow', 3],
			['Growth', 2],
			['Equity build', 2],
			['Tax shelter', 1]
		],
		{ centerLabel: 'portfolio' }
	),
	phases: bars(
		'Doors by phase',
		'14',
		'doors at peak, then sold down to the best 10',
		'Portfolios start, build, scale, then simplify.',
		'',
		[
			['Start', 2],
			['Build', 6],
			['Scale', 14],
			['Harvest', 10]
		],
		{ hi: 2 }
	),
	'balance-and-risk': bars(
		'Loan to value',
		'52%',
		'average loan to value; no deal above 80%',
		'Spread debt so no single loan can sink the portfolio.',
		'%',
		[
			['P1', 80, 75],
			['P2', 75, 75],
			['P3', 60, 75],
			['P4', 45, 75],
			['P5', 30, 75],
			['P6', 0, 75]
		],
		{ hi: 0, legend: ['LTV', 'Target'] }
	),
	'review-and-prune': table(
		'Yearly review',
		'1',
		'property to sell: the one that loses money',
		'Review every door once a year and cut the weakest.',
		[
			['Duplex', '+$650', 'ok', 'up'],
			['House on Oak', '+$410', 'ok'],
			['Condo', '−$120', 'no'],
			['Cabin', '+$900', 'ok', 'up'],
			['Fourplex', '+$1,100', 'ok', 'up']
		]
	)
};

const ECONOMICS = {
	'fiat-currency': bars(
		'What $100 buys',
		'$15',
		'is what $100 from 1970 bought in 2020',
		'Paper money loses buying power every year.',
		'$',
		[
			['1970', 100],
			['1980', 47],
			['1990', 30],
			['2000', 23],
			['2010', 18],
			['2020', 15]
		]
	),
	'leaving-the-gold-standard': table(
		'Timeline',
		'1971',
		'the year the dollar stopped being tied to gold',
		'Since 1971 the dollar is backed by trust, not gold.',
		[
			['1933', 'Gold recalled', 'ok'],
			['1944', 'Bretton Woods', 'ok'],
			['1971', 'Gold window closes', 'ok'],
			['Today', 'Fiat dollar', 'wait']
		]
	),
	'inflation-and-real-estate': bars(
		'Rent vs payment',
		'$2,190',
		'rent in year 5; the fixed payment stays $1,500',
		'Inflation lifts rent while a fixed mortgage stays put.',
		'$',
		[
			['Y1', 1800, 1500],
			['Y2', 1890, 1500],
			['Y3', 1985, 1500],
			['Y4', 2085, 1500],
			['Y5', 2190, 1500]
		],
		{ legend: ['Rent', 'Payment'] }
	),
	gdp: donut(
		'GDP',
		'68%',
		'of US GDP is consumer spending',
		'GDP is mostly people buying things.',
		'%',
		'100%',
		[
			['Consumers', 68],
			['Business', 17],
			['Government', 15]
		],
		{ centerLabel: 'of GDP' }
	),
	'economy-and-property-values': bars(
		'Jobs vs prices',
		'+10%',
		'home prices where jobs grew 3.2%',
		'Where jobs grow, prices follow.',
		'%',
		[
			['A', 2, 0.5],
			['B', 4, 1],
			['C', 6, 1.8],
			['D', 8, 2.5],
			['E', 10, 3.2]
		],
		{ legend: ['Prices', 'Jobs'] }
	),
	'interest-rates-and-the-fed': bars(
		'Payment on $400k',
		'$975',
		'more a month at 7% than at 3%',
		'Small rate moves change the payment a lot.',
		'$',
		[
			['3%', 1686],
			['5%', 2147],
			['7%', 2661]
		]
	),
	'money-supply-and-velocity': bars(
		'Money supply (M2)',
		'+40%',
		'more dollars in two years after 2020',
		'More money chasing the same homes lifts prices.',
		'$T',
		[
			['Jan 20', 15.4],
			['Dec 20', 19.1],
			['Dec 21', 21.6],
			['Dec 22', 21.4]
		],
		{ hi: 2 }
	),
	'housing-supply-and-demand': bars(
		'Months of supply',
		'6 months',
		'of supply is a balanced market',
		'Few homes for sale favor sellers; many favor buyers.',
		'',
		[
			['Seller', 3],
			['Balanced', 6],
			['Buyer', 8]
		],
		{ hi: 1 }
	),
	'real-estate-cycles': bars(
		'Price index',
		'4',
		'phases every market cycles through',
		'Recovery, expansion, peak, slowdown, then again.',
		'',
		[
			['Recov.', 100],
			['Expand', 120],
			['Peak', 140],
			['Slow', 130],
			['Recov.', 128]
		],
		{ hi: 2 }
	),
	'reading-economic-news': table(
		'Example week',
		'6.9%',
		'mortgage rate, about the 10-year plus 2.7',
		'A few reports explain most of the news.',
		[
			['Inflation (CPI)', '3.1%', 'wait'],
			['Jobs added', '+210k', 'ok', 'up'],
			['Fed funds', '5.25%', 'wait'],
			['10-year Treasury', '4.2%', 'wait'],
			['30-year mortgage', '6.9%', 'wait']
		]
	)
};

const FED = {
	'what-the-fed-is': table(
		'The Fed',
		'12',
		'regional Reserve Banks run the system',
		'A central board plus 12 regional banks.',
		[
			['Board of Governors', '7', 'ok'],
			['Reserve Banks', '12', 'ok'],
			['FOMC voters', '12', 'ok'],
			['Rate meetings', '8 a year', 'ok']
		]
	),
	'the-dual-mandate': bars(
		'Now vs target',
		'2%',
		'inflation target, alongside maximum employment',
		'The Fed balances stable prices against jobs.',
		'%',
		[
			['Inflation', 3.2, 2],
			['Jobless', 3.9, 4.2]
		],
		{ hi: 0, legend: ['Example', 'Target'] }
	),
	'the-feds-tools': table(
		'Tools',
		'5',
		'tools to speed up or slow down the economy',
		'Each tool changes how easy it is to borrow.',
		[
			['Fed funds rate', 'Main lever', 'ok'],
			['Balance sheet', 'QE / QT', 'ok'],
			['Discount rate', 'Bank loans', 'ok'],
			['Reserve interest', 'Floor', 'ok'],
			['Guidance', 'Signals', 'ok']
		]
	),
	'how-the-fed-moves-mortgage-rates': bars(
		'Rates',
		'2.7',
		'points between the 10-year and mortgages',
		'Mortgages follow the 10-year Treasury, not the Fed rate.',
		'%',
		[
			['Fed funds', 5.3],
			['10-year', 4.2],
			['Mortgage', 6.9]
		],
		{ hi: 2 }
	),
	'the-job-market': bars(
		'Jobs added',
		'+210k',
		'jobs a month on average',
		'Strong hiring keeps the Fed cautious on cuts.',
		'k',
		[
			['Jan', 250],
			['Feb', 180],
			['Mar', 300],
			['Apr', 170],
			['May', 220],
			['Jun', 140]
		],
		{ hi: 2 }
	),
	'what-it-means-for-investors': table(
		'If the Fed moves',
		'Plan',
		'for each move instead of predicting it',
		'Have a plan for rates going up or down.',
		[
			['Rates up', 'Prices soften', 'wait'],
			['Rates down', 'Refinance', 'ok', 'up'],
			['Inflation', 'Rents rise', 'ok', 'up'],
			['Recession', 'Vacancy risk', 'no']
		]
	)
};

const NEGOTIATING = {
	'making-the-offer': bars(
		'Offer path',
		'$384k',
		'final price vs $400k list',
		'Comps set your offer, not the list price.',
		'$k',
		[
			['List', 400],
			['Comps', 385],
			['Offer', 375],
			['Counter', 392],
			['Final', 384]
		],
		{ hi: 4 }
	),
	'after-the-inspection': table(
		'Your asks',
		'$8k',
		'credit, simpler than repairs',
		'A credit at closing is cleaner than seller repairs.',
		[
			['Closing credit', '$8k', 'ok', 'up'],
			['Seller fixes roof', 'Risky', 'wait'],
			['Price cut', '$5k', 'wait'],
			['Walk away', 'Still allowed', 'ok']
		]
	),
	'seller-concessions': donut(
		'Closing costs',
		'$9k',
		'of your closing costs paid by the seller',
		'Concessions move closing costs to the seller.',
		'$',
		'$11k',
		[
			['Seller pays', 9000],
			['You pay', 2000]
		]
	),
	'off-market-sellers': table(
		'Mail campaign',
		'1 in 1,000',
		'letters becomes a deal',
		'Off-market deals are a numbers game.',
		[
			['Letters sent', '1,000', 'ok'],
			['Calls back', '40', 'ok'],
			['Visits', '10', 'ok'],
			['Offers', '5', 'wait'],
			['Deals', '1', 'ok', 'up']
		]
	),
	'working-with-agents': table(
		'Investor agent',
		'3',
		'deals a month from a good investor agent',
		'A good agent sends deals before they hit the market.',
		[
			['Deals sent', '3 a month', 'ok'],
			['Off-market leads', '1', 'ok', 'up'],
			['Runs your numbers', 'Yes', 'ok'],
			['Buyer fee', 'Agree up front', 'wait']
		]
	),
	'contractor-bids': bars(
		'Bids',
		'$36k',
		'middle bid, with the clearest scope',
		'Compare scopes, not just totals.',
		'$k',
		[
			['Bid A', 42],
			['Bid B', 31],
			['Bid C', 36]
		],
		{ hi: 2 }
	),
	'lender-terms': table(
		'Three lenders',
		'$4,800',
		'saved by comparing three lenders',
		'Rate and points together set the real cost.',
		[
			['Lender A', '7.0% · 1 pt', 'ok'],
			['Lender B', '6.75% · 2 pts', 'ok', 'up'],
			['Lender C', '7.1% · 0 pts', 'ok'],
			['Lock', '45 days', 'wait']
		]
	),
	'appraisal-gaps': bars(
		'Gap split',
		'$10k',
		'gap split with the seller',
		'When the appraisal comes in low, split the difference.',
		'$k',
		[
			['Offer', 400],
			['Appraisal', 380],
			['New price', 390]
		],
		{ hi: 2 }
	)
};

const CONSTRUCTION = {
	foundation: table(
		'Foundation types',
		'$12k',
		'for a slab on a 1,600 sq ft house',
		'Everything above depends on the foundation.',
		[
			['Slab', '$12k', 'ok', 'up'],
			['Crawlspace', '$18k', 'ok'],
			['Basement', '$35k', 'ok'],
			['Cracks wider than ¼ in', 'Get it checked', 'no']
		]
	),
	framing: donut(
		'Framing cost',
		'$59k',
		'to frame a 1,600 sq ft house',
		'Framing is lumber and labor in almost equal parts.',
		'$k',
		'$59k',
		[
			['Lumber', 28],
			['Labor', 22],
			['Sheathing', 6],
			['Hardware', 3]
		]
	),
	roof: bars(
		'Roof lifespan',
		'25 yrs',
		'for asphalt, the most common roof',
		'Roof material sets how long until the next one.',
		'y',
		[
			['Asphalt', 25],
			['Metal', 50],
			['Tile', 60],
			['Slate', 100]
		],
		{ hi: 0 }
	),
	exterior: bars(
		'Siding per sq ft',
		'$10',
		'a sq ft for fiber cement siding',
		'Siding trades upfront cost for upkeep.',
		'$',
		[
			['Vinyl', 6],
			['Fiber', 10],
			['Wood', 12],
			['Brick', 18]
		],
		{ hi: 1 }
	),
	plumbing: table(
		'Pipe types',
		'2',
		'pipe types insurers flag',
		'Old pipe materials can block insurance.',
		[
			['PEX', 'Good', 'ok', 'up'],
			['Copper', 'Good', 'ok'],
			['Cast iron drain', 'Scope it', 'wait'],
			['Galvanized', 'Flagged', 'no'],
			['Polybutylene', 'Flagged', 'no']
		]
	),
	electrical: table(
		'Electrical',
		'200 A',
		'the panel size most homes need now',
		'Old wiring is a safety and insurance problem.',
		[
			['200 amp panel', 'Good', 'ok', 'up'],
			['100 amp panel', 'Maybe small', 'wait'],
			['GFCI near water', 'Required', 'ok'],
			['Knob and tube', 'Replace', 'no'],
			['Aluminum wiring', 'Check', 'no']
		]
	),
	hvac: bars(
		'System lifespan',
		'15 yrs',
		'for a typical AC',
		'Know the age of each system before you buy.',
		'y',
		[
			['Furnace', 20],
			['AC', 15],
			['Heat pump', 15],
			['Heater', 10]
		],
		{ hi: 1 }
	),
	'insulation-drywall': bars(
		'Insulation R-value',
		'R-49',
		'in the attic in cold climates',
		'Most heat escapes up, so the attic gets the most.',
		'',
		[
			['Attic', 49],
			['Floor', 25],
			['Walls', 15]
		],
		{ hi: 0 }
	),
	flooring: bars(
		'Installed per sq ft',
		'$4',
		'a sq ft for vinyl plank, tough for rentals',
		'Rentals need floors that shrug off wear.',
		'$',
		[
			['Carpet', 3],
			['Vinyl', 4],
			['Hardwood', 9],
			['Tile', 10]
		],
		{ hi: 1 }
	),
	kitchen: donut(
		'Kitchen budget',
		'35%',
		'of a kitchen budget goes to cabinets',
		'Cabinets and labor are most of a kitchen.',
		'%',
		'$40k',
		[
			['Cabinets', 35],
			['Labor', 25],
			['Appliances', 15],
			['Other', 13],
			['Counters', 12]
		],
		{ centerLabel: 'remodel' }
	),
	bathrooms: donut(
		'Bathroom budget',
		'40%',
		'of a bathroom goes to tile and labor',
		'Tile work drives the cost of a bathroom.',
		'%',
		'$15k',
		[
			['Tile & labor', 40],
			['Fixtures', 20],
			['Vanity', 15],
			['Plumbing', 15],
			['Other', 10]
		],
		{ centerLabel: 'remodel' }
	),
	landscaping: table(
		'Drainage check',
		'6 in',
		'drop over the first 10 ft from the house',
		'Water should always run away from the house.',
		[
			['Ground slopes away', 'Yes', 'ok', 'up'],
			['Gutters', 'Clean', 'ok'],
			['Downspouts out 5 ft', 'Extend', 'wait'],
			['Trees near foundation', 'Move', 'no']
		]
	)
};

const prefix = (subject, specs) =>
	Object.fromEntries(Object.entries(specs).map(([id, spec]) => [`${subject}/${id}`, spec]));

export const DASH = {
	...prefix('books', BOOKS),
	...prefix('strategies', STRATEGIES),
	...prefix('financing', FINANCING),
	...prefix('insurance', INSURANCE),
	...prefix('taxes', TAXES),
	...prefix('property-management', MANAGEMENT),
	...prefix('inspections', INSPECTIONS),
	...prefix('escrow-period', ESCROW),
	...prefix('investor-terms', TERMS),
	...prefix('legal-and-protection', LEGAL),
	...prefix('exit-strategies', EXITS),
	...prefix('portfolio-architecture', PORTFOLIO),
	...prefix('economics', ECONOMICS),
	...prefix('the-fed', FED),
	...prefix('negotiating', NEGOTIATING),
	...prefix('construction', CONSTRUCTION)
};
