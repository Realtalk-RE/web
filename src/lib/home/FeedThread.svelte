<script>
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import ThreadView from '#lib/forums/ThreadView.svelte';

	let {
		id,
		seed = null,
		askAi = false,
		scrollable = false,
		onopen,
		onback,
		onchange,
		ondeleted
	} = $props();
</script>

<FeedColumn title="Post" {scrollable} {onback} backLabel="Back to the feed">
	{#key id}
		<ThreadView {id} {seed} {askAi} {onopen} {onback} {onchange} {ondeleted} />
	{/key}
</FeedColumn>
