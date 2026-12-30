<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import { FUNNEL_TABS } from '#lib/nav.js';
	import { setWatchRail, watchRail } from './watchRail.svelte.js';

	let { active = 'pipeline' } = $props();

	const wide = new MediaQuery('min-width: 1200px');
	const toggles = $derived(active !== 'watchlist');

	const topics = $derived(
		FUNNEL_TABS.map((tab) =>
			tab.id === 'watchlist'
				? { ...tab, end: true, expanded: toggles && wide.current ? watchRail.open : undefined }
				: tab
		)
	);

	function follow(event, topic) {
		if (topic.id !== 'watchlist' || !toggles || !wide.current) return;
		event.preventDefault();
		setWatchRail(!watchRail.open);
	}
</script>

<div class="funnel-tabs">
	<SubMenu items={FUNNEL_TABS} {active} label="Deal funnel">
		<TopicRail variant="pills" {topics} {active} label="Deal funnel" onfollow={follow} />
	</SubMenu>
</div>

<style>
	.funnel-tabs {
		flex: 1;
		min-width: 0;
	}
</style>
