import { findCalculator, prefillHref } from '#lib/calculators/index.js';
import {
	AGENT_REFERRAL_CONTACT,
	COMPANY_NOTE,
	LENDING_NOTICE,
	ONE_BROKERAGE_INTAKE
} from '#lib/companies.js';
import { STEPS, dealLines } from './deals.js';

const mail = (deal, to, subject, intro, ask) =>
	`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
		`${intro}\n\n${dealLines(deal).join('\n')}\n\n${ask}`
	)}`;

const calcHref = (id, numbers) => {
	const calc = findCalculator(id);
	return calc ? prefillHref(calc, numbers) : '/analyze';
};

const methodHref = (deal, method) => {
	if (!deal.href?.startsWith('/analyze/cash-flow?')) return calcHref(method, deal.numbers);
	const [path, query] = deal.href.split('?');
	const params = new URLSearchParams(query);
	params.set('method', method);
	return `${path}?${params}`;
};

const COAST_TO_COAST = 'https://coasttocoastgetaways.com';

export function stepsFor(deal, stage) {
	const maxOfferHref = calcHref('max-offer', deal.numbers);
	const rehabHref = calcHref('rehab', deal.numbers);

	if (stage === 'watch') return [];

	if (stage === 'analyze') {
		return [
			{
				id: 'numbers',
				title: 'Run the numbers',
				note: 'Check the cash flow with the strategy you plan to use.',
				actions: [
					{ label: 'Cash flow', href: methodHref(deal, 'cash-flow') },
					{ label: 'Short-term rental', href: methodHref(deal, 'short-term') },
					{ label: 'Section 8', href: calcHref('section-8-cash-flow', deal.numbers) }
				]
			},
			{
				id: 'repairs',
				title: 'Estimate repairs',
				note: 'Price the work it needs before you decide what to pay.',
				actions: [
					{ label: 'Rehab estimator', href: rehabHref },
					{ label: 'Construction lessons', href: '/learn/construction' }
				]
			},
			{
				id: 'prices',
				title: 'Check real prices',
				note: 'See what other members paid for the same work and services.',
				actions: [{ label: 'What did you pay?', href: '/prices' }]
			},
			{
				id: 'manager',
				title: 'Plan who manages it',
				note: `Decide whether you or a manager will run it. Coast to Coast Getaways manages furnished short-term and mid-term rentals. ${COMPANY_NOTE}`,
				actions: [
					{ label: 'Manager reviews', href: '/managers' },
					{ label: 'Coast to Coast Getaways', href: COAST_TO_COAST }
				]
			},
			{
				id: 'second-opinion',
				title: 'Get a second opinion',
				note: 'Have someone check your numbers before you make an offer.',
				actions: [
					{ label: 'Ask David', href: '/ask' },
					{ label: 'Deal Analysis Checklist', href: '/guides' }
				]
			}
		];
	}

	if (stage === 'escrow') {
		return [
			{
				id: 'inspection',
				title: 'Get it inspected',
				note: 'Hire a home inspector early in your inspection period. Price what they find, then ask for repairs or a credit before the period ends.',
				actions: [{ label: 'Rehab estimator', href: rehabHref }]
			},
			{
				id: 'appraisal',
				title: 'Appraisal',
				note: 'Your lender orders it. If it comes in low, rerun your max offer at the appraised value, then renegotiate or bring more cash to close.',
				actions: [{ label: 'Rerun my max offer', href: maxOfferHref }]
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
				note: 'Walk the property a day or two before closing, then sign and get the keys. Once it closes, add it to My doors.',
				actions: [],
				close: true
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

export function stepGroups(deal, stages = STEPS) {
	return stages.map((stage) => {
		const built = stepsFor(deal, stage.id).map((step) => ({
			...step,
			done: !!deal.checks?.[step.id],
			custom: false
		}));
		const added = deal.subs
			.filter((sub) => sub.stage === stage.id)
			.map((sub) => ({ ...sub, note: '', actions: [], custom: true }));
		const rows = [...built, ...added];
		return { ...stage, rows, done: rows.filter((row) => row.done).length };
	});
}

export function stepProgress(deal, stage) {
	const [{ rows, done }] = stepGroups(deal, [{ id: stage }]);
	if (!rows.length) return null;
	const next = rows.findIndex((row) => !row.done);
	return { done, total: rows.length, step: next + 1, name: rows[next]?.title ?? '' };
}
