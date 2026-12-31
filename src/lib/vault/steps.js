import { findCalculator, prefillHref } from '#lib/calculators/index.js';
import {
	AGENT_REFERRAL_CONTACT,
	DISCORD_INVITE,
	LENDING_NOTICE,
	ONE_BROKERAGE_INTAKE
} from '#lib/companies.js';
import { STEPS, dealLines } from './deals.js';
import { recordHref } from './records.js';

const mail = (deal, to, subject, intro, ask) =>
	`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
		`${intro}\n\n${dealLines(deal).join('\n')}\n\n${ask}`
	)}`;

const withDeal = (href, deal) => {
	if (!deal.id || !href.startsWith('/analyze/')) return href;
	const [path, query = ''] = href.split('?');
	const params = new URLSearchParams(query);
	params.set('deal', deal.id);
	return `${path}?${params}`;
};

const calcHref = (id, deal) => {
	const calc = findCalculator(id);
	if (!calc) return '/analyze';
	const address = deal.kind === 'property' ? deal.title : '';
	return prefillHref(calc, { ...deal.numbers, address, details: deal.details ?? undefined });
};

export function stepsFor(deal, stage) {
	const maxOfferHref = withDeal(calcHref('max-offer', deal), deal);
	const rehabHref = rehabStepHref(deal);

	if (stage === 'watch') return [];

	if (stage === 'analyze') {
		return [
			{
				id: 'numbers',
				title: 'Run the numbers',
				note: 'Open the calculator with this deal filled in, then pick the strategy you plan to use at the top: long-term rental, BRRRR, house hack, flip, short-term or mid-term.',
				actions: [
					{
						label: 'Run the numbers',
						href: withDeal(
							(deal.calc?.id === 'rehab' ? '' : deal.href) || calcHref('cash-flow', deal),
							deal
						)
					}
				]
			},
			{
				id: 'repairs',
				title: 'Estimate rehab',
				note: 'Price the work it needs before you decide what to pay.',
				actions: [
					{ label: 'Rehab estimator', href: rehabHref },
					{ label: 'Construction lessons', href: '/learn/construction' }
				]
			},
			{
				id: 'second-opinion',
				title: 'Drop the deal in the forums',
				note: deal.forumPost
					? 'It’s posted in Review my deal. Open the post to read what members say about your price, numbers and rehab estimate.'
					: 'Post it in Review my deal so other members can check your purchase price, calculator results and rehab estimate before you make an offer.',
				post: deal.forumPost ? `/forums/${encodeURIComponent(deal.forumPost.id)}` : '',
				actions: deal.forumPost
					? []
					: [
							{
								label: 'Post in Review my deal',
								href: deal.id
									? `/forums?forum=analyze-my-deal&deal=${encodeURIComponent(deal.id)}`
									: '/forums?forum=analyze-my-deal'
							}
						]
			},
			{
				id: 'forum-test',
				title: 'Offer',
				headline: 'Let’s get ready to write an offer!',
				note: 'Tick this once members have reviewed your deal and the numbers hold up.',
				actions: [],
				check: true
			}
		];
	}

	if (stage === 'escrow') {
		return [
			{
				id: 'inspection',
				title: 'Inspection',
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
				note: 'Walk the property a day or two before closing, then sign and get the keys.',
				actions: []
			}
		];
	}

	if (stage === 'prep') {
		return [
			{
				id: 'rehab-done',
				title: 'Repairs/rehab completed',
				note: 'Finish the work you priced. Keep every receipt for your taxes and your next deal.',
				actions: [{ label: 'Rehab estimator', href: rehabHref }]
			},
			{
				id: 'advertised',
				title: 'Advertised for rent',
				note: 'List it with good photos at the rent your numbers used. Check what similar rentals nearby ask before you post it.',
				actions: [{ label: 'Check the rent', href: calcHref('cash-flow', deal) }]
			},
			{
				id: 'tenant',
				title: 'Tenant signed',
				note: 'Screen every applicant the same way, then sign the lease and collect the deposit and first month’s rent.',
				actions: []
			},
			{
				id: 'vault',
				title: 'Entered into your vault',
				note: 'Add it to My doors so its rent, loan and value stay with the rest of your doors.',
				actions: [],
				close: true
			}
		];
	}

	return [
		{
			id: 'preapproval',
			title: 'Get pre-approved',
			note: 'Sellers take offers with a pre-approval seriously. The One Brokerage has every loan an investor needs.',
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
				{
					label: 'Get help with the details of your offer',
					href: DISCORD_INVITE,
					target: '_blank'
				},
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

export function rehabStepHref(deal) {
	return withDeal(recordHref('repairs', deal.records?.repairs) || calcHref('rehab', deal), deal);
}

export function nextStep(deal, stage) {
	return stepsFor(deal, stage).find((step) => !deal.checks?.[step.id]) ?? null;
}

export const STEP_ABOUT = {
	numbers:
		'You find out if the deal makes money. Enter the price, rent, loan and expenses, and the calculator shows your monthly cash flow and cash-on-cash return for the strategy you pick.',
	repairs:
		'You put a price on the work the house needs, room by room, before you decide what to offer. Rehab costs change what you can pay and how much cash you need.',
	'second-opinion':
		'You post the deal in Review my deal so other investors can check your price, rent and repair numbers. Fresh eyes catch the costs you missed.',
	'forum-test':
		'Members have weighed in and your numbers still work after their feedback. Once it passes, you’re ready to make an offer.',
	preapproval:
		'A lender checks your income, credit and cash and tells you how much they’ll lend. Your offer goes in with a pre-approval letter so the seller knows you can close.',
	agent:
		'You pick an agent who works with investors. They pull comparable sales, write and send your offer, and guide you through inspection and closing.',
	offer:
		'You and your agent send the seller a price and terms: your deposit, how long you have to inspect, and when you’ll close. The seller accepts, counters or says no.',
	inspection:
		'An inspector goes through the house and writes up what’s wrong. You use the report to ask the seller for repairs or a credit, or to walk away during your inspection period.',
	appraisal:
		'Your lender sends an appraiser to confirm the house is worth what you’re paying. If it comes in low, the loan shrinks, so you renegotiate or bring more cash.',
	loan: 'The lender’s underwriter reviews everything and signs off on your loan. They may ask for more paperwork, and the clear to close comes when they’re done.',
	insurance:
		'You buy a landlord insurance policy that starts on closing day. Your lender won’t fund the loan without it.',
	walkthrough:
		'You walk the house one last time to make sure it’s in the shape you agreed to, then sign the closing papers, the money moves and you get the keys.',
	'rehab-done':
		'Your contractor finishes the repairs you priced. Keep your receipts, because they count toward your taxes and help you price your next deal.',
	advertised:
		'You list the house for rent with good photos and a price based on nearby rentals. Showings start and applications come in.',
	tenant:
		'You screen applicants for income, credit and rental history, then sign a lease with the best one and collect the deposit and first month’s rent.',
	vault:
		'The house moves into My doors with its rent, loan and value. From here, it counts toward your portfolio and you track it with the rest of your doors.'
};
