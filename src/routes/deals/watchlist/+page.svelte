<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import FunnelTabs from '#lib/vault/FunnelTabs.svelte';
	import Watchlist from '#lib/vault/Watchlist.svelte';
</script>

<svelte:head><title>Watchlist · Deal pipeline · RealTalk</title></svelte:head>

<PageSheet
	title="Watchlist"
	intro="The homes you’ve saved and are keeping an eye on. Soon you’ll be able to follow up with each owner from here."
	ruled={false}
>
	{#snippet toolbar()}<FunnelTabs active="pipeline" />{/snippet}
	<Watchlist />
</PageSheet>
