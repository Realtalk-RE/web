<script>
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import { MAP_TABS } from '#lib/nav.js';

	let { active = 'map' } = $props();
</script>

<div class="map-tabs">
	<TopicRail variant="nav" topics={MAP_TABS} {active} label="Map" />
</div>

<style>
	.map-tabs :global(.rt-topic-rail__lead) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
