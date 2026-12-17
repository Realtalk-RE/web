<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import MarketGate from '#lib/learn/markets/MarketGate.svelte';
	import ResearchBody from '#lib/learn/markets/ResearchBody.svelte';
	import SourceLine from '#lib/learn/markets/SourceLine.svelte';
	import { getNeighborhood, placeName } from '#lib/learn/markets/data.js';

	let { data } = $props();

	let hood = $state(null);
	let loaded = $state(false);

	$effect(() => {
		const key = `${data.id}/${data.hood}`;
		loaded = false;
		hood = null;
		getNeighborhood(data.id, data.hood).then((h) => {
			if (key !== `${data.id}/${data.hood}`) return;
			hood = h;
			loaded = true;
		});
	});

	const city = $derived(placeName(hood?.market));
	const title = $derived(hood?.name ?? `Zip code ${data.hood}`);
</script>

<Seo
	title={hood ? `${hood.name}, ${city}` : 'Neighborhood'}
	description={hood
		? `Investing in ${hood.name}, ${city}: rents, home values, home ages, vacancy and a cash flow score.`
		: 'Neighborhood research for real estate investors.'}
/>

<PageSheet {title} intro={hood?.summary || (city ? `A neighborhood in ${city}.` : '')}>
	<div class="np">
		<nav class="np__crumbs" aria-label="Breadcrumb">
			<a href="/map">Map</a> ›
			<a href="/map/markets">Markets</a> ›
			<a href="/map/markets/{data.id}">{hood?.market?.name ?? 'Market'}</a>
		</nav>

		{#if !loaded}
			<SkeletonGroup label="Loading neighborhood"
				><ResearchBody loading hood place={title} /></SkeletonGroup
			>
		{:else if !hood}
			<EmptyState
				icon="map"
				title="We don’t have research on this neighborhood yet"
				note="Neighborhood research is coming soon."
			>
				{#snippet action()}
					<Button variant="primary" href="/map/markets/{data.id}">Back to the market</Button>
				{/snippet}
			</EmptyState>
		{:else if hood.paywall}
			<MarketGate
				need="plus"
				tier="free"
				title="Neighborhoods are part of RealTalk Plus"
				note="Plus opens every zip code in every market: rents, home values, home ages, renters and vacancy, plus the full market report."
			/>
			<Button variant="outline" size="compact" href="/map/markets/{data.id}">
				← Back to the market
			</Button>
		{:else}
			<MarketGate>
				<ResearchBody
					place={hood.name}
					scores={hood.scores}
					rental={hood.rental}
					metrics={hood.metrics}
					rate={hood.rate}
				/>
				<SourceLine sources={hood.sources ?? []} asOf={hood.as_of} />
			</MarketGate>
			<Button variant="outline" size="compact" href="/map/markets/{data.id}">
				← All neighborhoods in {hood.market?.name ?? 'this market'}
			</Button>
		{/if}
	</div>
</PageSheet>

<style>
	.np {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.np__crumbs {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.np__crumbs a {
		color: var(--rt-ink-2);
	}
</style>
