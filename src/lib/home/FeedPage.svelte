<script>
	import { untrack } from 'svelte';
	import BreakingBar from '#lib/home/BreakingBar.svelte';
	import HomeTools from '#lib/HomeTools.svelte';
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import { bandsOf } from './feedBands.js';
	import { FEEDS, prefs, loadPrefs, togglePref } from './feedPrefs.svelte.js';
	import { listArticles, withLoadedPictures } from '#lib/articles.js';
	import { ALL_EPISODES, listEpisodes } from '#lib/podcasts/data.js';
	import { listTopPosts, relativeTime } from '#lib/forums/api.js';
	import { topics } from '#lib/topics.js';
	import { markets, listProfiles } from '#lib/market/markets.js';
	import { money } from '#lib/market/figures.js';

	const newcomer = [
		{ href: '/start', icon: 'home', name: 'Get started', note: 'First rental or tenth' },
		{ href: '/polls', icon: 'poll', name: 'Would you buy this?', note: 'Vote on real deals' },
		{
			href: '/map?compare=AUS',
			icon: 'scale',
			name: 'Compare cities',
			note: 'On the map, side by side'
		},
		{ href: '/trust', icon: 'verify', name: 'How we check', note: 'No gurus, no paid referrals' }
	];

	const STORIES_PER_PAGE = 6;
	const FIRST_SCREEN_STORIES = 8;
	const PRELOAD_DISTANCE = '800px';
	const EPISODES_SHOWN = 1;
	const FORUM_POSTS_SHOWN = 4;
	const RENT_ROWS = 6;
	const POST_PREVIEW_CHARS = 140;

	let { title = 'Feed', topic = undefined, top = undefined } = $props();

	let allArticles = $state([]);
	let shown = $state([]);
	let cursor = $state(0);
	let fetched = $state(false);
	let loaded = $state(false);
	let loadingMore = $state(false);
	let error = $state('');
	let episodes = $state([]);
	let forumPosts = $state([]);
	let profiles = $state({});
	let editing = $state(null);
	let sentinel = $state(null);
	let batch = 0;

	const newsLabels = $derived(topics.filter((t) => prefs.news.includes(t.id)).map((t) => t.label));
	const pool = $derived(
		(topic
			? allArticles.filter((a) => a.topicLabel === topic.label)
			: allArticles.filter((a) => newsLabels.includes(a.topicLabel))
		).filter((a) => a.image)
	);
	const hasMore = $derived(cursor < pool.length);
	const columnStories = $derived(shown.slice(0, FIRST_SCREEN_STORIES));
	const bands = $derived(bandsOf(shown.slice(FIRST_SCREEN_STORIES)));
	const showsTool = (id) => prefs.tools.includes(id);
	const showsDetail = (id) => prefs.details.includes(id);

	const preview = (body) =>
		body.length > POST_PREVIEW_CHARS ? `${body.slice(0, POST_PREVIEW_CHARS).trimEnd()}…` : body;
	const count = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;
	const postMeta = (p) =>
		`${count(p.likes + p.bulls + p.bears, 'reaction')} · ${count(p.comments, 'reply').replace('replys', 'replies')}`;
	const byline = (a) => ({ author: a.author || a.outlet, time: a.time });

	const rentFigures = $derived(
		markets
			.filter((m) => typeof profiles[m.code]?.median_rent === 'number')
			.slice(0, RENT_ROWS)
			.map((m) => ({ label: m.name, value: money(profiles[m.code].median_rent) }))
	);

	function loadArticles() {
		fetched = false;
		error = '';
		listArticles()
			.then((list) => (allArticles = list))
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load articles.'))
			.finally(() => (fetched = true));
	}

	async function loadPage(list, run) {
		if (loadingMore) return;
		loadingMore = true;
		const size = cursor === 0 ? FIRST_SCREEN_STORIES : STORIES_PER_PAGE;
		const page = list.slice(cursor, cursor + size);
		const ready = await withLoadedPictures(page);
		if (run !== batch) return;
		shown = [...shown, ...ready];
		cursor += page.length;
		loadingMore = false;
		loaded = true;
	}

	$effect(() => {
		if (!fetched) return;
		const list = pool;
		untrack(() => {
			batch += 1;
			shown = [];
			cursor = 0;
			loaded = false;
			loadingMore = false;
			loadPage(list, batch);
		});
	});

	$effect(() => {
		if (!sentinel || typeof IntersectionObserver === 'undefined') return;
		cursor;
		loadingMore;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting && loaded && hasMore && !loadingMore) loadPage(pool, batch);
			},
			{ rootMargin: PRELOAD_DISTANCE }
		);
		observer.observe(sentinel);
		return () => observer.disconnect();
	});

	$effect(() => {
		loadPrefs();
		loadArticles();
		listEpisodes(ALL_EPISODES, EPISODES_SHOWN)
			.then((found) => (episodes = found.filter((episode) => episode.image)))
			.catch(() => (episodes = []));
		listProfiles().then((found) => (profiles = found));
		listTopPosts(FORUM_POSTS_SHOWN).then((posts) => (forumPosts = posts));
	});
