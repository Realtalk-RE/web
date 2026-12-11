import { G, L, M, Q, S, W } from './dsl.js';

export const LEGAL = {
	'legal-and-protection/llcs-and-entities': [
		L('LLCs and entities', {
			prompt: 'A shield, not a force field.',
			body: 'An LLC separates a rental’s liabilities from your personal assets, if it’s run right. Toggle the habits.',
			widget: W('shield')
		}),
		G(
			'Make the shield hold.',
			'Pick the habits that keep the LLC separate.',
			W(
				'shield',
				{},
				{ on: { account: false, paperwork: false, insured: false, commingle: true } }
			),
			(v) => v.holds,
			{ on: { account: true, paperwork: true, insured: true, commingle: false } },
			'Commingling money or skipping paperwork can let a court ignore the LLC.',
			'Turn on the good habits and stop paying personal bills from it.'
		),
		Q(
			'You move a financed rental into an LLC.',
			'What might it trigger?',
			['The loan’s due-on-sale clause', 'A lower rate', 'A free appraisal'],
			0,
			'Ask your lender and attorney first.'
		),
		Q(
			'Which loans often lend to LLCs?',
			'',
			['DSCR loans', 'Most conventional loans', 'FHA loans'],
			0,
			'Many conventional loans are made to individuals.'
		)
	],

	'legal-and-protection/insurance-first': [
		L('Insurance first', {
			prompt: 'Your first line of defense.',
			body: 'For most investors, the right policy plus an umbrella protects more than any entity.',
			widget: W('umbrella')
		}),
		G(
			'Cover a $2 million lawsuit.',
			'Your policies cover $500,000. Add umbrella coverage.',
			W('umbrella', { base: 500000 }, { claim: 2000000, umbrella: 0 }),
			(v) => v.youOwe === 0,
			{ claim: 2000000, umbrella: 2000000 },
			'A $2M umbrella over $500,000 covers it.',
			'Raise the umbrella until you pay $0.'
		),
		Q(
			'Your policy must match…',
			'',
			['How each property is used', 'Your neighbor’s policy', 'The cheapest quote'],
			0,
			'A homeowner policy on a rental can leave you with a denied claim.'
		),
		Q(
			'Before buying an umbrella, check that it…',
			'',
			['Covers your rentals', 'Covers your car only', 'Has a low deductible'],
			0,
			'Some personal umbrellas leave rentals out.'
		)
	],

	'legal-and-protection/fair-housing': [
		L('Fair housing', {
			prompt: 'Describe the property, not the tenant.',
			body: 'Federal law bans discrimination based on race, color, religion, sex, national origin, familial status and disability.',
			widget: W('badge', { icon: 'people' })
		}),
		S(
			'Okay in an ad?',
			'',
			['Fine', 'Discriminatory'],
			[
				['Two bedrooms, fenced yard', 0],
				['Near a bus line', 0],
				['No smoking', 0],
				['Perfect for a young couple', 1],
				['No kids', 1],
				['Christian home', 1]
			],
			'Describe the property. Phrases about who you want can break the law.'
		),
		Q(
			'An applicant asks for an assistance animal.',
			'Your property has a no-pets rule. What applies?',
			['Reasonable accommodation rules', 'Your no-pets rule, no exceptions', 'A pet fee'],
			0,
			'Assistance animals aren’t pets under fair housing rules.'
		),
		Q(
			'Your city protects source of income.',
			'Can you turn away a housing voucher?',
			['No', 'Yes, anywhere', 'Only on weekends'],
			0,
			'Many states and cities add protected groups. Check yours.'
		)
	],

	'legal-and-protection/leases-and-landlord-law': [
		L('Leases and landlord law', {
			prompt: 'State and local law sets the rules.',
			points: [
				'Deposit limits and return deadlines.',
				'Notice periods and entry rules.',
				'Late fees and the eviction process.'
			],
			widget: W('badge', { icon: 'book' })
		}),
		S(
			'Legal or not?',
			'',
			['Legal', 'Not legal'],
			[
				['A lease written for your state', 0],
				['Entering with proper notice', 0],
				['Filing an eviction in court', 0],
				['Locking out the tenant yourself', 1],
				['Keeping the deposit past the deadline', 1]
			],
			'Update your lease when the law changes.'
		),
		M(
			'Match the rule.',
			'',
			[
				['Deposit', 'Limits and a return deadline'],
				['Entry', 'Notice before you go in'],
				['Short-term rental', 'Permits and occupancy tax'],
				['Eviction', 'Notice, court and sheriff']
			],
			'Every one is set by your state or city.'
		),
		Q(
			'Where does your lease come from?',
			'',
			['One written for your state', 'Any template online', 'Your last state’s lease'],
			0,
			'Rules differ a lot from state to state.'
		)
	],

	'legal-and-protection/contracts': [
		L('Contracts and deals', {
			prompt: 'Losses hide in deadlines and terms nobody read.',
			widget: W('escrowClock')
		}),
		S(
			'Handshake or in writing?',
			'',
			['Handshake is fine', 'Get it in writing'],
			[
				['Coffee with another investor', 0],
				['A partnership split', 1],
				['A private money loan', 1],
				['A subject-to deal', 1]
			],
			'Partnerships and private money belong in writing, reviewed by an attorney.'
		),
		Q(
			'A subject-to or seller-financed deal.',
			'What do you need?',
			['An experienced attorney', 'Nothing special', 'A bigger down payment only'],
			0,
			'Creative deals carry legal and lender risks.'
		),
		Q(
			'What’s the most common contract loss?',
			'',
			['A missed deadline', 'Bad handwriting', 'The wrong pen'],
			0,
			'Know every contingency and its deadline.'
		)
	],

	'legal-and-protection/when-to-call-an-attorney': [
		L('When to call an attorney', {
			prompt: 'Some advice is cheapest up front.',
			widget: W('badge', { icon: 'briefcase' })
		}),
		S(
			'Call an attorney?',
			'',
			['Call one', 'You can handle it'],
			[
				['Moving rentals into an LLC', 0],
				['Raising money from partners', 0],
				['Facing a lawsuit', 0],
				['Buying in a new state the first time', 0],
				['Paying the water bill', 1],
				['Approving a $150 repair', 1]
			],
			'Entities, partners, disputes and new states are worth paying for.'
		),
		Q(
			'A tenant stops paying and won’t leave.',
			'Who helps?',
			['A local eviction attorney or service', 'A locksmith', 'Your neighbor'],
			0,
			'Never do a self-help eviction.'
		),
		Q(
			'A code violation notice arrives.',
			'Worth a call?',
			['Yes', 'No, ignore it', 'Only if it’s in red ink'],
			0,
			'Disputes with the city are on the call-one list.'
		)
	]
};
