<script>
	import { goto } from '$app/navigation';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';

	let { active } = $props();

	const tabs = [
		{ id: 'stories', label: 'Stories', href: '/' },
		{ id: 'podcasts', label: 'Podcasts', href: '/podcasts' }
	];

	function open(id) {
		if (id !== active) goto(tabs.find((tab) => tab.id === id).href);
	}
</script>

<div class="news-tabs">
	<SegmentedControl label="News" options={tabs} {active} onchange={open} />
</div>

<style>
	.news-tabs {
		width: min(20rem, 100%);
	}
	@media (max-width: 767px) {
		.news-tabs {
			width: 100%;
		}
	}
</style>
