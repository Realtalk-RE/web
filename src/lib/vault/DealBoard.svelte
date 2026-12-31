<script>
	import { onMount } from 'svelte';
	import { flip } from 'svelte/animate';
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion } from 'svelte/motion';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import DealCard from '#lib/components/DealCard/DealCard.svelte';
	import BoardColumn from '#lib/components/BoardColumn/BoardColumn.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import LessonArt from '#lib/learn/lesson/iso/LessonArt.svelte';
	import StageDial from '#lib/components/StageMenu/StageDial.svelte';
	import StageMenu from '#lib/components/StageMenu/StageMenu.svelte';
	import { STAGE_MARKS } from '#lib/components/StageMenu/stages.js';

	const STAGE_RAMP = {
		watch: 'color-mix(in oklch, var(--rt-blue) 65%, var(--rt-paper))',
		analyze: 'color-mix(in oklch, var(--rt-blue) 78%, var(--rt-paper))',
		offer: 'var(--rt-blue)',
		escrow: 'color-mix(in oklch, var(--rt-blue) 78%, var(--rt-ink))',
		vault: 'color-mix(in oklch, var(--rt-blue) 58%, var(--rt-ink))'
	};
	let explain = $state(null);
	const STEP_ART = {
		numbers: 'calculator',
		repairs: 'wrench',
		'second-opinion': 'chat',
		'forum-test': 'mail'
	};
	const stageInk = (id) => STAGE_RAMP[markOf(id)] ?? STAGE_RAMP.watch;
	import { lookupProperty } from '#lib/listings/data.js';
	import { SAMPLE_DEAL, canSave, setSavedImage } from '#lib/calculators/savedProperties.js';
	import AddPropertySheet from './AddPropertySheet.svelte';
	import AnalyzeSearch from './AnalyzeSearch.svelte';
	import { moveToAnalyze } from './addHome.js';
	import { payoffLine, streetOf, subOf } from './dealView.js';
	import { closeDeal } from './closeDeal.js';
	import { dragCard } from './dragCard.js';
	import { STEP_ABOUT, stepProgress, stepsFor } from './steps.js';
	import {
		BOARD,
		clearPassedDeals,
		listDeals,
		onDealChange,
		removeDeal,
		setStage,
		tidySavedAddresses,
		trackResult,
		untrackedResults,
		markOf,
		MENU_STAGES,
		stageOfMark
	} from './deals.js';

	let { steps = false } = $props();

	const SIGN_IN_HREF = '/auth?next=%2Fdeals';
	const { details: sampleDetails, rentSource, ...sampleNumbers } = SAMPLE_DEAL;
	const SAMPLE_HREF = `/analyze/cash-flow?${new URLSearchParams({
		...sampleNumbers,
		sqft: sampleDetails.squareFeet,
		beds: sampleDetails.bedrooms,
		homeBaths: sampleDetails.bathrooms,
		picked: '1'
	})}`;
	const ctx = useClerkContext();
	let adding = $state(false);
	let deals = $state([]);
	let recent = $state([]);
	let dragging = $state('');
	let over = $state('');
	let slotHeight = $state(0);
	let mounted = $state(false);

	const member = $derived(mounted && canSave(ctx.auth.userId));
	const columns = $derived(
		BOARD.map((stage) => {
			const own = deals.filter((d) => d.stage === stage.id);
			return { ...stage, deals: own, rows: rowsFor(stage.id, own) };
		})
	);
	const funnel = $derived(columns.filter((column) => column.id !== 'watch'));
	const stageHref = (id) => `/deals/stage/${id}`;
	const dealHref = (deal) => `/deals/${encodeURIComponent(deal.id)}`;
	const progressOf = (deal, column) => {
		const progress = stepProgress(deal, column.id);
		return progress && { ...progress, tone: stageInk(column.id) };
	};
	const plural = (n) => `${n} ${n === 1 ? 'deal' : 'deals'}`;
	const GUIDE_DEAL = { numbers: {}, checks: {}, kind: 'property', title: '', href: '' };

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
		return onDealChange(refresh);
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
		await closeDeal(deal, ctx.auth.userId);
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
</script>

