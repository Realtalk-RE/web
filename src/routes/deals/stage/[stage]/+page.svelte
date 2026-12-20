<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import FunnelTabs from '#lib/vault/FunnelTabs.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.label} · Deal pipeline · RealTalk</title></svelte:head>

<PageSheet title="" ruled={false}>
	{#snippet toolbar()}<FunnelTabs active="pipeline" />{/snippet}
	{#key data.stage}
		<DealBoard stage={data.stage} />
	{/key}
</PageSheet>
