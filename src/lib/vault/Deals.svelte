<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Checklist from './Checklist.svelte';
	import StepDashes from './StepDashes.svelte';
	import {
		CHECKLISTS,
		STEPS,
		VAULT_STEP,
		listDeals,
		previousStage,
		removeDeal,
		setStage,
		trackResult,
		untrackedResults,
		doorDraftFrom,
		holdVaultDraft
	} from './deals.js';

	// The Deal Funnel: 1 Analyze, 2 Offer, 3 Escrow, then 4 the deal moves to My doors. Each
	// deal shows one button for its next step; Offer and Escrow each have a checklist.

	let deals = $state([]);
	let recent = $state([]);
	let open = $state(null); // { id, step } of the checklist on screen

	function refresh() {
		deals = listDeals();
		recent = untrackedResults();
	}

	onMount(refresh);

	const inStage = (id) => deals.filter((d) => d.stage === id);
	const steps = $derived(STEPS.map((s) => ({ ...s, deals: inStage(s.id) })));
	const moved = $derived(inStage(VAULT_STEP.id));
	const passed = $derived(inStage('passed'));
	const active = $derived(steps.reduce((n, s) => n + s.deals.length, 0));
	const openDeal = $derived(open ? deals.find((d) => d.id === open.id) : null);

	const numOf = (id) => [...STEPS, VAULT_STEP].find((s) => s.id === id)?.num ?? 0;
	// The top dashes fill to the step the furthest-along deal has reached.
	const reached = $derived(Math.max(0, ...deals.map((d) => numOf(d.stage))));
	const plural = (n) => `${n} ${n === 1 ? 'deal' : 'deals'}`;
	const counts = $derived(Object.fromEntries(steps.map((s) => [s.id, plural(s.deals.length)])));

	const labelOf = (id) => STEPS.find((s) => s.id === id)?.label ?? '';
	const doneCount = (deal, step) => CHECKLISTS[step].filter((item) => deal.checks?.[item]).length;

	function moveTo(deal, stage) {
		setStage(deal.id, stage);
		refresh();
	}

	function makeOffer(deal) {
		moveTo(deal, 'offer');
		open = { id: deal.id, step: 'offer' };
	}

	function openEscrow(deal) {
		moveTo(deal, 'escrow');
		open = { id: deal.id, step: 'escrow' };
	}

	function moveToVault(deal) {
		setStage(deal.id, VAULT_STEP.id);
		holdVaultDraft(doorDraftFrom(deal));
		goto('/portfolio');
	}

	function track(result) {
		trackResult(result);
		refresh();
	}

	function remove(deal) {
		removeDeal(deal.id);
		refresh();
	}
</script>

