<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import FeedTabs from '#lib/components/FeedTabs/FeedTabs.svelte';
	import MediaPanel from '#lib/podcasts/MediaPanel.svelte';
	import PodcastsPanel from '#lib/podcasts/PodcastsPanel.svelte';
	import { dragScroll } from '#lib/dragScroll.js';
	import { MEDIA_TABS, mediaTab } from '#lib/podcasts/media.js';

	const tab = $derived(mediaTab(page.url.searchParams.get('tab')));

	let strip = $state();

	$effect(() => {
		tab;
		const picked = strip?.querySelector('[aria-current="page"]');
		if (!picked) return;
		const box = picked.getBoundingClientRect();
		const view = strip.getBoundingClientRect();
		if (box.left >= view.left && box.right <= view.right) return;
		strip.scrollLeft += box.left - view.left - (view.width - box.width) / 2;
	});

	const pickTab = (id) =>
		goto(id === MEDIA_TABS[0].id ? '/podcasts' : `/podcasts?tab=${id}`, {
			replace: true,
			reset: false
		});
</script>

<PageSheet>
	<div class="media-tabs rt-bleed" bind:this={strip} use:dragScroll>
		<div class="media-tabs__row">
			<FeedTabs tabs={MEDIA_TABS} active={tab} onchange={pickTab} label="Media sections" />
		</div>
	</div>
	{#if tab === 'podcasts'}
		<PodcastsPanel />
	{:else}
		<MediaPanel {tab} />
	{/if}
</PageSheet>

<style>
	.media-tabs {
		--rt-bleed: var(--rt-gutter);
		padding-inline: 0;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
	}
	.media-tabs::-webkit-scrollbar {
		display: none;
	}
	.media-tabs__row {
		width: max-content;
		min-width: 100%;
	}
</style>
