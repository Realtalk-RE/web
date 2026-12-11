<script>
	import FeedPage from '#lib/home/FeedPage.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.topic.label} · RealTalk</title></svelte:head>

{#key data.topic.id}
	<FeedPage title={data.topic.label} topic={data.topic} />
{/key}
