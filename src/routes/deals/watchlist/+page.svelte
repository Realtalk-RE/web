<script>
	import DealsSheet from '#lib/vault/DealsSheet.svelte';
	import Watchlist from '#lib/vault/Watchlist.svelte';
</script>

<svelte:head><title>Watchlist · RealTalk</title></svelte:head>

<DealsSheet
	active="watchlist"
	rail={false}
	title="Deals"
	intro="Watchlist: the homes you’ve saved and are keeping an eye on."
	ruled={false}
>
	<Watchlist />
</DealsSheet>
