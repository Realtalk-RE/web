<script>
	import MyDoors from '#lib/portfolio/MyDoors.svelte';
	import DealsSheet from '#lib/vault/DealsSheet.svelte';
</script>

<svelte:head><title>My doors · RealTalk</title></svelte:head>

<DealsSheet active="my-doors" title="My doors" ruled={false}>
	<MyDoors />
</DealsSheet>
