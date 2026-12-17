<script>
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import DealCard from '#lib/components/DealCard/DealCard.svelte';
	import DealCalc from '#lib/calculators/DealCalc.svelte';
	import AddPropertyForm from '#lib/components/AddPropertyForm/AddPropertyForm.svelte';
	import BoardColumn from '#lib/components/BoardColumn/BoardColumn.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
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
	import { closeDeal } from './closeDeal.js';
	import { dragCard } from './dragCard.js';
	import { nextStep, stepsFor } from './steps.js';
	import {
		BOARD,
		CHECKLISTS,
		clearPassedDeals,
		listDeals,
		NEXT_STAGE,
		removeDeal,
		setStage,
		tidySavedAddresses,
		trackResult,
		untrackedResults
	} from './deals.js';

	const ctx = useClerkContext();
	let deals = $state([]);
	let recent = $state([]);
	let dragging = $state('');
	let over = $state('');
	let slotHeight = $state(0);
	let columnsTop = $state(0);
	let adding = $state(false);
	let running = $state(null);
	let mounted = $state(false);

	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	const columns = $derived(
		BOARD.map((stage) => {
			const own = deals.filter((d) => d.stage === stage.id);
			return { ...stage, deals: own, rows: rowsFor(stage.id, own) };
		})
	);
	const dealHref = (deal) => `/deals/${encodeURIComponent(deal.id)}`;
	const plural = (n) => `${n} ${n === 1 ? 'deal' : 'deals'}`;
	const added = (deal, step) => deal.subs.filter((sub) => sub.stage === step);
	const doneCount = (deal, step) =>
		CHECKLISTS[step].filter((item) => deal.checks?.[item]).length +
		added(deal, step).filter((sub) => sub.done).length;
	const totalCount = (deal, step) => CHECKLISTS[step].length + added(deal, step).length;
	const GUIDE_DEAL = { numbers: {}, checks: {}, kind: 'property', title: '', href: '' };
	const nextLabel = (stage) => BOARD.find((s) => s.id === NEXT_STAGE[stage])?.label ?? '';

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

	async function move(deal, stage) {
		if (!deal || deal.stage === stage) return;
		setStage(deal.id, stage);
		refresh();
	}

	async function close(deal) {
		await closeDeal(deal, !!ctx.auth.userId);
		goto('/portfolio');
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
			<BoardColumn
				id={column.id}
				title={column.label}
				count={column.deals.length}
				over={over === column.id}
				label="{column.label}, {plural(column.deals.length)}"
				empty={column.rows.length
					? ''
					: column.id === 'watch'
						? 'Tap + to add a property.'
						: 'Drag a deal here.'}
			>
				{#snippet mark()}<StageMark stage={column.id} />{/snippet}
				{#snippet action()}
					{#if column.id === 'watch'}{@render addAction()}{/if}
				{/snippet}

				{@const guide = stepsFor(GUIDE_DEAL, column.id)}
				<details class="board__guide">
					<summary>
						{guide.length ? `${guide.length} steps in ${column.label}` : 'How the watchlist works'}
						<span class="board__chevron" aria-hidden="true"
							><Icon name="chevron-down" size={16} /></span
						>
					</summary>
					<p class="board__guide-note">{column.note}</p>
					{#if guide.length}
						<ol class="board__steps">
							{#each guide as step, i (step.id)}
								<li>
									<b>{i + 1}. {step.title}</b>
									<span>{step.note}</span>
									{#if step.actions.length}
										<span class="board__links">
											{#each step.actions.filter((a) => !a.href.startsWith('mailto:')) as action (action.label)}
												<a href={action.href}>{action.label}</a>
											{/each}
										</span>
									{/if}
								</li>
							{/each}
						</ol>
						<p class="board__guide-note">Open a deal to tick off its steps and email for help.</p>
					{:else}
						<p class="board__guide-note">
							When a property looks worth a closer look, move it to Analyze.
						</p>
					{/if}
				</details>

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
									href={dealHref(deal)}
									sub={deal.sub}
									value={deal.value}
									showImage={deal.kind === 'property'}
									image={deal.image}
									imageAlt="Photo of {deal.title}"
									progress={CHECKLISTS[column.id]
										? { done: doneCount(deal, column.id), total: totalCount(deal, column.id) }
										: null}
									onprogress={() => goto(dealHref(deal))}
								>
									{#snippet status()}
										<StageMenu
											stages={BOARD}
											value={column.id}
											onchange={(stage) => move(deal, stage)}
											removeLabel="Pass"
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
											onclick={() => (running = deal)}
										>
											<Icon name="calculator" size={16} />
										</Button>
									{/snippet}
								</DealCard>
								<div class="board__next">
									{#if column.id === 'watch'}
										<Button variant="ghost" size="compact" onclick={() => move(deal, 'analyze')}
											>Start analyzing</Button
										>
									{:else}
										{@const next = nextStep(deal, column.id)}
										{#if next && !next.close}
											<span>Next: {next.title}</span>
										{:else if column.id === 'escrow'}
											<Button variant="tint" size="compact" onclick={() => close(deal)}
												>Closed: add to My doors</Button
											>
										{:else}
											<Button
												variant="tint"
												size="compact"
												onclick={() => move(deal, NEXT_STAGE[column.id])}
												>Move to {nextLabel(column.id)}</Button
											>
										{/if}
										{#if column.id === 'escrow' && next && !next.close}
											<Button variant="ghost" size="compact" onclick={() => close(deal)}
												>Closed</Button
											>
										{/if}
									{/if}
								</div>
							</div>
						{/if}
					</div>
				{/each}
			</BoardColumn>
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
		<SheetHeader title="Add a property" onclose={() => (adding = false)} />
		<AddPropertyForm
			plain
			cancelLabel="Cancel"
			onlookup={lookupProperty}
			onsave={addProperty}
			oncancel={() => (adding = false)}
		/>
	</div>
</Sheet>

<Sheet open={!!running} onclose={() => (running = null)} placement="center" label="Run numbers">
	{#if running}
		<div class="board__dialog">
			<SheetHeader title={running.title} onclose={() => (running = null)} />
			<DealCalc
				property={{
					price: Number(running.numbers.price) || 0,
					rent: Number(running.numbers.rent) || 0,
					address: running.kind === 'property' ? running.title : ''
				}}
			/>
		</div>
	{/if}
</Sheet>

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
		min-height: 20rem;
		gap: var(--rt-space-3);
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}
	.board__columns::-webkit-scrollbar {
		display: none;
	}

	.board__card {
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
	}
	.board__next {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.board__guide {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.board__guide summary {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		list-style: none;
		cursor: pointer;
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.board__guide summary::-webkit-details-marker {
		display: none;
	}
	.board__chevron {
		display: flex;
		color: var(--rt-ink-2);
		transition: transform var(--rt-motion-press) ease-out;
	}
	.board__guide[open] .board__chevron {
		transform: rotate(180deg);
	}
	.board__guide-note {
		margin: var(--rt-space-2) 0 0;
	}
	.board__steps {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		margin: var(--rt-space-3) 0 0;
		padding: 0;
		list-style: none;
	}
	.board__steps li {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.board__steps b {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	.board__links {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-1) var(--rt-space-3);
	}
	.board__links a {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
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
	:global(html.board-dragging) {
		overflow: hidden;
		overscroll-behavior: none;
	}
	:global(html.board-dragging),
	:global(html.board-dragging *) {
		cursor: grabbing !important;
		user-select: none;
		-webkit-user-select: none;
	}

	.board__dialog {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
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

	@media (min-width: 1024px) {
		.board__columns {
			grid-auto-flow: row;
			grid-template-columns: repeat(4, minmax(0, 1fr));
			overflow-x: visible;
		}
	}

	@media (max-width: 767px) {
		.board__columns {
			grid-auto-columns: 85%;
			scroll-snap-type: x mandatory;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.board__ghost) {
			rotate: none;
			scale: none;
		}
	}
</style>
