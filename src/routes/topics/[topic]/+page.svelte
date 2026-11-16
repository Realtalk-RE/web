<script>
	/** A topic's page — the news section narrowed to one topic, linked from "Today". */
	import NewsSection from '#lib/NewsSection.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.topic.label} · RealTalk</title></svelte:head>

{#key data.topic.id}
	<NewsSection title={data.topic.label} topic={data.topic} />
{/key}
