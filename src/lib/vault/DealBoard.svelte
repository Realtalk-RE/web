<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import Field from '#lib/components/Field/Field.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Tray from '#lib/components/Tray/Tray.svelte';
	import { cleanNumber } from '#lib/components/Calculator/cashFlow.js';
	import { canSave, saveProperty, SIGN_UP_HREF } from '#lib/calculators/savedProperties.js';
	import Checklist from './Checklist.svelte';
	import {
		BOARD,
		CHECKLISTS,
		doorDraftFrom,
		holdVaultDraft,
		listDeals,
		previousStage,
		removeDeal,
		setStage,
		trackResult,
		untrackedResults
	} from './deals.js';

	const NEXT = {
		watch: { to: 'analyze', label: 'Start analyzing' },
		analyze: { to: 'offer', label: 'Make an offer' },
		offer: { to: 'escrow', label: 'Offer accepted' },
		escrow: { to: 'vault', label: 'Closed: it’s mine' }
	};

	const ctx = useClerkContext();
	let deals = $state([]);
	let recent = $state([]);
	let open = $state(null);
	let dragging = $state('');
	let over = $state('');
	let adding = $state(false);
	let draft = $state({ address: '', price: '', rent: '' });
	let mounted = $state(false);

	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	const columns = $derived(
		BOARD.map((stage) => ({ ...stage, deals: deals.filter((d) => d.stage === stage.id) }))
	);
	const passed = $derived(deals.filter((d) => d.stage === 'passed'));
	const openDeal = $derived(open ? deals.find((d) => d.id === open.id) : null);
	const plural = (n) => `${n} ${n === 1 ? 'deal' : 'deals'}`;
	const labelOf = (id) => BOARD.find((s) => s.id === id)?.label ?? '';
	const doneCount = (deal, step) => CHECKLISTS[step].filter((item) => deal.checks?.[item]).length;

	function refresh() {
		deals = listDeals();
		recent = untrackedResults();
	}

	onMount(() => {
		refresh();
		mounted = true;
	});

	function move(deal, stage) {
		if (!deal || deal.stage === stage) return;
		setStage(deal.id, stage);
		if (stage === 'vault') {
			holdVaultDraft(doorDraftFrom(deal));
			goto('/portfolio');
		}
		refresh();
		if (stage === 'offer' || stage === 'escrow') open = { id: deal.id, step: stage };
	}

	function drop(event, stage) {
		event.preventDefault();
		const deal = deals.find((d) => d.id === dragging);
		dragging = '';
		over = '';
		move(deal, stage);
	}

	function startDrag(event, deal) {
		dragging = deal.id;
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData('text/plain', deal.id);
	}

	function remove(deal) {
		removeDeal(deal.id);
		refresh();
	}

	function track(result) {
		trackResult(result);
		refresh();
	}

	function addProperty(event) {
		event.preventDefault();
		if (!draft.address.trim()) return;
		saveProperty({ address: draft.address.trim(), price: draft.price, rent: draft.rent });
		draft = { address: '', price: '', rent: '' };
		adding = false;
		refresh();
	}
</script>

