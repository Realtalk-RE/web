<script>
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import DealCard from '#lib/components/DealCard/DealCard.svelte';
	import AddPropertyForm from '#lib/components/AddPropertyForm/AddPropertyForm.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import Tray from '#lib/components/Tray/Tray.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import {
		canSave,
		saveProperty,
		setSavedImage,
		SIGN_UP_HREF,
		tidyAddress
	} from '#lib/calculators/savedProperties.js';
	import Checklist from './Checklist.svelte';
	import {
		BOARD,
		CHECKLISTS,
		clearPassedDeals,
		doorDraftFrom,
		holdVaultDraft,
		listDeals,
		previousStage,
		removeDeal,
		setStage,
		tidySavedAddresses,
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
	let mounted = $state(false);

	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	const columns = $derived(
		BOARD.map((stage) => ({ ...stage, deals: deals.filter((d) => d.stage === stage.id) }))
	);
	const openDeal = $derived(open ? deals.find((d) => d.id === open.id) : null);
	const plural = (n) => `${n} ${n === 1 ? 'deal' : 'deals'}`;
	const labelOf = (id) => BOARD.find((s) => s.id === id)?.label ?? '';
	const doneCount = (deal, step) => CHECKLISTS[step].filter((item) => deal.checks?.[item]).length;

	function refresh() {
		deals = listDeals();
		recent = untrackedResults();
	}

	onMount(() => {
		clearPassedDeals();
		tidySavedAddresses();
		refresh();
		mounted = true;
	});

	$effect(() => {
		if (!member) return;
		let active = true;
		findMissingPhotos(() => active);
		return () => (active = false);
	});

	async function findMissingPhotos(isActive) {
		for (const deal of listDeals().filter((d) => d.needsPhoto)) {
			if (!isActive()) return;
			setSavedImage(deal.title, '');
			const found = await lookupProperty(deal.title).catch(() => null);
			if (!found?.imageUrl) continue;
			setSavedImage(deal.title, found.imageUrl);
			if (isActive()) refresh();
		}
	}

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

	function fullAddress(found) {
		const region = [found.state, found.zipCode].filter(Boolean).join(' ');
		return tidyAddress(
			[found.address || found.title, found.city, region].filter(Boolean).join(', ')
		);
	}

	function addProperty(found) {
		saveProperty({
			address: fullAddress(found),
			price: found.price ? String(found.price) : '',
			rent: found.rentEstimate ? String(found.rentEstimate) : '',
			image: found.imageUrl ?? '',
			details: {
				bedrooms: found.bedrooms,
				bathrooms: found.bathrooms,
				squareFeet: found.squareFeet,
				propertyType: found.propertyType
			}
		});
		adding = false;
		refresh();
	}
</script>

{#snippet addAction()}
	<Button
		variant="ghost-quiet"
		shape="circle"
		size="glyph"
		aria-label={member ? 'Add a property' : 'Sign up free to save a property'}
		href={member ? undefined : SIGN_UP_HREF}
		onclick={member ? () => (adding = true) : undefined}
	>
		<Icon name="plus" size={16} />
	</Button>
{/snippet}

<section class="board" aria-label="Deal board">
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
				<Tray
					title="{column.label} · {column.deals.length}"
					size="label"
					action={column.id === 'watch' ? addAction : undefined}
				>
					{#each column.deals as deal (deal.id)}
						<DealCard
							title={deal.title}
							href={deal.href}
							sub={deal.sub}
							value={deal.value}
							showImage={deal.kind === 'property'}
							image={deal.image}
							imageAlt="Photo of {deal.title}"
							progress={CHECKLISTS[column.id]
								? { done: doneCount(deal, column.id), total: CHECKLISTS[column.id].length }
								: null}
							onprogress={() => (open = { id: deal.id, step: column.id })}
							dragging={dragging === deal.id}
							draggable="true"
							ondragstart={(event) => startDrag(event, deal)}
							ondragend={() => {
								dragging = '';
								over = '';
							}}
						>
							{#snippet actions()}
								<Button variant="tint" size="compact" href={deal.href}>
									<Icon name="calculator" size={16} />
									Run numbers
								</Button>
								{#if NEXT[column.id]}
									<Button
										variant="primary"
										size="compact"
										onclick={() => move(deal, NEXT[column.id].to)}
									>
										{NEXT[column.id].label}
									</Button>
								{/if}
								<Button variant="outline" size="compact" onclick={() => remove(deal)}>
									{column.id === 'vault' ? 'Remove' : 'Pass'}
								</Button>
								{#if previousStage(column.id) && column.id !== 'vault' && column.id !== 'watch'}
									<Button
										variant="link"
										size="compact"
										onclick={() => move(deal, previousStage(column.id))}
									>
										Back to {labelOf(previousStage(column.id))}
									</Button>
								{/if}
							{/snippet}
						</DealCard>
					{/each}

					{#if !column.deals.length}
						<p class="board__empty">
							{column.id === 'watch' ? 'Tap + to add a property.' : 'Drag a deal here.'}
						</p>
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
</section>

<Sheet bind:open={adding} placement="center" label="Add a property">
	<div class="board__dialog">
		<header class="board__dialog-head">
			<h2>Add a property</h2>
			<Button
				variant="ghost"
				shape="circle"
				size="compact"
				aria-label="Close"
				onclick={() => (adding = false)}
			>
				<Icon name="x" size={20} />
			</Button>
		</header>
		<AddPropertyForm
			plain
			cancelLabel="Cancel"
			onlookup={lookupProperty}
			onsave={addProperty}
			oncancel={() => (adding = false)}
		/>
	</div>
</Sheet>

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

	.board__dialog {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
	.board__dialog-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.board__dialog-head h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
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
		.board__column {
			transition: none;
		}
	}
</style>
