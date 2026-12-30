<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import { MAP_TABS } from '#lib/nav.js';

	let { active = 'map' } = $props();
</script>

<div class="map-tabs">
	<SubMenu items={MAP_TABS} {active} label="Map">
		<TopicRail variant="nav" topics={MAP_TABS} {active} label="Map" />
	</SubMenu>
</div>

<style>
	.map-tabs {
		flex: 1;
		min-width: 0;
	}
	.map-tabs :global(.rt-topic-rail__lead) {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
