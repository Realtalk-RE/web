<script>
	import { untrack } from 'svelte';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import PageSheet from '#lib/PageSheet.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { listPortfolio } from '#lib/portfolio/api.js';
	import { isDemoId, listDemo, listGuest } from '#lib/portfolio/guest.js';
	import { VALUE_FIELD, editPath } from '#lib/portfolio/edit.js';
	import { propertyTypes } from '#lib/properties/types.js';
	import {
		RANGES,
		cellOf,
		chartOf,
		headlineOf,
		metricsOf,
		money,
		signed,
		sliceRange,
		snapshotFigures,
		figureGroups,
		homeImageOf,
		DOOR_GROUPS
	} from '#lib/portfolio/holdings.js';

	const CARD_PADDING = 'clamp(1.25rem, 5vw, 2rem)';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth.userId);
	const authKnown = $derived(ctx.isLoaded);

	let property = $state(null);
	let loading = $state(true);
	let loadError = $state('');
	let range = $state('1Y');
	let latestRequest = 0;

	async function load(id) {
		const request = ++latestRequest;
		loading = true;
		loadError = '';
		try {
			const body = isDemoId(id)
				? listDemo()
				: signedIn
					? await listPortfolio('property')
					: listGuest();
			if (request !== latestRequest) return;
			property = body.properties.find((p) => p.id === id) ?? null;
		} catch (err) {
			if (request !== latestRequest) return;
			property = null;
			loadError = err.message;
		}
		loading = false;
	}

	$effect(() => {
		if (!authKnown) return;
		const id = page.params.id;
		untrack(() => load(id));
	});

	const shown = $derived(authKnown && !loading && !loadError ? property : null);
	const metrics = $derived(shown ? metricsOf(shown) : null);
	const typeName = $derived(propertyTypes.find((t) => t.id === shown?.type)?.name ?? '');
	const intro = $derived(
		shown ? [shown.address, shown.city, typeName].filter(Boolean).join(' · ') : ''
	);
	const stats = $derived(
		metrics
			? [
					{ label: 'Value', value: cellOf('money', metrics.value).text },
					{ label: 'Rent / mo', value: money(metrics.rent) },
					{
						label: 'Cash flow / mo',
						value: signed(metrics.cashFlow),
						tone: metrics.cashFlow > 0 ? 'up' : undefined
					},
					{ label: 'Equity', value: cellOf('money', metrics.equity).text }
				]
			: []
	);
	const figures = $derived(
		metrics
			? [
					...snapshotFigures(metrics),
					{ label: 'Doors', value: String(shown.units ?? 1) },
					{ label: 'Mortgage', value: money(metrics.mortgage) },
					{ label: 'Other costs', value: money(metrics.costs) }
				]
			: []
	);
	const chart = $derived(
		shown
			? chartOf(
					sliceRange(
						shown.history ?? [],
						RANGES.find((r) => r.id === range),
						Date.now()
					)
				)
			: null
	);
	const gain = $derived(metrics && metrics.gain !== null ? headlineOf(metrics) : null);

	function edit(field) {
		goto(resolve(editPath(shown.id, { from: 'door', field })));
	}
</script>

<svelte:head><title>{shown?.name ?? 'Property'} · My doors · RealTalk</title></svelte:head>

