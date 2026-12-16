<script>
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import MarketGate from '#lib/learn/markets/MarketGate.svelte';
	import PlaceSearch from '#lib/learn/markets/PlaceSearch.svelte';
	import MarketCard from '#lib/learn/markets/MarketCard.svelte';
	import SourceLine from '#lib/learn/markets/SourceLine.svelte';
	import { TIERS } from '#lib/learn/markets/metrics.js';
	import { childrenOf, listMarkets, placeName } from '#lib/learn/markets/data.js';

	let result = $state(null);
	let tier = $state('primary');

	const tierOptions = Object.entries(TIERS).map(([id, t]) => ({ id, label: t.plural }));
	const byId = $derived(Object.fromEntries((result?.markets ?? []).map((m) => [m.id, m])));
	const shown = $derived(
		(result?.markets ?? [])
			.filter((m) => m.tier === tier)
			.sort((a, b) => (b.scores?.cashflow?.score ?? -1) - (a.scores?.cashflow?.score ?? -1))
	);

	$effect(() => {
		listMarkets().then((r) => (result = r));
	});
</script>

<div class="mts">
	<header class="mts__head">
		<h2>Research markets</h2>
		<p>Pick a size of market. Every one is scored on cash flow and growth.</p>
	</header>

	<PlaceSearch />

	<SegmentedControl
		options={tierOptions}
		active={tier}
		onchange={(id) => (tier = id)}
		label="Market size"
		size="small"
	/>
	<p class="mts__note">{TIERS[tier].note}</p>

	<MarketGate>
		{#if !result}
			<Skeleton kind="card" count={3} label="Loading markets" />
		{:else if !result.markets.length}
			<EmptyState
				icon="map"
				title="Market research is coming soon"
				note="We’re connecting the data on jobs, rents, supply and more. Check back soon."
			/>
		{:else}
			<ul class="mts__list">
				{#each shown as m (m.id)}
					<li>
						<MarketCard
							market={m}
							near={byId[m.parent] ? placeName(byId[m.parent]) : ''}
							nearby={childrenOf(result.markets, m.id).length}
						/>
					</li>
				{/each}
			</ul>
			<SourceLine sources={result.sources} asOf={result.asOf} />
		{/if}
	</MarketGate>

	<footer class="mts__actions">
		<Button variant="tint" size="compact" href="/map/markets/recommended">Our picks</Button>
		<Button variant="tint" size="compact" href="/map/markets/compare">Compare markets</Button>
	</footer>
</div>

<style>
	.mts {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.mts__head h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.mts__head p,
	.mts__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.mts__list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.mts__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
</style>
