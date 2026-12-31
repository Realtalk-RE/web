<script>
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import DealsSheet from '#lib/vault/DealsSheet.svelte';
</script>

<svelte:head><title>My pipeline · RealTalk</title></svelte:head>

<DealsSheet
	active="pipeline"
	title="My pipeline"
	intro="Open a stage to work through its steps with your deals."
	ruled={false}
>
	<DealBoard steps />
</DealsSheet>