{#snippet boardCards(column)}
	{#each column.rows as deal (deal.id)}
		<div animate:flip={{ duration: prefersReducedMotion.current ? 0 : 200, easing: cubicOut }}>
			{#if deal.slot}
				<div class="board__slot" style:height="{slotHeight}px" data-slot></div>
			{:else}
				<div class="board__card" use:dragCard={dragOptions(deal)}>
					<DealCard
						title={streetOf(deal)}
						href={dealHref(deal)}
						sub={subOf(deal)}
						value={payoffLine(deal).text}
						valueUp={payoffLine(deal).up}
						showImage
						image={deal.image}
						imageAlt="Photo of {deal.title}"
						progress={progressOf(deal, column)}
						onopen={() => goto(dealHref(deal))}
					>
						{#snippet status()}
							<StageMenu
								stages={MENU_STAGES}
								value={markOf(column.id)}
								onchange={(mark) => move(deal, stageOfMark(mark))}
								removeLabel="Pass"
								onremove={() => remove(deal)}
							/>
						{/snippet}
					</DealCard>
					{#if column.id === 'prep'}
						<div class="board__close">
							<Button variant="tint" size="compact" onclick={() => close(deal)}
								>Add it to your vault</Button
							>
						</div>
					{/if}
				</div>
			{/if}
		</div>
	{/each}
{/snippet}

{#snippet stepGuides()}
	<div class="board__guides board__guides--row">
		{#each funnel as column (column.id)}
			{@const guide = stepsFor(GUIDE_DEAL, column.id)}
			<div class="board__guide" style:--stage-ink={stageInk(column.id)}>
				<span class="board__guide-head">
					<span class="stage-icon"
						><Icon name={STAGE_MARKS[markOf(column.id)]?.icon} size={18} /></span
					>
					<span class="board__guide-label">{column.num}. {column.label}</span>
					<span class="board__guide-count">{guide.length} steps</span>
				</span>
				<ol class="board__guide-steps">
					{#each guide as step, i (step.id)}
						<li>
							<ListRow
								title={step.title}
								compact
								divider={false}
								onclick={() => (explain = { step, column, num: i + 1 })}
							>
								{#snippet leading()}<span class="board__step-num">{i + 1}</span>{/snippet}
								{#snippet trailing()}
									{#if STEP_ART[step.id]}<LessonArt icon={STEP_ART[step.id]} size={24} still />{/if}
									<Icon name="help" size={16} />
								{/snippet}
							</ListRow>
						</li>
					{/each}
				</ol>
				<a class="board__guide-open" href={stageHref(column.id)}
					>Open {column.label}{column.deals.length ? ` · ${plural(column.deals.length)}` : ''}
					<Icon name="arrow-right" size={16} /></a
				>
			</div>
		{/each}
	</div>
{/snippet}

{#if steps}
	<section class="board board__how" aria-label="Your pipeline">
		<div class="board__start">
			<Button variant="tint" href="/deals"
				><Icon name="arrow-left" size={18} /> Back to your deals</Button
			>
		</div>
		{@render stepGuides()}
		<div class="board__start board__start--end">
			<span class="board__start-text">
				<b>Ready to start?</b>
				<span>Add your first property to your Watchlist.</span>
			</span>
			<Button variant="primary" href="/watchlist"
				>Start my pipeline <Icon name="arrow-right" size={20} /></Button
			>
		</div>
	</section>
{:else}
	<section class="board" aria-label="Deal board">
		<div class="board__columns" data-scroller>
			{#each funnel as column (column.id)}
				<BoardColumn
					id={column.id}
					title={column.label}
					count={column.deals.length}
					over={over === column.id}
					label="{column.label}, {plural(column.deals.length)}"
					empty={column.rows.length || column.id === 'analyze' ? '' : 'Drag a deal here.'}
				>
					{#snippet mark()}<StageDial stage={markOf(column.id)} />{/snippet}
					{#snippet action()}
						{#if column.id === 'analyze'}
							<Button
								variant="tint"
								size="small"
								shape="circle"
								href={member || !mounted ? undefined : SIGN_IN_HREF}
								onclick={member ? () => (adding = true) : undefined}
								aria-label="Add a property"><Icon name="plus" size={16} /></Button
							>
						{/if}
						<Button
							variant="tertiary"
							size="small"
							style="font-size: var(--rt-meta-size)"
							href={stageHref(column.id)}
							aria-label="{column.label} steps">Steps</Button
						>
					{/snippet}
					{#if column.id === 'analyze'}
						<AnalyzeSearch {member} signInHref={SIGN_IN_HREF} onadded={refresh} />
					{/if}
					{@render boardCards(column)}
					{#if column.id === 'analyze' && mounted && !column.rows.length}
						<DealCard
							title={SAMPLE_DEAL.address}
							href={SAMPLE_HREF}
							sub="Sample · 3 bd · 1 ba · 1,200 sq ft"
							value="Price: $180,000"
							showImage
							onopen={() => goto(SAMPLE_HREF)}
						/>
					{/if}
				</BoardColumn>
			{/each}
		</div>
		<div class="board__more">
			<Button variant="tint" href="/deals/steps"
				>Tell me more <Icon name="arrow-right" size={16} /></Button
			>
		</div>

		{#if recent.length}
			<section class="board__group" aria-labelledby="saved-results">
				<header class="board__detail-head">
					<Icon name="calculator" size={20} />
					<h2 id="saved-results">Saved properties</h2>
					<span class="board__detail-count">{recent.length}</span>
				</header>
				<p class="board__group-note">
					Numbers you ran in the calculators that aren’t on the board yet. Add one to your Watchlist
					to start tracking it as a deal.
				</p>
				<ul class="board__results">
					{#each recent as r (r.at)}
						<li class="board__result">
							<span class="board__result-name">{r.name}</span>
							<span class="board__result-value">{r.label}: <b>{r.value}</b></span>
							<Button variant="tint" size="compact" onclick={() => track(r)}
								>Add to Watchlist</Button
							>
						</li>
					{/each}
				</ul>
			</section>
		{/if}
	</section>
{/if}

<AddPropertySheet
	bind:open={adding}
	onadded={(address) => {
		moveToAnalyze(address);
		refresh();
	}}
/>

<Sheet open={!!explain} onclose={() => (explain = null)} placement="center" label="About this step">
	{#if explain}
		<div class="board__explain" style:--stage-ink={stageInk(explain.column.id)}>
			<SheetHeader
				title={explain.step.headline ?? `${explain.num}. ${explain.step.title}`}
				onclose={() => (explain = null)}
			/>
			<span class="board__explain-stage">Stage {explain.column.num} · {explain.column.label}</span>
			{#if STEP_ABOUT[explain.step.id]}<p class="board__explain-about">
					{STEP_ABOUT[explain.step.id]}
				</p>{/if}
			<p><b>Tip:</b> {explain.step.note}</p>
			{#if explain.step.actions?.some((a) => !a.href.startsWith('mailto:'))}
				<span class="board__links">
					{#each explain.step.actions.filter((a) => !a.href.startsWith('mailto:')) as action (action.label)}
						<Button
							variant="tint"
							size="compact"
							href={action.href}
							target={action.target}
							rel={action.target && 'noopener'}>{action.label}</Button
						>
					{/each}
				</span>
			{/if}
			<Button variant="primary" href={stageHref(explain.column.id)}
				>Open {explain.column.label} <Icon name="arrow-right" size={16} /></Button
			>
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
		grid-template-columns: repeat(4, minmax(12.5rem, 1fr));
		align-items: stretch;
		gap: var(--rt-space-3);
		min-width: 0;
		min-height: 28rem;
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}
	.board__columns::-webkit-scrollbar {
		display: none;
	}
	.board__close {
		padding-top: var(--rt-space-2);
	}
	.board__start {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-4);
	}
	.board__start--end {
		justify-content: space-between;
		padding: var(--rt-space-5);
		border: 2px solid var(--rt-blue);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in oklch, var(--rt-blue) 8%, var(--rt-paper));
	}
	.board__start-text {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		color: var(--rt-ink-2);
	}
	.board__start-text b {
		color: var(--rt-ink);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.board__more {
		display: flex;
	}
	.board__how {
		gap: var(--rt-space-4);
	}
	.board__guides--row {
		grid-template-columns: repeat(4, minmax(0, 1fr));
		align-items: stretch;
	}
	.board__guides {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: var(--rt-space-3);
	}
	.board__guide {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
		transition: box-shadow var(--rt-motion) var(--rt-motion-ease);
	}
	.board__guide:hover {
		box-shadow: inset 0 0 0 2px var(--stage-ink);
	}
	.board__guide-head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--stage-ink);
	}
	.board__guide-label {
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.board__guide-count {
		margin-left: auto;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.board__guide-steps {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	.board__guide-steps li {
		display: flex;
		align-items: center;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--stage-ink) 12%, transparent);
	}
	.board__guide-steps li :global(.rt-list-row) {
		min-height: 2.75rem;
		padding: var(--rt-space-1) var(--rt-space-2);
		border-radius: inherit;
		font-size: inherit;
		line-height: inherit;
		color: var(--rt-ink);
	}
	@media (min-width: 1024px) {
		.board__guide-steps li :global(.rt-list-row) {
			min-height: 2rem;
		}
	}
	.board__guide-steps li:hover {
		background: color-mix(in srgb, var(--stage-ink) 22%, transparent);
	}
	.board__explain {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
	.board__explain > :global(:first-child) {
		align-self: stretch;
	}
	.board__explain-stage {
		color: var(--stage-ink);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	.board__explain .board__explain-about {
		color: var(--rt-ink);
	}
	.board__explain p {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.board__guide-open {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		margin-top: auto;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--stage-ink);
	}
	.board__detail-head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--stage-ink);
	}
	.board__detail-head h1,
	.board__detail-head h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.board__detail-count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.board__card {
		user-select: none;
		-webkit-user-select: none;
		-webkit-touch-callout: none;
	}
	.board__step-num {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: var(--rt-space-5);
		height: var(--rt-space-5);
		border-radius: var(--rt-radius-pill);
		background: var(--stage-ink);
		color: var(--rt-paper);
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

	.board__group {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		margin-top: var(--rt-space-6);
		padding-top: var(--rt-space-6);
		border-top: 1px solid var(--rt-line);
	}
	.board__group .board__detail-head {
		color: var(--rt-ink);
	}
	.board__group-note {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.board__results {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: var(--rt-space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.board__result {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
	}
	.board__result-name {
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.board__result-value {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.board__result-value b {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}

	@media (max-width: 64rem) {
		.board__columns {
			grid-template-columns: repeat(4, minmax(15rem, 1fr));
		}
		.board__guides--row {
			grid-template-columns: none;
			grid-auto-flow: column;
			grid-auto-columns: minmax(15rem, 80%);
			overflow-x: auto;
			scroll-snap-type: x proximity;
			scrollbar-width: none;
		}
		.board__guides--row > :global(*) {
			scroll-snap-align: start;
		}
	}
	@media (max-width: 48rem) {
		.board__stages {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: var(--rt-space-2);
		}
	}
	@media (max-width: 40rem) {
		.board__columns {
			grid-template-columns: repeat(4, 85%);
			scroll-snap-type: x mandatory;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		:global(.board__ghost) {
			rotate: none;
			scale: none;
		}
	}
	.stage-icon {
		display: inline-flex;
		flex: none;
		color: var(--stage-ink, var(--rt-blue));
	}
</style>
