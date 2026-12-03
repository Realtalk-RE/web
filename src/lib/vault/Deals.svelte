<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Pursue from './Pursue.svelte';
	import {
		STAGES,
		listDeals,
		removeDeal,
		setStage,
		startPursuing,
		trackResult,
		untrackedResults,
		doorDraftFrom
	} from './deals.js';

	/** The deal pipeline. `onaddtodoors(draft)` hands a closed deal's numbers to the Doors tab. */
	let { onaddtodoors } = $props();

	let deals = $state([]);
	let recent = $state([]);
	let pursuing = $state(null);

	function refresh() {
		deals = listDeals();
		recent = untrackedResults();
		if (pursuing) pursuing = deals.find((d) => d.id === pursuing.id) ?? null;
	}

	$effect(() => {
		refresh();
	});

	const labelFor = (id) => STAGES.find((s) => s.id === id)?.label ?? '';
	const groups = $derived(
		STAGES.map((s) => ({ ...s, deals: deals.filter((d) => d.stage === s.id) })).filter(
			(g) => g.deals.length
		)
	);
	const counts = $derived(
		STAGES.filter((s) => s.id !== 'passed').map((s) => ({
			...s,
			count: deals.filter((d) => d.stage === s.id).length
		}))
	);

	function move(deal, label) {
		const stage = STAGES.find((s) => s.label === label);
		if (stage) setStage(deal.id, stage.id);
		refresh();
	}

	function pursue(deal) {
		startPursuing(deal);
		refresh();
		pursuing = deals.find((d) => d.id === deal.id) ?? deal;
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

<div class="deals">
	<ol class="deals__pipeline" aria-label="Pipeline">
		{#each counts as s (s.id)}
			<li class="deals__count" class:deals__count--on={s.count > 0}>
				<b>{s.count}</b>
				<span>{s.label}</span>
			</li>
		{/each}
	</ol>

	{#if !deals.length}
		<EmptyState
			icon="calculator"
			title="No deals yet"
			note="Save a property in Analyze, or track a result below, and it shows up here. Move it along as you make offers and close."
		>
			{#snippet action()}
				<Button variant="primary" href="/analyze">Analyze a deal</Button>
			{/snippet}
		</EmptyState>
	{/if}

	{#each groups as group (group.id)}
		<section class="deals__group" aria-label={group.label}>
			<SectionHead title="{group.label} · {group.deals.length}" level={2} size="title" />
			<p class="deals__note">{group.note}</p>
			<div class="deals__list">
				{#each group.deals as deal (deal.id)}
					<Card>
						<div class="deal">
							<div class="deal__head">
								<a class="deal__title" href={deal.href}>{deal.title}</a>
								{#if deal.value}<span class="deal__value">{deal.value}</span>{/if}
							</div>
							{#if deal.sub}<p class="deal__sub">{deal.sub}</p>{/if}
							<div class="deal__row">
								<div class="deal__stage">
									<Select
										label="Stage"
										options={STAGES.map((s) => s.label)}
										value={labelFor(deal.stage)}
										onchange={(label) => move(deal, label)}
									/>
								</div>
								<div class="deal__actions">
									{#if deal.stage === 'analyzed' || deal.stage === 'pursuing'}
										<Button variant="primary" size="compact" onclick={() => pursue(deal)}>
											Pursue this deal
										</Button>
									{/if}
									{#if deal.stage === 'closed'}
										<Button
											variant="primary"
											size="compact"
											onclick={() => onaddtodoors?.(doorDraftFrom(deal))}
										>
											Add to my doors
										</Button>
									{/if}
									<Button variant="outline" size="compact" href={deal.href}>Open numbers</Button>
									<Button variant="link" size="compact" onclick={() => remove(deal)}>Remove</Button>
								</div>
							</div>
						</div>
					</Card>
				{/each}
			</div>
		</section>
	{/each}

	{#if recent.length}
		<section class="deals__group" aria-label="Recent results">
			<SectionHead title="Track a recent result" level={2} size="title" />
			<ul class="deals__recent">
				{#each recent as r (r.at)}
					<li>
						<span><b>{r.name}</b> · {r.label}: {r.value}</span>
						<Button variant="tint" size="compact" onclick={() => track(r)}>Track it</Button>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

{#if pursuing}
	<Pursue deal={pursuing} open={!!pursuing} onclose={() => (pursuing = null)} onchange={refresh} />
{/if}

<style>
	.deals {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding: 1.5rem 2rem 2rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	@media (max-width: 767px) {
		.deals {
			padding: 1.25rem 1rem 2rem;
		}
	}
	.deals__pipeline {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0.5rem;
	}
	.deals__count {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		padding: 0.75rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-screen);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.deals__count b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		color: var(--rt-ink);
	}
	.deals__count--on {
		background: var(--rt-wash);
		color: var(--rt-blue-text);
	}
	@media (max-width: 767px) {
		.deals__pipeline {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
	}
	.deals__group {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.deals__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.deals__list {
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
	.deal__sub {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.deal__row {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		gap: 0.75rem;
	}
	.deal__stage {
		width: 14rem;
		max-width: 100%;
	}
	.deal__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
	}
	.deals__recent {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.deals__recent li {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		padding: 0.5rem 0;
		border-bottom: 1px solid var(--rt-line);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
</style>
