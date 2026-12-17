<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import MapTabs from '#lib/MapTabs.svelte';
	import MarketResearch from '#lib/learn/markets/MarketResearch.svelte';
</script>

<Seo
	title="Research markets"
	description="Research every U.S. real estate market: primary, secondary and tertiary markets scored on cash flow and growth, with jobs, rents, crime, supply and more."
/>

<PageSheet
	title="Research markets"
	intro="Find where to buy. Every market is scored on cash flow and growth."
>
	{#snippet toolbar()}
		<MapTabs active="markets" />
	{/snippet}
	<MarketResearch />
</PageSheet>