<div class="door-page">
	<PageSheet title={shown?.name ?? 'Property'} {intro} ruled={false}>
		{#snippet action()}
			<div class="door-page__actions">
				<Button
					variant="outline"
					size="compact"
					aria-label="All my doors"
					onclick={() => goto(resolve('/portfolio'))}
				>
					All
				</Button>
				{#if shown && !isDemoId(shown.id)}
					<Button variant="primary" size="compact" onclick={() => edit()}>Edit</Button>
				{/if}
			</div>
		{/snippet}

		{#if !authKnown || loading}
			<div class="door" role="status" aria-label="Loading this property">
				<div class="door" aria-hidden="true">
					<Skeleton kind="line" width="14rem" />
					<div class="door__skeleton-stats">
						{#each [0, 1, 2, 3] as cell (cell)}
							<div class="door__skeleton-stat">
								<Skeleton kind="title" width="60%" />
								<Skeleton kind="line" width="70%" />
							</div>
						{/each}
					</div>
					<div class="door__card">
						<Skeleton kind="title" width="8rem" />
						<div class="door__skeleton-chart">
							<Skeleton kind="block" height="13.75rem" />
						</div>
						<Skeleton kind="block" height="2rem" />
					</div>
				</div>
			</div>
		{:else if loadError}
			<EmptyState fill icon="info" title="This property didn’t load" note={loadError}>
				{#snippet action()}
					<Button variant="outline" onclick={() => load(page.params.id)}>Try again</Button>
				{/snippet}
			</EmptyState>
		{:else if !shown}
			<EmptyState fill icon="briefcase" title="This property isn’t in your doors">
				{#snippet action()}
					<Button variant="outline" onclick={() => goto(resolve('/portfolio'))}>
						Back to my doors
					</Button>
				{/snippet}
			</EmptyState>
		{:else}
			<div class="door">
				{#if gain}
					<p class="door__gain" class:door__gain--up={gain.up}>{gain.text}</p>
				{/if}
				{#if metrics.value === null}
					<div class="door__missing">
						<p class="door__missing-text">No value</p>
						<Button variant="outline" size="compact" onclick={() => edit(VALUE_FIELD)}>
							Add value
						</Button>
					</div>
				{/if}
				<div class="door__stats">
					<StatStrip {stats} />
				</div>
				<div class="door__overview">
					<figure class="door__preview">
						<img src={homeImageOf(shown.type)} alt="" />
						<figcaption>
							<b>{shown.name}</b>
							<span>{[shown.city, typeName].filter(Boolean).join(' · ')}</span>
						</figcaption>
					</figure>
					{#if chart}
						<div class="door__card door__chart">
							<TrendChart
								bleed
								title={shown.name}
								value={money(chart.last)}
								change={chart.change}
								up={chart.up}
								points={chart.points}
								min={chart.min}
								max={chart.max}
								tips={chart.tips}
								yTicks={chart.yTicks}
								xTicks={chart.xTicks}
								label="Value of {shown.name}, {range}"
							/>
							<SegmentedControl
								fit
								label="Period"
								size="small"
								options={RANGES}
								active={range}
								onchange={(id) => (range = id)}
							/>
						</div>
					{/if}
				</div>
				<div class="door__cards">
					{#each figureGroups(figures, DOOR_GROUPS) as card (card.title)}
						<Card fill padding={CARD_PADDING} plainOnPhone>
							<div class="door__card">
								<h2 class="door__head">{card.title}</h2>
								<FigureList figures={card.figures} />
							</div>
						</Card>
					{/each}
				</div>
			</div>
		{/if}
	</PageSheet>
</div>

<style>
	.door__cards {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-4);
	}
	.door__overview {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-5);
	}
	@media (min-width: 1024px) {
		.door__overview {
			grid-template-columns: 16rem minmax(0, 1fr);
			gap: var(--rt-space-6);
		}
		.door__chart :global(.rt-trend-chart--bleed) {
			margin-inline: 0;
		}
		.door__chart {
			min-width: 0;
		}
	}
	.door__preview {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		margin: 0;
		min-width: 0;
	}
	.door__preview img {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.door__preview figcaption {
		display: flex;
		flex-direction: column;
		overflow-wrap: anywhere;
	}
	.door__preview b {
		font-weight: 600;
	}
	.door__preview span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	@media (max-width: 1023px) {
		.door__preview {
			flex-direction: row;
			align-items: center;
		}
		.door__preview img {
			width: 5rem;
			flex: none;
		}
	}
	@media (min-width: 768px) {
		.door__cards {
			grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		}
	}
	.door__skeleton-chart {
		margin-inline: calc(-1 * var(--rt-container-inset, 0rem));
	}
	.door__skeleton-chart :global(.rt-skeleton__shape) {
		border-radius: 0;
	}
	.door__skeleton-stats {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--rt-space-2) var(--rt-space-4);
		padding: var(--rt-space-4) 0;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.door__skeleton-stat {
		display: grid;
		justify-items: center;
		gap: var(--rt-space-2);
	}
	@media (max-width: 767px) {
		.door__skeleton-stats {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
	@media (max-width: 30rem) {
		.door__skeleton-stats {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.door-page :global(.page__head .rt-section-head) {
		flex-wrap: wrap;
	}
	.door-page :global(.rt-section-head__title),
	.door-page :global(.page__intro),
	.door-page :global(.rt-trend-chart__head b) {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.door__chart :global(.rt-trend-chart__head) {
		display: none;
	}
	.door-page__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.door {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.door__missing {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2) var(--rt-space-4);
	}
	.door__missing-text {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.door__stats {
		overflow-wrap: anywhere;
	}
	@media (min-width: 768px) {
		.door__stats {
			width: fit-content;
			max-width: 100%;
		}
		.door__stats :global(.rt-stat-strip) {
			grid-template-columns: repeat(var(--rt-stat-count), auto);
		}
	}
	@media (max-width: 30rem) {
		.door__stats :global(.rt-stat-strip) {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: var(--rt-space-4);
		}
		.door__stats :global(.rt-stat-strip .rt-stat-strip__stat:nth-child(odd)) {
			border-left: 0;
		}
		.door__stats :global(.rt-stat-strip .rt-stat-strip__stat) {
			padding-inline: 0.5rem;
		}
		.door__chart :global(.rt-segmented .rt-segmented__option) {
			flex: 1;
			padding-inline: 0.25rem;
		}
	}
	@media (max-width: 22.5rem) {
		.door__stats :global(.rt-stat-strip.rt-stat-strip--title dd) {
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
		}
	}
	.door__card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.door__head {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.door__gain {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		color: var(--rt-ink-2);
	}
	.door__gain--up {
		color: var(--rt-up);
	}
	@media (max-width: 767px) {
		.door {
			gap: var(--rt-space-4);
		}
		.door__stats :global(.rt-stat-strip),
		.door__skeleton-stats {
			border: 0;
			padding-block: 0;
		}
	}
</style>
