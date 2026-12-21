<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import FunnelTabs from '#lib/vault/FunnelTabs.svelte';
	import Watchlist from '#lib/vault/Watchlist.svelte';
</script>

<svelte:head><title>Watchlist · RealTalk</title></svelte:head>

<PageSheet
	title="Deals"
	intro="Watchlist: the homes you’ve saved and are keeping an eye on."
	ruled={false}
>
	{#snippet toolbar()}<FunnelTabs active="watchlist" />{/snippet}
	<Watchlist />
</PageSheet>
