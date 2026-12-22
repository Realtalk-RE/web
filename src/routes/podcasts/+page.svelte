<script>
	import ShowsGrid from '#lib/podcasts/ShowsGrid.svelte';
	import ShowLogos from '#lib/podcasts/ShowLogos.svelte';
	import { episodesNamed, logoShow } from '#lib/podcasts/showLogos.js';
	import Seo from '#lib/Seo.svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { ALL_EPISODES, listShows, listEpisodes } from '#lib/podcasts/data.js';

	const PAGE_SIZE = 24;
	const FIRST_SKELETONS = 12;

	const LOADING_SHOWS = 3;

	let shows = $state([]);
	let showsLoading = $state(true);
	let episodes = $state([]);
	let loading = $state(true);
	let failed = $state(false);
	let shown = $state(PAGE_SIZE);

	const activeId = $derived(page.url.searchParams.get('show') ?? ALL_EPISODES);
	const activeShow = $derived(shows.find((s) => s.id === activeId) ?? logoShow(activeId));
	const headTitle = $derived(
		activeId === ALL_EPISODES || !activeShow ? 'Podcasts' : activeShow.name
	);
	const options = $derived(shows.map((s) => ({ id: s.id, label: s.name })));
	const metaFor = (episode) =>
		activeId === ALL_EPISODES ? episode.date : `${activeShow?.name ?? ''} · ${episode.date}`;

	$effect(() => {
		listShows()
			.then((loaded) => (shows = loaded))
			.finally(() => (showsLoading = false));
	});

	async function loadEpisodes(showId) {
		const named = logoShow(showId);
		if (!named || (await listShows()).some((s) => s.id === showId)) return listEpisodes(showId);
		return episodesNamed(named, await listEpisodes(ALL_EPISODES));
	}

	$effect(() => {
		const showId = activeId;
		loading = true;
		failed = false;
		shown = PAGE_SIZE;
		loadEpisodes(showId)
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

<Seo
	title={headTitle}
	description="The Real Talk Real Estate podcast network: The David Greene Show, Mortgage Monday, Seeing Greene and more."
/>

<PageSheet>
	{#if activeId === ALL_EPISODES || !activeShow}<h1 class="podcasts__sr-title">{headTitle}</h1>{/if}

	<ShowLogos active={activeId} />

	{#if showsLoading}
		<div class="podcasts__shows">
			<SkeletonGroup label="Loading shows">
				<Button variant={activeId === ALL_EPISODES ? 'secondary' : 'outline'} size="small"
					>All</Button
				>
				{#each { length: LOADING_SHOWS }, i (i)}
					<Button variant="outline" size="small"><Skeleton width="8rem" /></Button>
				{/each}
			</SkeletonGroup>
		</div>
	{:else if options.length}
		<div class="podcasts__shows" bind:this={showsStrip} role="group" aria-label="Shows">
			{#each [{ id: ALL_EPISODES, label: 'All' }, ...options.filter((o) => o.id !== ALL_EPISODES)] as option (option.id)}
				<Button
					variant={option.id === activeId ? 'secondary' : 'outline'}
					size="small"
					aria-pressed={option.id === activeId}
					onclick={() => pickShow(option.id)}>{option.label}</Button
				>
			{/each}
		</div>
	{/if}

	{#if activeId !== ALL_EPISODES && activeShow}
		<div class="podcasts__show">
			<SectionHead title={activeShow.name} level={1} size="display" />
			{#if activeShow.note}<p class="podcasts__note">{activeShow.note}</p>{/if}
		</div>
	{/if}

	{#if loading}
		<div class="podcasts__frame">
			<div class="podcasts__grid">
				<SkeletonGroup
					label="Loading episodes"
					count={Math.min(episodes.length, PAGE_SIZE) || FIRST_SKELETONS}
				>
					<div class="podcasts__cell"><VideoCard variant="tile" loading /></div>
				</SkeletonGroup>
			</div>
		</div>
	{:else if failed}
		<EmptyState
			fill
			icon="podcasts"
			title="Episodes didn't load"
			note="YouTube didn't answer. Try again in a minute."
		>
			{#snippet action()}
				<Button variant="outline" onclick={() => pickShow(activeId)}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else if episodes.length}
		<div class="podcasts__frame">
			<div class="podcasts__grid">
				{#each episodes.slice(0, shown) as episode (episode.id)}
					<div class="podcasts__cell">
						<VideoCard
							variant="tile"
							image={episode.image}
							title={episode.title}
							duration={episode.duration}
							meta={metaFor(episode)}
							href="/podcasts/{episode.id}"
						/>
					</div>
				{/each}
			</div>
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
			fill={activeId === ALL_EPISODES}
			icon="podcasts"
			title="No episodes yet"
			note="New episodes show up here as soon as they're on YouTube."
		/>
	{/if}

	{#if activeId === ALL_EPISODES}
		<ShowsGrid onpick={pickShow} />
	{/if}
</PageSheet>

<style>
	.podcasts__sr-title {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.podcasts__show {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding-bottom: var(--rt-space-5);
	}
	.podcasts__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.podcasts__shows {
		display: flex;
		gap: var(--rt-space-2);
		margin: calc(-1 * var(--rt-space-2)) calc(-1 * var(--rt-gutter)) 0;
		padding: 0 var(--rt-space-4);
		overflow-x: auto;
		scrollbar-width: none;
	}
	.podcasts__frame {
		margin: calc(-1 * var(--rt-space-5)) calc(-1 * var(--rt-gutter)) 0;
		overflow: hidden;
	}
	.podcasts__frame:last-child {
		margin-bottom: calc(-1 * var(--rt-gutter));
	}
	.podcasts__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
	}
	.podcasts__cell {
		min-width: 0;
		padding: var(--rt-space-4);
	}
	@media (max-width: 767px) {
		.podcasts__shows {
			margin: calc(-1 * var(--rt-space-2)) 0 0;
			padding: 0;
		}
		.podcasts__frame {
			margin: calc(-1 * var(--rt-space-5)) 0 0;
		}
		.podcasts__frame:last-child {
			margin-bottom: 0;
		}
		.podcasts__cell {
			padding: var(--rt-space-4) 0 var(--rt-space-4);
		}
	}
	.podcasts__more {
		display: flex;
		justify-content: center;
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.podcasts__cell {
				animation: rise-into-view linear both;
				animation-timeline: view();
				animation-range: entry 0% entry 55%;
			}
		}
	}

	@keyframes rise-into-view {
		from {
			opacity: 0;
			transform: translateY(1.5rem);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
</style>
