// Free guides (the "Freebies" in the Master Spec). Each PDF goes in static/guides/ and its
// file name goes in `file`; until then the guide shows as "Coming soon". NMLS fixed to the
// company's (2142653) on December 10, 2026.

export const GUIDES = [
	{
		id: 'house-hacking',
		title: 'The House Hacker’s Ultimate Guide',
		note: 'Live in one unit, rent the rest. Loans, numbers and your team.',
		pages: 17,
		file: 'house-hackers-ultimate-guide.pdf',
		calculators: ['house-hack', 'home-cost']
	},
	{
		id: 'brrrr',
		title: 'The BRRRR Investor’s Ultimate Guide',
		note: 'Buy, rehab, rent, refinance, repeat, step by step.',
		pages: 14,
		file: 'brrrr-investors-ultimate-guide.pdf',
		calculators: ['brrrr', 'brrrr-scale']
	},
	{
		id: 'deal-checklist',
		title: 'The Deal Analysis Checklist',
		note: 'Fillable. Everything to check from first look to inspection.',
		pages: 13,
		file: 'deal-analysis-checklist.pdf',
		calculators: ['cash-flow', 'cap-rate', 'dscr', 'rental-strategy', 'max-offer']
	},
	{
		id: 'loan-playbook',
		title: 'The Investor’s Loan Playbook',
		note: 'Conventional, FHA, VA, DSCR, hard money and HELOCs compared.',
		pages: 16,
		file: 'investors-loan-playbook.pdf',
		calculators: ['refinance']
	},
	{
		id: 'rehab-toolkit',
		title: 'The Rehab Toolkit',
		note: 'Scopes, bids and a budget for your first rehab.',
		pages: 4,
		file: '',
		calculators: ['rehab', 'flip']
	},
	{
		id: 'long-distance',
		title: 'The Long-Distance Investor’s Ultimate Guide',
		note: 'Build a team and buy where the numbers work.',
		pages: 15,
		file: 'long-distance-investors-ultimate-guide.pdf',
		calculators: []
	},
	{
		id: 'better-than-cash-flow',
		title: 'The Better Than Cash Flow Ultimate Guide',
		note: 'The ten ways you make money in real estate.',
		pages: 12,
		file: 'better-than-cash-flow-ultimate-guide.pdf',
		calculators: ['better-than-cash-flow']
	},
	{
		id: 'pillars',
		title: 'The Pillars of Wealth Ultimate Guide',
		note: 'Defense, offense and investing, from the book.',
		pages: 15,
		file: 'pillars-of-wealth-ultimate-guide.pdf',
		calculators: []
	},
	{
		id: 'buyers',
		title: 'The Blueprint for Buyers',
		note: 'How buying a home works, from agent to keys.',
		pages: 19,
		file: 'blueprint-for-buyers.pdf',
		calculators: []
	},
	{
		id: 'sellers',
		title: 'The Blueprint for Sellers',
		note: 'How selling a home works, from prep to closing.',
		pages: 21,
		file: 'blueprint-for-sellers.pdf',
		calculators: []
	},
	{
		id: 'sold',
		title: 'The Sold Ultimate Guide',
		note: 'Sales lessons for agents and investors.',
		pages: 11,
		file: 'sold-ultimate-guide.pdf',
		calculators: []
	},
	{
		id: 'skill',
		title: 'The Skill Ultimate Guide',
		note: 'The skills that make an agent great.',
		pages: 11,
		file: 'skill-ultimate-guide.pdf',
		calculators: []
	},
	{
		id: 'scale',
		title: 'The Scale Ultimate Guide',
		note: 'Grow a real estate business past yourself.',
		pages: 11,
		file: 'scale-ultimate-guide.pdf',
		calculators: []
	}
];

export const guideHref = (guide) => (guide.file ? `/guides/${guide.file}` : '');

/** The guide that goes with a calculator, or null. */
export const guideFor = (calculatorId) =>
	GUIDES.find((g) => g.calculators.includes(calculatorId)) ?? null;
