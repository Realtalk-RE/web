import { findCalculator, prefillHref } from '#lib/calculators/index.js';
import {
	AGENT_REFERRAL_CONTACT,
	COMPANY_NOTE,
	LENDING_NOTICE,
	ONE_BROKERAGE_INTAKE
} from '#lib/companies.js';
import { dealLines } from './deals.js';

const mail = (deal, to, subject, intro, ask) =>
	`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
		`${intro}\n\n${dealLines(deal).join('\n')}\n\n${ask}`
	)}`;

export function stepsFor(deal, stage) {
	const maxOffer = findCalculator('max-offer');
	const maxOfferHref = maxOffer ? prefillHref(maxOffer, deal.numbers) : '/analyze';

	if (stage === 'escrow') {
		return [
			{
				id: 'inspection',
				title: 'Get it inspected',
				note: 'Hire a home inspector early in your inspection period. Ask for repairs or a credit before the period ends.',
				actions: []
			},
			{
				id: 'appraisal',
				title: 'Appraisal',
				note: 'Your lender orders it. If it comes in low, renegotiate the price or bring more cash to close.',
				actions: []
			},
			{
				id: 'loan',
				title: 'Final loan approval',
				note: 'Send your lender what they ask for right away, and don’t open new credit until you close.',
				fine: LENDING_NOTICE,
				actions: [
					{
						label: 'Email The One Brokerage',
						href: mail(
							deal,
							ONE_BROKERAGE_INTAKE,
							'Loan question from RealTalk',
							'Hi, I’m in escrow on this deal and have a question about my loan.',
							'Name:\nPhone:\nClosing date:\n'
						)
					}
				]
			},
			{
				id: 'insurance',
				title: 'Insure it',
				note: 'A rental needs a landlord policy, not a homeowner’s policy. Have it in place before closing.',
				actions: []
			},
			{
				id: 'walkthrough',
				title: 'Final walkthrough and closing',
				note: 'Walk the property a day or two before closing, then sign and get the keys.',
				actions: []
			}
		];
	}

	return [
		{
			id: 'preapproval',
			title: 'Get pre-approved',
			note: `Sellers take offers with a pre-approval seriously. The One Brokerage has every loan an investor needs. ${COMPANY_NOTE}`,
			fine: LENDING_NOTICE,
			actions: [
				{
					label: 'Email The One Brokerage',
					href: mail(
						deal,
						ONE_BROKERAGE_INTAKE,
						'Pre-approval request from RealTalk',
						'Hi, I found a deal on RealTalk and would like to get pre-approved for it.',
						'Name:\nPhone:\nBest time to reach me:\n'
					)
				}
			]
		},
		{
			id: 'agent',
			title: 'Get an agent',
			note: 'An investor-friendly agent pulls comps, writes the offer and walks you through inspections.',
			actions: [
				{
					label: 'Ask for an agent referral',
					href: mail(
						deal,
						AGENT_REFERRAL_CONTACT,
						'Agent referral request from RealTalk',
						'Hi, I’m pursuing this deal and would like to be connected with an investor-friendly agent.',
						'Name:\nPhone:\nCity or market:\n'
					)
				}
			]
		},
		{
			id: 'offer',
			title: 'Write your offer',
			note: 'Know the most you can pay before you write it, and what to check before you close.',
			actions: [
				{ label: 'Find my max offer', href: maxOfferHref },
				{ label: 'Deal Analysis Checklist', href: '/guides' }
			]
		}
	];
}
