<script>
	import { onMount } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import LearnPath from './LearnPath.svelte';
	import PathFrame from './PathFrame.svelte';
	import { doneCount, hydrateProgress } from './progress.svelte.js';

	let { subjectId, name, intro, icon, disclaimer = '', topics, readHref, children } = $props();

	onMount(hydrateProgress);
</script>

<PathFrame
	{name}
	{intro}
	{icon}
	{disclaimer}
	done={doneCount(subjectId, topics)}
	total={topics.length}
	pinned
>
	{#snippet back()}
		<Button variant="ghost" size="compact" href="/learn">
			<Icon name="arrow-left" size={18} />
			Your path
		</Button>
	{/snippet}
	<LearnPath {subjectId} {topics} {readHref} />
	{@render children?.()}
</PathFrame>
