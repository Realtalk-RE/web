<script>
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import { FUNNEL_TABS } from '#lib/nav.js';

	let { active = 'pipeline' } = $props();
</script>

<div class="funnel-tabs">
	<TopicRail variant="nav" topics={FUNNEL_TABS} {active} label="Deal funnel" />
</div>

<style>
	.funnel-tabs :global(.rt-topic-rail__lead) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
