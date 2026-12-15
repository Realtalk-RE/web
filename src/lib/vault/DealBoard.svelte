<script>
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import DealCard from '#lib/components/DealCard/DealCard.svelte';
	import AddPropertyForm from '#lib/components/AddPropertyForm/AddPropertyForm.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import StageMark from '#lib/components/StageMenu/StageMark.svelte';
	import StageMenu from '#lib/components/StageMenu/StageMenu.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import {
		canSave,
		saveProperty,
		setSavedImage,
		SIGN_UP_HREF,
		tidyAddress
	} from '#lib/calculators/savedProperties.js';
	import { addProperty as addToAccount, emptyDraft } from '#lib/portfolio/api.js';
	import { addGuest, setPortfolioMode } from '#lib/portfolio/guest.js';
	import { hasErrors, validateDraft } from '#lib/portfolio/validate.js';
	import Checklist from './Checklist.svelte';
	import { dragCard } from './dragCard.js';
	import {
		BOARD,
		CHECKLISTS,
		clearPassedDeals,
		doorDraftFrom,
		holdVaultDraft,
		listDeals,
		removeDeal,
		setStage,
		tidySavedAddresses,
		trackResult,
		untrackedResults
	} from './deals.js';

	const ctx = useClerkContext();
	let deals = $state([]);
	let recent = $state([]);
	let open = $state(null);
	let dragging = $state('');
	let over = $state('');
	let slotHeight = $state(0);
	let columnsTop = $state(0);
	let adding = $state(false);
	let mounted = $state(false);

	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	const columns = $derived(
		BOARD.map((stage) => {
			const own = deals.filter((d) => d.stage === stage.id);
			return { ...stage, deals: own, rows: rowsFor(stage.id, own) };
		})
	);
	const openDeal = $derived(open ? deals.find((d) => d.id === open.id) : null);
	const plural = (n) => `${n} ${n === 1 ? 'deal' : 'deals'}`;
	const doneCount = (deal, step) => CHECKLISTS[step].filter((item) => deal.checks?.[item]).length;

	function measureTop(node) {
		const measure = () => (columnsTop = node.getBoundingClientRect().top + window.scrollY);
		const observer = new ResizeObserver(measure);
		observer.observe(document.body);
		measure();
		return { destroy: () => observer.disconnect() };
	}

	function rowsFor(stageId, own) {
		const held = deals.find((d) => d.id === dragging);
		if (!held) return own;
		const rows = own.filter((d) => d.id !== held.id);
		if (stageId !== (over || held.stage)) return rows;
		const before = deals.slice(0, deals.indexOf(held)).filter((d) => d.stage === stageId);
		return rows.toSpliced(before.length, 0, { id: 'slot', slot: true });
	}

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

	async function addDoor(deal) {
		const draft = { ...emptyDraft(), ...doorDraftFrom(deal) };
		if (hasErrors(validateDraft(draft))) {
			holdVaultDraft(draft);
			return;
		}
		try {
			if (ctx.auth.userId) await addToAccount(draft);
			else addGuest(draft);
			setPortfolioMode('mine');
		} catch {
			holdVaultDraft(draft);
		}
	}

	async function move(deal, stage) {
		if (!deal || deal.stage === stage) return;
		setStage(deal.id, stage);
		if (stage === 'vault') {
			await addDoor(deal);
			goto('/portfolio');
		}
		refresh();
		if (stage === 'offer' || stage === 'escrow') open = { id: deal.id, step: stage };
	}

	function dragOptions(deal) {
		return {
			onstart: (height) => {
				slotHeight = height;
				dragging = deal.id;
			},
			onover: (stage) => (over = stage),
			onend: (stage) => {
				const held = deals.find((d) => d.id === deal.id);
				dragging = '';
				over = '';
				if (stage) move(held, stage);
			}
		};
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
	<div class="board__columns" style:--board-top="{columnsTop}px" use:measureTop data-scroller>
		{#each columns as column (column.id)}
			<div
				class="board__column"
				class:board__column--over={over === column.id}
				role="group"
				aria-label="{column.label}, {plural(column.deals.length)}"
				data-stage={column.id}
			>
				<header class="board__head">
					<StageMark stage={column.id} />
					<h3>{column.label}</h3>
					<span class="board__count">{column.deals.length}</span>
					{#if column.id === 'watch'}
						<span class="board__add">{@render addAction()}</span>
					{/if}
				</header>

				{#each column.rows as deal (deal.id)}
					<div
						animate:flip={{ duration: prefersReducedMotion.current ? 0 : 200, easing: cubicOut }}
					>
						{#if deal.slot}
							<div class="board__slot" style:height="{slotHeight}px" data-slot></div>
						{:else}
							<div class="board__card" use:dragCard={dragOptions(deal)}>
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
								>
									{#snippet status()}
										<StageMenu
											stages={BOARD}
											value={column.id}
											onchange={(stage) => move(deal, stage)}
											removeLabel={column.id === 'vault' ? 'Remove' : 'Pass'}
											onremove={() => remove(deal)}
										/>
									{/snippet}
									{#snippet action()}
										<Button
											variant="ghost-quiet"
											shape="circle"
											size="glyph"
											aria-label="Run numbers"
											title="Run numbers"
											href={deal.href}
										>
											<Icon name="calculator" size={16} />
										</Button>
									{/snippet}
								</DealCard>
							</div>
						{/if}
					</div>
				{/each}

				{#if !column.rows.length}
					<p class="board__empty">
						{column.id === 'watch' ? 'Tap + to add a property.' : 'Drag a deal here.'}
					</p>
				{/if}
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
		grid-auto-columns: 19rem;
		align-items: stretch;
		min-height: max(20rem, calc(100dvh - var(--board-top) - var(--rt-space-4)));
		gap: var(--rt-space-3);
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}
	.board__columns::-webkit-scrollbar {
		display: none;
	}

	.board__column {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2);
		scroll-snap-align: start;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-wash) 40%, var(--rt-screen));
		transition: background-color 160ms ease-out;
	}
	.board__column--over {
		background: color-mix(in srgb, var(--rt-wash) 80%, var(--rt-screen));
	}

	.board__card {
		user-select: none;
		-webkit-user-select: none;
	}
	.board__slot {
		box-sizing: border-box;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		opacity: 0.6;
	}
	:global(.board__ghost) {
		position: fixed;
		top: 0;
		left: 0;
		z-index: 1000;
		box-sizing: border-box;
		margin: 0;
		pointer-events: none;
		box-shadow: var(--rt-shadow-lift);
		rotate: 1.5deg;
		scale: 1.02;
		will-change: translate;
	}
	:global(html.board-dragging),
	:global(html.board-dragging *) {
		cursor: grabbing !important;
		user-select: none;
		-webkit-user-select: none;
	}

	.board__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-height: 2rem;
		padding-inline-start: var(--rt-space-1);
	}
	.board__head h3 {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.board__count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink-2);
	}
	.board__add {
		display: flex;
		margin-inline-start: auto;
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
		:global(.board__ghost) {
			rotate: none;
			scale: none;
		}
	}
</style>