</script>

{#snippet customize(feedId)}
	{#if feedId !== 'news' || !topic}
		<Button
			variant="ghost"
			size="compact"
			aria-expanded={editing === feedId}
			onclick={() => (editing = editing === feedId ? null : feedId)}
		>
			{editing === feedId ? 'Done' : 'Customize'}
		</Button>
	{/if}
{/snippet}

{#snippet choices(feedId)}
	{#if editing === feedId}
		{@const feed = FEEDS.find((f) => f.id === feedId)}
		<ChoiceList
			options={feed.options}
			selected={prefs[feedId]}
			multiple
			label={`Show in ${feed.label}`}
			onpick={(id) => togglePref(feedId, id)}
		/>
	{/if}
{/snippet}

<main class="feed">
	<div class="feed__frame">
		{#if !topic}<BreakingBar />{/if}
		{#if top}{@render top()}{/if}
		{#if topic}
			<header class="feed__head">
				<SectionHead {title} level={1} size="display" />
				<TopicRail variant="nav" {topics} active={topic.id} label="" />
			</header>
		{:else}
			<h1 class="feed__sr-title">{title}</h1>
		{/if}

		<div class="feed__columns">
			<section class="feed__column" aria-label="News">
				<SectionHead title="News" level={2}>
					{#snippet action()}{@render customize('news')}{/snippet}
				</SectionHead>
				{@render choices('news')}
				{#if columnStories.length}
					{#each columnStories as story (story.id)}
						<Story
							variant="row"
							href={story.href}
							headline={story.headline}
							image={story.image}
							imageAlt={story.imageAlt}
							time={story.time}
						/>
					{/each}
				{:else if error}
					<NewsPlaceholder label="Stories didn’t load" note="Check your connection and try again.">
						{#snippet action()}
							<Button variant="outline" size="compact" onclick={loadArticles}>Try again</Button>
						{/snippet}
					</NewsPlaceholder>
				{:else if !loaded}
					<NewsPlaceholder kind="standard" />
				{:else}
					<NewsPlaceholder label="No stories yet" note="Check back soon." />
				{/if}
			</section>

			<section class="feed__column" aria-label="Tools">
				<SectionHead title="Tools" level={2}>
					{#snippet action()}{@render customize('tools')}{/snippet}
				</SectionHead>
				{@render choices('tools')}
				<HomeTools show={prefs.tools} />
				{#if showsTool('newcomer')}
					<section class="feed__block" aria-label="New to real estate investing?">
						<SectionHead title="New to real estate investing?" level={3} />
						<div class="feed__tiles">
							{#each newcomer as tile (tile.href)}<CalculatorTile {...tile} />{/each}
						</div>
					</section>
				{/if}
			</section>

			<section class="feed__column" aria-label="Details">
				<SectionHead title="Details" level={2}>
					{#snippet action()}{@render customize('details')}{/snippet}
				</SectionHead>
				{@render choices('details')}
				{#if showsDetail('rates')}<RatesBand />{/if}
				{#if showsDetail('rents') && rentFigures.length}
					<section class="feed__block" aria-label="Median rent by market">
						<SectionHead title="Median rent by market" level={3} href="/markets" />
						<FigureList figures={rentFigures} />
					</section>
				{/if}
				{#if showsDetail('forums') && forumPosts.length}
					<section class="feed__block" aria-label="Top in forums">
						<SectionHead title="Top in forums" level={3} href="/forums" />
						{#each forumPosts as post (post.id)}
							<a class="feed__post" href="/forums">
								<ActivityRow
									avatarSrc={post.avatarSrc}
									handle={post.handle}
									time={relativeTime(post.createdAt)}
									cityLabel={post.cityLabel}
									text={preview(post.body)}
									meta={postMeta(post)}
								/>
							</a>
						{/each}
					</section>
				{/if}
				{#if showsDetail('podcast') && episodes.length}
					<section class="feed__block" aria-label="Latest podcast">
						<SectionHead title="Latest podcast" level={3} href="/podcasts" />
						{#each episodes as episode (episode.id)}
							<VideoCard
								variant="tile"
								image={episode.image}
								title={episode.title}
								duration={episode.duration}
								meta={episode.date ?? ''}
								href={`/podcasts/${episode.id}`}
							/>
						{/each}
					</section>
				{/if}
			</section>
		</div>

		{#if bands.length}
			<section class="feed__stream" aria-label="More stories">
				{#each bands as band, i (i)}
					<div class="feed__band" style:--feed-cols={band.length}>
						{#each band as story (story.id)}
							<div class="feed__cell">
								<Story
									variant="row"
									href={story.href}
									headline={story.headline}
									image={story.image}
									imageAlt={story.imageAlt}
									{...byline(story)}
								/>
							</div>
						{/each}
					</div>
				{/each}
			</section>
		{/if}
		{#if loadingMore && loaded}
			<div class="feed__cell"><NewsPlaceholder kind="standard" /></div>
		{/if}
		<div class="feed__sentinel" bind:this={sentinel}></div>
	</div>
</main>

<style>
	.feed {
		margin: 0 auto;
		padding: 0 var(--rt-gutter) var(--rt-space-5);
		box-sizing: border-box;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.feed__frame {
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
	.feed__sr-title {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.feed__head {
		padding: var(--rt-space-4) var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__head :global(.rt-section-head) {
		padding-bottom: var(--rt-space-2);
	}
	.feed__columns {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		height: fit-content;
	}
	.feed__column {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		height: 100%;
		padding: var(--rt-space-3);
	}
	.feed__column + .feed__column {
		border-left: 1px solid var(--rt-line);
	}
	.feed__block {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
		padding-top: var(--rt-space-3);
		border-top: 1px solid var(--rt-line);
	}
	.feed__tiles {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 8rem), 1fr));
		gap: var(--rt-space-2);
	}
	.feed__post {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	.feed__post:last-child :global(.rt-activity) {
		border-bottom: 0;
	}
	.feed__stream {
		border-top: 1px solid var(--rt-line);
	}
	.feed__band {
		display: grid;
		grid-template-columns: repeat(var(--feed-cols, 1), minmax(0, 1fr));
	}
	.feed__band + .feed__band {
		border-top: 1px solid var(--rt-line);
	}
	.feed__cell {
		min-width: 0;
		padding: var(--rt-space-3);
	}
	.feed__band .feed__cell + .feed__cell {
		border-left: 1px solid var(--rt-line);
	}
	.feed__sentinel {
		height: 1px;
	}

	@media (max-width: 1023px) {
		.feed__columns {
			grid-template-columns: minmax(0, 1fr);
		}
		.feed__column + .feed__column {
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}
		.feed__band {
			grid-template-columns: minmax(0, 1fr);
		}
		.feed__band .feed__cell + .feed__cell {
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}
	}

	@media (max-width: 767px) {
		.feed__frame {
			border: 0;
			background: none;
		}
		.feed__head {
			padding: var(--rt-space-4) 0 0;
		}
		.feed__column,
		.feed__cell {
			padding: var(--rt-space-3) 0;
		}
		.feed__tiles {
			gap: var(--rt-space-2);
		}
	}
</style>
