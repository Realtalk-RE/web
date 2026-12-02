<script>
	import { goto } from '$app/navigation';
	import FeedTabs from '#lib/components/FeedTabs/FeedTabs.svelte';

	let { active } = $props();

	const tabs = [
		{ id: 'stories', label: 'Stories', href: '/' },
		{ id: 'podcasts', label: 'Podcasts', href: '/podcasts' }
	];

	function open(id) {
		if (id !== active) goto(tabs.find((tab) => tab.id === id).href);
	}
</script>

<FeedTabs label="News" {tabs} {active} onchange={open} />
