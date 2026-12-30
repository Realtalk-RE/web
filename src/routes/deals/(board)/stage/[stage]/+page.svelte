<script>
	import StageScreen from '#lib/vault/StageScreen.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.label} · Deal pipeline · RealTalk</title></svelte:head>

{#key data.stage}
	<StageScreen stage={data.stage} />
{/key}