<section class="board" aria-label="Deal board">
	<SectionHead title="Deals" level={2} size="title" />
	<div class="board__columns">
		{#each columns as column (column.id)}
			<div
				class="board__column"
				class:board__column--over={over === column.id}
				role="group"
				aria-label="{column.label}, {plural(column.deals.length)}"
				ondragover={(event) => {
					event.preventDefault();
					over = column.id;
				}}
				ondragleave={() => (over = '')}
				ondrop={(event) => drop(event, column.id)}
			>
				<Tray title={column.label} note={column.note}>
					{#if column.id === 'watch'}
						{#if adding}
							<form class="board__add" onsubmit={addProperty}>
								<Field label="Address" inputmode="text" bind:value={draft.address} />
								<Field label="Price" prefix="$" format={cleanNumber} bind:value={draft.price} />
								<Field
									label="Rent"
									prefix="$"
									suffix="/mo"
									format={cleanNumber}
									bind:value={draft.rent}
								/>
								<span class="board__row">
									<Button variant="primary" size="compact" type="submit">Add to watchlist</Button>
									<Button variant="tertiary" size="compact" onclick={() => (adding = false)}>
										Cancel
									</Button>
								</span>
							</form>
						{:else if member}
							<Button variant="outline" size="compact" onclick={() => (adding = true)}>
								Add a property
							</Button>
						{:else}
							<Button variant="outline" size="compact" href={SIGN_UP_HREF}>
								Sign up free to save
							</Button>
						{/if}
					{/if}

					{#each column.deals as deal (deal.id)}
						<article
							class="deal"
							class:deal--dragging={dragging === deal.id}
							draggable="true"
							ondragstart={(event) => startDrag(event, deal)}
							ondragend={() => {
								dragging = '';
								over = '';
							}}
						>
							<a class="deal__title" href={deal.href}>{deal.title}</a>
							{#if deal.sub}<span class="deal__sub">{deal.sub}</span>{/if}
							{#if deal.value}<span class="deal__value">{deal.value}</span>{/if}
							{#if CHECKLISTS[column.id]}
								<button
									type="button"
									class="deal__progress"
									onclick={() => (open = { id: deal.id, step: column.id })}
								>
									{doneCount(deal, column.id)} of {CHECKLISTS[column.id].length} done
								</button>
							{/if}
							<span class="board__row">
								{#if NEXT[column.id]}
									<Button
										variant="primary"
										size="compact"
										onclick={() => move(deal, NEXT[column.id].to)}
									>
										{NEXT[column.id].label}
									</Button>
								{/if}
								{#if previousStage(column.id) && column.id !== 'vault' && column.id !== 'watch'}
									<Button
										variant="link"
										size="compact"
										onclick={() => move(deal, previousStage(column.id))}
									>
										Back to {labelOf(previousStage(column.id))}
									</Button>
								{/if}
								{#if column.id === 'vault'}
									<Button variant="link" size="compact" onclick={() => remove(deal)}>Remove</Button>
								{:else}
									<Button variant="link" size="compact" onclick={() => move(deal, 'passed')}>
										Pass
									</Button>
								{/if}
							</span>
						</article>
					{/each}

					{#if !column.deals.length && column.id !== 'watch'}
						<p class="board__empty">Drag a deal here.</p>
					{/if}
				</Tray>
			</div>
		{/each}
	</div>

	{#if recent.length}
		<section class="board__group" aria-label="Recent results">
			<SectionHead title="Add a recent result" level={3} size="title" />
			<ul class="board__rows">
				{#each recent as r (r.at)}
					<li>
						<span><b>{r.name}</b> · {r.label}: {r.value}</span>
						<Button variant="tint" size="compact" onclick={() => track(r)}>Add to watchlist</Button>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	{#if passed.length}
		<section class="board__group" aria-label="Passed">
			<SectionHead title="Passed · {passed.length}" level={3} size="title" />
			<ul class="board__rows">
				{#each passed as deal (deal.id)}
					<li>
						<a href={deal.href}>{deal.title}</a>
						<span class="board__row">
							<Button variant="tint" size="compact" onclick={() => move(deal, 'watch')}>
								Bring back
							</Button>
							<Button variant="link" size="compact" onclick={() => remove(deal)}>Remove</Button>
						</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</section>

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
	.board {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.board__columns {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: 17rem;
		align-items: stretch;
		gap: var(--rt-space-3);
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}
	.board__columns::-webkit-scrollbar {
		display: none;
	}

	.board__column {
		scroll-snap-align: start;
		border-radius: 1.75rem;
		transition: box-shadow 160ms ease-out;
	}
	.board__column--over {
		box-shadow: 0 0 0 2px var(--rt-blue);
	}

	.board__add {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}

	.board__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}

	.deal {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: var(--rt-space-3);
		border-radius: 1rem;
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		cursor: grab;
		transition:
			transform 160ms cubic-bezier(0.34, 1.5, 0.5, 1),
			opacity 160ms ease-out;
	}
	@media (hover: hover) {
		.deal:hover {
			transform: translateY(-2px);
		}
	}
	.deal--dragging {
		opacity: 0.4;
		transform: rotate(-1.5deg);
	}
	.deal__title {
		font-weight: 600;
		color: var(--rt-ink);
		text-decoration: none;
		overflow-wrap: anywhere;
	}
	.deal__sub,
	.deal__progress {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.deal__value {
		font-weight: 600;
		color: var(--rt-up);
	}
	.deal__progress {
		align-self: flex-start;
		padding: 0;
		border: 0;
		background: none;
		text-decoration: underline;
		cursor: pointer;
	}
	.deal .board__row {
		padding-top: var(--rt-space-2);
	}

	.board__empty {
		margin: 0;
		padding: var(--rt-space-4) 0;
		text-align: center;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.board__group {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.board__rows {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.board__rows li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
	}

	@media (max-width: 40rem) {
		.board__columns {
			grid-auto-columns: 85%;
			scroll-snap-type: x mandatory;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.deal,
		.board__column {
			transition: none;
		}
		.deal:hover,
		.deal--dragging {
			transform: none;
		}
	}
</style>
