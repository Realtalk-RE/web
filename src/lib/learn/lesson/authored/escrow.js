import { G, L, M, O, Q, S, W } from './dsl.js';

export const ESCROW = {
	'escrow-period/timeline': [
		L('The escrow timeline', {
			prompt: 'About 30 to 45 days.',
			body: 'Slide from accepted offer to closing day.',
			widget: W('escrowClock')
		}),
		O(
			'Put escrow in order.',
			'',
			[
				'Offer accepted',
				'Earnest money deposited',
				'Inspections',
				'Appraisal',
				'Clear to close',
				'Closing Disclosure',
				'Signing and keys'
			],
			'The Closing Disclosure arrives at least three business days before closing.'
		),
		G(
			'Find the inspection deadline.',
			'Slide to the last day your inspection contingency protects you.',
			W('escrowClock', {}, { day: 0 }),
			(v) => v.day === 10,
			{ day: 10 },
			'After that, you can’t cancel over what the inspection found.',
			'It’s the first green deadline.'
		),
		Q(
			'When does the Closing Disclosure arrive?',
			'',
			['At least three business days before closing', 'At the closing table', 'A month after'],
			0,
			'Compare it to your Loan Estimate before you sign.'
		)
	],

	'escrow-period/earnest-money-and-contingencies': [
		L('Earnest money and contingencies', {
			prompt: 'Your deposit and your ways out.',
			body: 'Each green deadline is a way out. Slide past them and watch them disappear.',
			widget: W('escrowClock')
		}),
		G(
			'Find when you’re fully committed.',
			'Slide to the first day with no ways out left.',
			W('escrowClock', {}, { day: 5 }),
			(v) => v.protections === 0 && v.day === 22,
			{ day: 22 },
			'After the loan deadline passes, backing out can cost your earnest money.',
			'Go one day past the last green deadline.'
		),
		M(
			'Match the contingency.',
			'Tap one, then what it protects.',
			[
				['Inspection', 'Problems with the house'],
				['Appraisal', 'A value below the price'],
				['Loan', 'Financing falling through'],
				['HOA documents', 'Rules and fees you didn’t expect']
			],
			'Every one has a deadline. Put them all on your calendar the day you go under contract.'
		),
		Q(
			'You miss the inspection deadline.',
			'What’s at risk?',
			['Your earnest money', 'Nothing', 'Your credit score'],
			0,
			'Once a contingency deadline passes, it stops protecting your deposit.'
		)
	],

	'escrow-period/appraisal-and-underwriting': [
		L('Appraisal and underwriting', {
			prompt: 'Two checks: you, and the house.',
			body: 'Underwriting checks you can repay. The appraisal checks the house is worth the loan. Here it came in $20,000 low.',
			widget: W('appraisalGap')
		}),
		G(
			'Close the gap.',
			'The appraisal is $380,000. Negotiate the price so you bring $80,000 or less.',
			W('appraisalGap', {}, { price: 400000 }),
			(v) => v.cash <= 80000,
			{ price: 384000 },
			'The lender lends against the lower number, so every dollar over appraisal is your cash.',
			'Lower the price.'
		),
		S(
			'Your options when it appraises low',
			'',
			['Real option', 'Not an option'],
			[
				['Ask the seller to lower the price', 0],
				['Bring more cash', 0],
				['Split the difference', 0],
				['Challenge with better comps', 0],
				['Ask the lender to ignore it', 1]
			],
			'Your appraisal contingency may also let you cancel.'
		),
		Q(
			'Underwriting asks for bank statements.',
			'What do you do?',
			['Send them fast', 'Wait a week', 'Ignore it'],
			0,
			'Slow answers delay closing.'
		)
	],

	'escrow-period/title-and-closing': [
		L('Title and closing', {
			prompt: 'Clean ownership, then the keys.',
			body: 'The title company searches for liens, judgments and ownership problems.',
			widget: W('badge', { icon: 'key' })
		}),
		M(
			'Match it.',
			'',
			[
				['Owner’s title policy', 'Protects you'],
				['Lender’s title policy', 'Protects the lender'],
				['Title search', 'Finds liens and judgments'],
				['Recording', 'Makes the sale public record']
			],
			'You want the owner’s policy, even though the lender only requires theirs.'
		),
		S(
			'Closing cost or not?',
			'',
			['Closing cost', 'Not one'],
			[
				['Lender fees', 0],
				['Title and escrow fees', 0],
				['Prepaid taxes and insurance', 0],
				['Recording fees', 0],
				['Your moving truck', 1]
			],
			'Compare the Closing Disclosure to your Loan Estimate and ask about anything that changed.'
		),
		Q(
			'What does the title company look for?',
			'',
			['Liens and ownership problems', 'Termites', 'Roof leaks'],
			0,
			'The inspector looks at the house. Title looks at the ownership.'
		)
	],

	'escrow-period/mistakes-to-avoid': [
		L('Mistakes to avoid', {
			prompt: 'Most deals that fall apart didn’t have to.',
			widget: W('badge', { icon: 'shield-warning' })
		}),
		S(
			'Safe during escrow?',
			'',
			['Safe', 'Can sink the loan'],
			[
				['Paying your bills on time', 0],
				['Answering your lender fast', 0],
				['Financing new furniture', 1],
				['Changing jobs', 1],
				['A big cash deposit with no paper trail', 1]
			],
			'Your lender re-checks your credit and job before closing.'
		),
		Q(
			'An email says the wiring instructions changed.',
			'What do you do?',
			[
				'Call the title company at a number you already know',
				'Wire to the new account',
				'Reply to the email to confirm'
			],
			0,
			'Title companies rarely change instructions by email. Scammers do.'
		),
		Q(
			'The appraisal deadline is tomorrow.',
			'What should already be done?',
			[
				'It’s on your calendar from day one',
				'Nothing, deadlines are flexible',
				'Your agent will remember'
			],
			0,
			'Missing a contingency deadline is one of the most common, avoidable mistakes.'
		)
	]
};
