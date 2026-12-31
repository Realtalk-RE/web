<script>
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import DealsSheet from '#lib/vault/DealsSheet.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.label} · Deal funnel · RealTalk</title></svelte:head>

<DealsSheet active="funnel" title="" ruled={false}>
	{#key data.stage}
		<DealBoard stage={data.stage} />
	{/key}
</DealsSheet>
