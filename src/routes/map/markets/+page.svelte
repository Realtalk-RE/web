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
	intro="Where should you buy? Spin the globe, search any city or zip code, take a two-minute quiz for markets that fit you, or browse every market with its cash flow and growth scores."
>
	{#snippet toolbar()}
		<MapTabs active="markets" />
	{/snippet}
	<MarketResearch />
</PageSheet>