<div class="funnel">
	<StepDashes size="large" {reached} {counts} label="Deal Funnel" />

	{#if !active && !moved.length}
		<EmptyState
			icon="calculator"
			title="No deals yet"
			note="Save a property in Analyze, or track a result below, and it starts at step 1. Move it to Offer, then Escrow, and when it closes it goes into My doors."
		>
			{#snippet action()}
				<Button variant="primary" href="/analyze">Analyze a deal</Button>
			{/snippet}
		</EmptyState>
	{/if}

	{#each steps as s (s.id)}
		{#if active}
			<section class="funnel__group" aria-label="Step {s.num}: {s.label}">
				<SectionHead
					title="{s.num}. {s.label}"
					level={2}
					size="title"
					href={s.id === 'analyze' ? '/analyze' : ''}
					linkLabel="Open the calculator"
				/>
				<p class="funnel__note">{s.note}</p>
				{#if !s.deals.length}
					<p class="funnel__empty">
						{s.id === 'analyze'
							? 'Nothing waiting. Save a property in Analyze to add one.'
							: `No deals here yet. Move one up from ${labelOf(previousStage(s.id))}.`}
					</p>
				{/if}
				<div class="funnel__list">
					{#each s.deals as deal (deal.id)}
						<Card>
							<div class="deal">
								<div class="deal__step">
									<StepDashes reached={s.num} label={deal.title} />
									<span>Step {s.num} of 4 · {s.label}</span>
								</div>
								<div class="deal__head">
									<a class="deal__title" href={deal.href}>{deal.title}</a>
									{#if deal.value}<span class="deal__value">{deal.value}</span>{/if}
								</div>
								{#if deal.sub}<p class="deal__sub">{deal.sub}</p>{/if}
								{#if CHECKLISTS[s.id]}
									<p class="deal__progress">
										{doneCount(deal, s.id)} of {CHECKLISTS[s.id].length} done on the {s.label.toLowerCase()}
										checklist
									</p>
								{/if}
								<div class="deal__actions">
									{#if s.id === 'analyze'}
										<Button variant="primary" size="compact" onclick={() => makeOffer(deal)}>
											Make an offer
										</Button>
									{:else if s.id === 'offer'}
										<Button variant="primary" size="compact" onclick={() => openEscrow(deal)}>
											Offer accepted: go to Escrow
										</Button>
										<Button
											variant="tint"
											size="compact"
											onclick={() => (open = { id: deal.id, step: 'offer' })}
										>
											Offer checklist
										</Button>
									{:else}
										<Button variant="primary" size="compact" onclick={() => moveToVault(deal)}>
											Closed: move to My doors
										</Button>
										<Button
											variant="tint"
											size="compact"
											onclick={() => (open = { id: deal.id, step: 'escrow' })}
										>
											Escrow checklist
										</Button>
									{/if}
									<Button variant="outline" size="compact" href={deal.href}
										>Open in calculator</Button
									>
								</div>
								<div class="deal__links">
									{#if previousStage(s.id)}
										<Button
											variant="link"
											size="compact"
											onclick={() => moveTo(deal, previousStage(s.id))}
										>
											Back to {labelOf(previousStage(s.id))}
										</Button>
									{/if}
									<Button variant="link" size="compact" onclick={() => moveTo(deal, 'passed')}>
										Pass on it
									</Button>
								</div>
							</div>
						</Card>
					{/each}
				</div>
			</section>
		{/if}
	{/each}

	{#if passed.length}
		<section class="funnel__group" aria-label="Passed">
			<SectionHead title="Passed · {passed.length}" level={2} size="title" />
			<ul class="funnel__rows">
				{#each passed as deal (deal.id)}
					<li>
						<a href={deal.href}>{deal.title}</a>
						<span class="funnel__row-actions">
							<Button variant="tint" size="compact" onclick={() => moveTo(deal, 'analyze')}>
								Bring back
							</Button>
							<Button variant="link" size="compact" onclick={() => remove(deal)}>Remove</Button>
						</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if recent.length}
		<section class="funnel__group" aria-label="Recent results">
			<SectionHead title="Add a recent result" level={2} size="title" />
			<ul class="funnel__rows">
				{#each recent as r (r.at)}
					<li>
						<span><b>{r.name}</b> · {r.label}: {r.value}</span>
						<Button variant="tint" size="compact" onclick={() => track(r)}>Add to step 1</Button>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

{#if openDeal}
	<Checklist
		deal={openDeal}
		step={open.step}
		open={!!openDeal}
		onclose={() => (open = null)}
		onchange={refresh}
	/>
{/if}

<style>
	.funnel {
		display: flex;
		flex-direction: column;
		gap: 1.75rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.deal__step {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		max-width: 16rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.funnel__group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.funnel__note,
	.funnel__empty {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.funnel__empty {
		padding: 1rem;
		border: 1px dashed var(--rt-line);
		border-radius: calc(var(--rt-radius-squircle-24) - 0.25rem);
		corner-shape: var(--rt-corner-shape);
	}
	.funnel__list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.deal {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.deal__head {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		align-items: baseline;
	}
	.deal__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.deal__value {
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
		white-space: nowrap;
	}
	.deal__sub,
	.deal__progress {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.deal__progress {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.deal__actions,
	.deal__links {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
	}
	.deal__links {
		gap: 1rem;
	}
	.funnel__rows {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.funnel__rows li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		padding: 0.5rem 0;
		border-bottom: 1px solid var(--rt-line);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.funnel__rows a {
		color: var(--rt-ink);
	}
	.funnel__row-actions {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
</style>
