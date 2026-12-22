<script>
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import DealsSheet from '#lib/vault/DealsSheet.svelte';
</script>

<svelte:head><title>Your pipeline · RealTalk</title></svelte:head>

<DealsSheet
	active="pipeline"
	title="Your pipeline"
	intro="Open a stage to work through its steps with your deals."
	ruled={false}
>
	<DealBoard steps />
</DealsSheet>
