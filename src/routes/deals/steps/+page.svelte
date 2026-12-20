<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import FunnelTabs from '#lib/vault/FunnelTabs.svelte';
</script>

<svelte:head><title>Your deal pipeline · RealTalk</title></svelte:head>

<PageSheet
	title="Your deal pipeline"
	intro="Open a stage to work through its steps with your deals."
	ruled={false}
>
	{#snippet toolbar()}<FunnelTabs active="pipeline" />{/snippet}
	<DealBoard steps />
</PageSheet>
