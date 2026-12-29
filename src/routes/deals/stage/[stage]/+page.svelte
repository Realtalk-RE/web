<script>
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import DealsSheet from '#lib/vault/DealsSheet.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.label} · Deal pipeline · RealTalk</title></svelte:head>

<DealsSheet active="pipeline" title="" ruled={false}>
	{#key data.stage}
		<DealBoard stage={data.stage} />
	{/key}
</DealsSheet>
