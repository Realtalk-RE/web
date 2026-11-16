<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { ALL_EPISODES, listShows, listEpisodes } from '#lib/podcasts/data.js';

	const PAGE_SIZE = 24;

	let shows = $state([]);
	let episodes = $state([]);
	let loading = $state(true);
	let failed = $state(false);
	let shown = $state(PAGE_SIZE);

	const activeId = $derived(page.url.searchParams.get('show') ?? ALL_EPISODES);
	const activeShow = $derived(shows.find((s) => s.id === activeId));
	const options = $derived(shows.map((s) => ({ id: s.id, label: s.name })));
	const metaFor = (episode) =>
		activeId === ALL_EPISODES ? episode.date : `${activeShow?.name ?? ''} · ${episode.date}`;

	$effect(() => {
		listShows().then((loaded) => (shows = loaded));
	});

	$effect(() => {
		const showId = activeId;
		loading = true;
		failed = false;
		shown = PAGE_SIZE;
		listEpisodes(showId)
			.then((loaded) => {
				if (showId === activeId) episodes = loaded;
			})
			.catch(() => {
				if (showId === activeId) failed = true;
			})
			.finally(() => {
				if (showId === activeId) loading = false;
			});
	});

	let showsStrip = $state();

	$effect(() => {
		activeId;
		options.length;
		const picked = showsStrip?.querySelector('[aria-pressed="true"]');
		if (!picked) return;
		const overflowRight = picked.offsetLeft + picked.offsetWidth - showsStrip.clientWidth;
		showsStrip.scrollLeft = Math.max(0, overflowRight + 16);
	});

	function pickShow(id) {
		const url = new URL(page.url);
		if (id === ALL_EPISODES) url.searchParams.delete('show');
		else url.searchParams.set('show', id);
		goto(url, { replace: true, reset: false });
	}
</script>

<svelte:head><title>Podcasts · RealTalk</title></svelte:head>

<PageSheet title="Podcasts" intro="Every full episode from David Greene's channel, by show.">
	{#if options.length}
		<div class="podcasts__shows" bind:this={showsStrip}>
			<SegmentedControl
				size="small"
				label="Shows"
				{options}
				active={activeId}
				onchange={pickShow}
			/>
		</div>
		{#if activeShow?.note}<p class="podcasts__note">{activeShow.note}</p>{/if}
	{/if}

	{#if loading}
		<div class="podcasts__grid" aria-busy="true">
			{#each { length: 10 }, index (index)}
				<Skeleton kind="card" label="Loading episodes" />
			{/each}
		</div>
	{:else if failed}
		<EmptyState
			icon="podcasts"
			title="Episodes didn't load"
			note="YouTube didn't answer. Try again in a minute."
		>
			{#snippet action()}
				<Button variant="outline" onclick={() => pickShow(activeId)}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else if episodes.length}
		<div class="podcasts__grid">
			{#each episodes.slice(0, shown) as episode (episode.id)}
				<VideoCard
					image={episode.image}
					title={episode.title}
					duration={episode.duration}
					meta={metaFor(episode)}
					onplay={() => window.open(episode.href, '_blank', 'noopener')}
				/>
			{/each}
		</div>
		{#if episodes.length > shown}
			<div class="podcasts__more">
				<Button variant="tertiary" onclick={() => (shown += PAGE_SIZE)}>
					Show more · {episodes.length - shown} left
				</Button>
			</div>
		{/if}
	{:else}
		<EmptyState
			icon="podcasts"
			title="No episodes yet"
			note="New episodes show up here as soon as they're on YouTube."
		/>
	{/if}
</PageSheet>

<style>
	.podcasts__shows {
		display: flex;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.podcasts__note {
		margin: -0.5rem 0 0;
		color: var(--rt-ink-2);
	}
	.podcasts__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
		gap: 2rem 1.25rem;
	}
	.podcasts__more {
		display: flex;
		justify-content: center;
	}
</style>
