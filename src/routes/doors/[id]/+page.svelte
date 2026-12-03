<script>
	import { page } from '$app/state';
	import { signInHref } from '#lib/auth';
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
	import { propertyTypes } from '#lib/properties/types.js';
	import {
		RANGES,
		chartOf,
		metricsOf,
		money,
		signed,
		signedPercent,
		sliceRange,
		snapshotFigures
	} from '#lib/portfolio/holdings.js';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth.userId);
	const authKnown = $derived(ctx.isLoaded);

	let property = $state(null);
	let loading = $state(true);
	let loadError = $state('');
	let range = $state('1Y');

	$effect(() => {
		if (!authKnown || !signedIn) return;
		const id = page.params.id;
		loading = true;
		loadError = '';
		listPortfolio()
			.then((body) => {
				property = (body?.properties ?? []).find((p) => p.id === id) ?? null;
			})
			.catch((err) => (loadError = err.message))
			.finally(() => (loading = false));
	});

	const metrics = $derived(property ? metricsOf(property) : null);
	const typeName = $derived(propertyTypes.find((t) => t.id === property?.type)?.name ?? '');
	const intro = $derived(
		property ? [property.address, property.city, typeName].filter(Boolean).join(' · ') : ''
	);
	const stats = $derived(
		metrics
			? [
					{ label: 'Value', value: money(metrics.value) },
					{ label: 'Rent / mo', value: money(metrics.rent) },
					{
						label: 'Cash flow / mo',
						value: signed(metrics.cashFlow),
						tone: metrics.cashFlow > 0 ? 'up' : undefined
					},
					{ label: 'Equity', value: money(metrics.equity) }
				]
			: []
	);
	const figures = $derived(
		metrics
			? [
					...snapshotFigures(metrics),
					{ label: 'Doors', value: String(property.units ?? 1) },
					{ label: 'Mortgage / mo', value: money(metrics.mortgage) },
					{ label: 'Costs / mo', value: money(metrics.costs) }
				]
			: []
	);
	const chart = $derived(
		property
			? chartOf(
					sliceRange(
						(property.history ?? []).map((point) => ({ date: point.date, value: point.value })),
						RANGES.find((r) => r.id === range),
						Date.now()
					)
				)
			: null
	);
	const gainLine = $derived(
		metrics?.gain === null || metrics?.gain === undefined
			? ''
			: `${signed(metrics.gain)} (${signedPercent(metrics.gainPct)}) since you bought`
	);
</script>

<svelte:head><title>{property?.name ?? 'Property'} · My doors · RealTalk</title></svelte:head>

<PageSheet title={property?.name ?? 'Property'} {intro}>
	{#snippet action()}
		<Button variant="outline" size="compact" onclick={() => goto(resolve('/portfolio'))}>
			All my doors
		</Button>
		{#if property}
			<Button
				variant="primary"
				size="compact"
				onclick={() => goto(resolve(`/portfolio?edit=${property.id}`))}
			>
				Edit
			</Button>
		{/if}
	{/snippet}

	{#if !authKnown || (signedIn && loading)}
		<Skeleton kind="block" height="12rem" label="Loading this property" />
	{:else if !signedIn}
		<EmptyState
			icon="briefcase"
			title="Sign in to see this property"
			note="Your doors are private. Only you can see them."
		>
			{#snippet action()}
				<Button variant="primary" onclick={() => goto(signInHref())}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else if loadError}
		<EmptyState icon="briefcase" title="Couldn’t load this property" note={loadError} />
	{:else if !property}
		<EmptyState
			icon="briefcase"
			title="This property isn’t in your doors"
			note="It may have been removed."
		>
			{#snippet action()}
				<Button variant="outline" onclick={() => goto(resolve('/portfolio'))}
					>Back to my doors</Button
				>
			{/snippet}
		</EmptyState>
	{:else}
		<div class="door">
			{#if gainLine}<p class="door__gain" class:door__gain--up={metrics.gain > 0}>
					{gainLine}
				</p>{/if}
			<StatStrip {stats} />
			{#if chart}
				<Card padding="2rem">
					<div class="door__card">
						<TrendChart
							title={property.name}
							value={money(chart.last)}
							change={chart.change}
							up={chart.up}
							points={chart.points}
							tips={chart.tips}
							yTicks={chart.yTicks}
							xTicks={chart.xTicks}
							label="Value of {property.name}, {range}"
						/>
						<SegmentedControl
							label="Period"
							size="small"
							options={RANGES}
							active={range}
							onchange={(id) => (range = id)}
						/>
					</div>
				</Card>
			{/if}
			<Card padding="2rem">
				<div class="door__card">
					<h2 class="door__head">The numbers</h2>
					<FigureList {figures} />
				</div>
			</Card>
		</div>
	{/if}
</PageSheet>

<style>
	.door {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.door__card {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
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
</style>
