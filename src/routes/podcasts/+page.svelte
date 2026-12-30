<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import CategoryTabs from '#lib/components/CategoryTabs/CategoryTabs.svelte';
	import { ICONS } from '#lib/components/Icon/Icon.svelte';
	import MediaPanel from '#lib/podcasts/MediaPanel.svelte';
	import PodcastsPanel from '#lib/podcasts/PodcastsPanel.svelte';
	import { dragScroll } from '#lib/dragScroll.js';
	import { MEDIA_TABS, mediaTab } from '#lib/podcasts/media.js';

	const tabs = MEDIA_TABS.map((item) => ({
		...item,
		icon: `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path d="${ICONS[item.icon]}"/></svg>`)}`
	}));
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
	<div class="media-menu">
		<SubMenu items={MEDIA_TABS} active={tab} label="Podcasts and media" onpick={pickTab}>
			<div class="media-tabs rt-bleed" bind:this={strip} use:dragScroll>
				<div class="media-tabs__row">
					<CategoryTabs
						categories={tabs}
						active={tab}
						onchange={pickTab}
						label="Media sections"
						size="bar"
					/>
				</div>
			</div>
		</SubMenu>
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
	:global([data-theme='dark']) .media-tabs :global(img) {
		filter: invert(1);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .media-tabs :global(img) {
			filter: invert(1);
		}
	}
	@media (max-width: 767px) {
		.media-menu {
			margin-top: calc(-1 * var(--rt-space-5));
		}
	}
</style>
