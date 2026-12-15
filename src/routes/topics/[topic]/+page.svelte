<script>
	import FeedPage from '#lib/home/FeedPage.svelte';

	let { data } = $props();
	const pageTitle = $derived(
		data.market ? `${data.topic.label} · ${data.market.name}` : data.topic.label
	);
</script>

<svelte:head><title>{pageTitle} · RealTalk</title></svelte:head>

{#key data.topic.id}
	<FeedPage title={pageTitle} topic={data.topic} market={data.market} />
{/key}
