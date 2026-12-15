<script>
	import EditSheet from '#lib/components/EditSheet/EditSheet.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Checkbox from '#lib/components/Toggle/Checkbox.svelte';
	import { findCalculator, prefillHref } from '#lib/calculators/index.js';
	import {
		AGENT_REFERRAL_CONTACT,
		COMPANY_NOTE,
		LENDING_NOTICE,
		ONE_BROKERAGE_INTAKE
	} from '#lib/companies.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { dealLines, setCheck } from './deals.js';

	/**
	 * The checklist for a Deal Funnel step: `step` is 'offer' (pre-approval, agent, the offer)
	 * or 'escrow' (inspection to closing). Ticks are kept on the deal, so the list picks up
	 * where the member left off.
	 */
	let { deal, step = 'offer', open = false, onclose, onchange } = $props();

	const viewport = viewportVariant();

	const mail = (to, subject, intro, ask) =>
		`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
			`${intro}\n\n${dealLines(deal).join('\n')}\n\n${ask}`
		)}`;

	const preapprovalHref = $derived(
		mail(
			ONE_BROKERAGE_INTAKE,
			'Pre-approval request from RealTalk',
			'Hi, I found a deal on RealTalk and would like to get pre-approved for it.',
			'Name:\nPhone:\nBest time to reach me:\n'
		)
	);
	const agentHref = $derived(
		mail(
			AGENT_REFERRAL_CONTACT,
			'Agent referral request from RealTalk',
			'Hi, I’m pursuing this deal and would like to be connected with an investor-friendly agent.',
			'Name:\nPhone:\nCity or market:\n'
		)
	);
	const maxOffer = findCalculator('max-offer');
	const maxOfferHref = $derived(maxOffer ? prefillHref(maxOffer, deal.numbers) : '/analyze');

	const loanHref = $derived(
		mail(
			ONE_BROKERAGE_INTAKE,
			'Loan question from RealTalk',
			'Hi, I’m in escrow on this deal and have a question about my loan.',
			'Name:\nPhone:\nClosing date:\n'
		)
	);

	const offerSteps = $derived([
		{
			id: 'preapproval',
			title: 'Get pre-approved',
			note: `Sellers take offers with a pre-approval seriously. The One Brokerage has every loan an investor needs. ${COMPANY_NOTE}`,
			fine: LENDING_NOTICE,
			actions: [{ label: 'Email The One Brokerage', href: preapprovalHref }]
		},
		{
			id: 'agent',
			title: 'Get an agent',
			note: 'An investor-friendly agent pulls comps, writes the offer and walks you through inspections.',
			actions: [{ label: 'Ask for an agent referral', href: agentHref }]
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
	]);

	const escrowSteps = $derived([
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
			actions: [{ label: 'Email The One Brokerage', href: loanHref }]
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
	]);

	const steps = $derived(step === 'escrow' ? escrowSteps : offerSteps);
	const title = $derived(step === 'escrow' ? 'Escrow checklist' : 'Offer checklist');

	function mark(item, done) {
		setCheck(deal.id, item, done);
		onchange?.();
	}
</script>

<EditSheet
	{open}
	{title}
	variant={viewport.variant}
	saveLabel="Done"
	onclose={() => onclose?.()}
	onsave={() => onclose?.()}
>
	<ol class="pursue">
		{#each steps as item, i (item.id)}
			<li class="pursue__step">
				<span class="pursue__num" aria-hidden="true">{i + 1}</span>
				<div class="pursue__body">
					<h3 class="pursue__title">{item.title}</h3>
					<p class="pursue__note">{item.note}</p>
					{#if item.fine}<p class="pursue__fine">{item.fine}</p>{/if}
					{#if item.actions.length}
						<div class="pursue__actions">
							{#each item.actions as action (action.label)}
								<Button variant="tint" size="compact" href={action.href}>{action.label}</Button>
							{/each}
						</div>
					{/if}
					<Checkbox
						label="Done"
						checked={!!deal.checks?.[item.id]}
						onchange={(on) => mark(item.id, on)}
					/>
				</div>
			</li>
		{/each}
	</ol>
</EditSheet>

<style>
	.pursue {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.pursue__step {
		display: flex;
		gap: 0.75rem;
	}
	.pursue__num {
		flex: none;
		width: 2rem;
		height: 2rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: var(--rt-title-weight);
	}
	.pursue__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.pursue__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.pursue__note,
	.pursue__fine {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.pursue__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.pursue__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
</style>
