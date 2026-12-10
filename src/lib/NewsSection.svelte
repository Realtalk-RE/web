<script>
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import { untrack } from 'svelte';
	import SponsoredSlot from '#lib/ads/SponsoredSlot.svelte';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import LatestList from '#lib/components/LatestList/LatestList.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import { photoSrc } from '#lib/market/markets.js';
	import MarketTile from '#lib/components/MarketTile/MarketTile.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import HomeTools from '#lib/HomeTools.svelte';
	import RentBuyIndex from '#lib/RentBuyIndex.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import NewsTabs from '#lib/NewsTabs.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import { buildBands } from '#lib/news/bands.js';
	import Feed from '#lib/home/Feed.svelte';
	import BreakingBar from '#lib/home/BreakingBar.svelte';
	import TrendingTopics from '#lib/news/TrendingTopics.svelte';
	import FedWatch from '#lib/news/FedWatch.svelte';
	import { listArticles, withLoadedPictures } from '#lib/articles.js';
	import { getMarketTrend } from '#lib/market/data.js';
	import { listVideos } from '#lib/videos/data.js';
	import { ALL_EPISODES, listEpisodes } from '#lib/podcasts/data.js';
	import { listTopPosts, relativeTime } from '#lib/forums/api.js';
	import { topics } from '#lib/topics.js';
	import { markets, listProfiles } from '#lib/market/markets.js';
	import { money, growthLabel } from '#lib/market/figures.js';

	const newcomer = [
		{
			href: '/start',
			icon: 'home',
			name: 'Get started',
			note: 'First rental or tenth'
		},
		{ href: '/polls', icon: 'poll', name: 'Would you buy this?', note: 'Vote on real deals' },
		{
			href: '/map?compare=AUS',
			icon: 'scale',
			name: 'Compare cities',
			note: 'On the map, side by side'
		},
		{ href: '/trust', icon: 'verify', name: 'How we check', note: 'No gurus, no paid referrals' }
	];

	let { title = 'Today', topic = undefined, top = undefined } = $props();

	let allArticles = $state([]);
	let shown = $state([]);
	let cursor = $state(0);
	let loadingMore = $state(false);
	let feedFetched = $state(false);
	let batch = 0;
	const topicArticles = $derived(
		topic ? allArticles.filter((a) => a.topicLabel === topic.label) : allArticles
	);
	const pool = $derived(topicArticles.filter((a) => a.image));
	const articles = $derived(shown);
	const hasMore = $derived(cursor < pool.length);
	let loaded = $state(false);
	let error = $state('');
	let trend = $state(null);
	let videos = $state([]);
	let episodes = $state([]);
	let employers = $state([]);
	$effect(() => {
		fetch('/api/v1/research/employers')
			.then((response) => (response.ok ? response.json() : { employers: [] }))
			.then((body) => (employers = body.employers ?? []))
			.catch(() => {});
	});
	let forumPosts = $state([]);
	let forumLoaded = $state(false);
	let videosLoaded = $state(false);
	let profiles = $state({});
	const VIDEOS_IN_FEED = 10;
	const EPISODES_IN_FEED = 3;
	const ARTICLES_PER_PAGE = 9;
	const FORUM_FEED_POSTS = 16;
	const HERO_FORUM_POSTS = 6;
	const ALSO_STORIES = 4;
	const RENT_ROWS = 8;
	const PENDING_STORY_SLOTS = 3;
	const FIRST_SCREEN_STORIES = 4;
	const POST_PREVIEW_CHARS = 140;
	const preview = (body) =>
		body.length > POST_PREVIEW_CHARS ? `${body.slice(0, POST_PREVIEW_CHARS).trimEnd()}…` : body;
	const count = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;
	const postMeta = (p) =>
		`${count(p.likes + p.bulls + p.bears, 'reaction')} · ${count(p.comments, 'reply').replace('replys', 'replies')}`;

	function loadArticles() {
		loaded = false;
		feedFetched = false;
		error = '';
		listArticles()
			.then((list) => (allArticles = list))
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load articles.'))
			.finally(() => (feedFetched = true));
	}

	async function loadPage(list, run) {
		loadingMore = true;
		const page = list.slice(cursor, cursor + ARTICLES_PER_PAGE);
		const chunks =
			cursor === 0
				? [page.slice(0, FIRST_SCREEN_STORIES), page.slice(FIRST_SCREEN_STORIES)]
				: [page];
		for (const chunk of chunks) {
			const ready = await withLoadedPictures(chunk);
			if (run !== batch) return;
			shown = [...shown, ...ready];
			if (ready.length) loaded = true;
		}
		cursor += page.length;
		loadingMore = false;
		loaded = true;
	}

	$effect(() => {
		if (!feedFetched) return;
		const list = pool;
		untrack(() => {
			batch += 1;
			shown = [];
			cursor = 0;
			loaded = false;
			loadPage(list, batch);
		});
	});

	function showMore() {
		loadPage(pool, batch);
	}

	$effect(() => {
		loadArticles();
		getMarketTrend().then((t) => (trend = t));
		listVideos(VIDEOS_IN_FEED)
			.then((v) => (videos = v))
			.finally(() => (videosLoaded = true));
		listEpisodes(ALL_EPISODES, EPISODES_IN_FEED)
			.then((found) => (episodes = found.filter((episode) => episode.image)))
			.catch(() => (episodes = []));
		listProfiles().then((found) => (profiles = found));
		listTopPosts(FORUM_FEED_POSTS)
			.then((p) => (forumPosts = p))
			.finally(() => (forumLoaded = true));
	});

	const lead = $derived(articles[0]);
	const alsoStories = $derived(articles.slice(1, 1 + ALSO_STORIES));
	const remaining = $derived(articles.slice(1 + ALSO_STORIES));

	const latest = $derived(
		topicArticles
			.slice(0, 6)
			.map((a) => ({ id: a.id, time: a.time, headline: a.headline, href: a.href }))
	);

	const byline = (a) => ({ author: a.author || a.outlet, time: a.time });

	const heroPosts = $derived(forumPosts.slice(0, HERO_FORUM_POSTS));

	const marketTiles = $derived(
		markets.map((m) => {
			const profile = profiles[m.code];
			const figures = [
				typeof profile?.median_rent === 'number' && `${money(profile.median_rent)} rent`,
				typeof profile?.rent_growth_1y === 'number' && growthLabel(profile.rent_growth_1y)
			].filter(Boolean);
			return {
				href: `/markets/${m.code}`,
				cover: photoSrc(m, 600),
				name: m.name,
				note: figures.join(' · ') || 'Rent trend and homes for sale'
			};
		})
	);

	const rentFigures = $derived(
		markets
			.filter((m) => typeof profiles[m.code]?.median_rent === 'number')
			.slice(0, RENT_ROWS)
			.map((m) => ({ label: m.name, value: money(profiles[m.code].median_rent) }))
	);

	const heroVideo = $derived(videos.find((video) => video.embed));

	const bands = $derived(
		buildBands({
			stories: remaining,
			videos: videos.filter((video) => video !== heroVideo && video.image),
			episodes: episodes.map((episode) => ({ ...episode, href: `/podcasts/${episode.id}` })),
			posts: forumPosts.slice(HERO_FORUM_POSTS),
			pending: !loaded
		})
	);
</script>

{#snippet forumPost(post)}
	<a class="home__post" href="/forums">
		<ActivityRow
			avatarSrc={post.avatarSrc}
			handle={post.handle}
			time={relativeTime(post.createdAt)}
			cityLabel={post.cityLabel}
			text={preview(post.body)}
			meta={postMeta(post)}
		/>
	</a>
{/snippet}

{#snippet newcomerRail()}
	<section class="home__newcomer-rail" aria-label="New to real estate investing?">
		<SectionHead title="New to real estate investing?" level={3} />
		<div class="home__newcomer">
			{#each newcomer as tile (tile.href)}<CalculatorTile {...tile} />{/each}
		</div>
	</section>
{/snippet}

<main class="home">
	<div class="home__frame">
		{#if !topic}<BreakingBar />{/if}
		{#if top}{@render top()}{/if}
		<div class="home__sheet">
			{#if topic}
				<header class="home__head">
					<SectionHead {title} level={1} size="display" />
					<TopicRail variant="nav" {topics} active={topic.id} label="" />
				</header>
			{:else}
				<h1 class="home__sr-title">{title}</h1>
				<div class="home__tabs rt-bleed rt-bleed--flush"><NewsTabs active="stories" /></div>
			{/if}

			<div class="home__main">
				<section class="home__hero">
					<div class="home__stack">
						<div class="home__chart"><RentBuyIndex /></div>
						<div class="home__lead">
							{#if lead}
								<Story
									variant="lead"
									href={lead.href}
									kicker={lead.topicLabel}
									headline={lead.headline}
									dek={lead.dek}
									{...byline(lead)}
									market={trend?.market ?? ''}
									sentiment={lead.sentiment}
									sentimentLabel={lead.sentimentLabel}
									sourcesHref={lead.sourcesHref}
									date={lead.date}
								>
									{#snippet media()}
										{#if lead.image}
											<img class="home__lead-image" src={lead.image} alt={lead.imageAlt} />
										{/if}
									{/snippet}
								</Story>
							{:else if error}
								<NewsPlaceholder
									label="Stories didn’t load"
									note="Check your connection and try again."
								>
									{#snippet action()}
										<Button variant="outline" size="compact" onclick={loadArticles}>
											Try again
										</Button>
									{/snippet}
								</NewsPlaceholder>
							{:else if !loaded}
								<NewsPlaceholder kind="lead" />
							{/if}
						</div>
						{#if alsoStories.length}
							<section class="home__also" aria-label="More top stories">
								<SectionHead title="More top stories" level={3} />
								{#each alsoStories as story (story.id)}
									<Story
										variant="row"
										href={story.href}
										kicker={story.topicLabel}
										headline={story.headline}
										image={story.image}
										imageAlt={story.imageAlt}
										time={story.time}
									/>
								{/each}
							</section>
						{/if}
					</div>
					<div class="home__middle">
						{#if heroVideo}
							<iframe
								class="home__video"
								src={heroVideo.embed}
								title={heroVideo.title}
								allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
								allowfullscreen
								loading="lazy"
							></iframe>
						{:else if !videosLoaded}
							<NewsPlaceholder kind="video" />
						{/if}
						{#if heroPosts.length || !forumLoaded}
							<section class="home__forums" aria-label="Top in forums">
								<SectionHead title="Top in forums" href="/forums" />
								{#each heroPosts as post (post.id)}
									{@render forumPost(post)}
								{:else}
									<NewsPlaceholder kind="posts" />
								{/each}
							</section>
						{/if}
						<HomeTools />
					</div>
				</section>

				{#if !topic || topic.id === 'rates'}<FedWatch />{/if}
				{#if !topic}<TrendingTopics />{/if}

				<div class="home__newcomer-inline">{@render newcomerRail()}</div>
				<div class="home__newcomer-inline"><RatesBand /></div>
			</div>

			<aside class="home__aside">
				<RatesBand />
				<div class="home__rail home__newcomer-side">{@render newcomerRail()}</div>
				{#if latest.length}
					<div class="home__rail"><LatestList items={latest} /></div>
				{:else if !feedFetched}
					<div class="home__rail"><NewsPlaceholder kind="list" /></div>
				{/if}
				{#if rentFigures.length}
					<div class="home__rail home__rail--fill">
						<SectionHead title="Median rent by market" level={3} href="/markets" />
						<FigureList figures={rentFigures} />
					</div>
				{/if}
			</aside>
		</div>
		{#if bands.length}
			<section class="home__stories" aria-label="More stories">
				{#each bands as band, i (i)}
					{#if i === 1}
						<div class="home__band" style:--home-cols={1}>
							<div class="home__cell"><SponsoredSlot topic="news" /></div>
						</div>
					{/if}
					{#if band.kind === 'stories'}
						<div class="home__band" style:--home-cols={band.items.length}>
							{#each band.items as story (story.id)}
								<div class="home__cell home__story">
									<Story
										variant={band.imaged ? 'standard' : 'headline'}
										href={story.href}
										kicker={story.topicLabel}
										kickerTone="blue"
										headline={story.headline}
										dek={story.dek}
										image={story.image}
										imageAlt={story.imageAlt}
										{...byline(story)}
									/>
								</div>
							{/each}
						</div>
					{:else if band.kind === 'pending-stories'}
						<div class="home__band" style:--home-cols={PENDING_STORY_SLOTS}>
							{#each Array.from({ length: PENDING_STORY_SLOTS }, (_, n) => n) as slot (slot)}
								<div class="home__cell"><NewsPlaceholder kind="standard" /></div>
							{/each}
						</div>
					{:else if band.kind === 'clips'}
						<section class="home__band" aria-label={band.title}>
							<div class="home__cell">
								<SectionHead title={band.title} href={band.href} />
								<div class="home__clips" style:--home-clip-cols={Math.min(band.clips.length, 3)}>
									{#each band.clips as clip (clip.href)}
										<VideoCard
											variant="tile"
											image={clip.image}
											title={clip.title}
											duration={clip.duration}
											meta={clip.date ?? ''}
											href={clip.href}
										/>
									{/each}
								</div>
							</div>
						</section>
					{:else if band.kind === 'posts'}
						<section class="home__band" aria-label="More from forums">
							<div class="home__cell">
								<SectionHead title="Latest in forums" href="/forums" />
								<div class="home__posts">
									{#each band.posts as post (post.id)}
										{@render forumPost(post)}
									{/each}
								</div>
							</div>
						</section>
					{:else}
						<section class="home__band home__band--markets" aria-label="Market highlights">
							<div class="home__cell">
								<SectionHead title="Market highlights" href="/markets" />
								<div class="home__market-tiles">
									{#each marketTiles as tile (tile.href)}<MarketTile {...tile} />{/each}
								</div>
							</div>
						</section>
					{/if}
				{/each}
			</section>
		{/if}
		{#if !topic}
			<Feed
				stories={allArticles}
				storiesLoaded={feedFetched}
				{employers}
				skip={[lead?.id, ...heroPosts.map((p) => p.id)].filter(Boolean)}
			/>
		{/if}
		{#if hasMore && cursor > 0}
			<div class="home__more">
				<Button variant="outline" onclick={showMore} disabled={loadingMore}>
					{loadingMore ? 'Loading stories' : 'Show more stories'}
				</Button>
			</div>
		{/if}
	</div>
</main>

<style>
	.home__tabs {
		grid-column: 1 / -1;
	}
	.home {
		margin: 0 auto;
		padding: 0 var(--rt-gutter) var(--rt-space-7);
		box-sizing: border-box;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.home__frame {
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
	.home__sheet {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 25rem;
	}
	.home__stories {
		border-top: 1px solid var(--rt-line);
	}
	.home__more {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-6);
		border-top: 1px solid var(--rt-line);
	}
	.home__band {
		display: grid;
		grid-template-columns: repeat(var(--home-cols, 1), minmax(0, 1fr));
	}
	.home__band + .home__band {
		border-top: 1px solid var(--rt-line);
	}
	.home__cell {
		min-width: 0;
		padding: var(--rt-space-6);
	}
	.home__cell + .home__cell {
		border-left: 1px solid var(--rt-line);
	}
	.home__market-tiles {
		margin-top: var(--rt-space-5);
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.home__clips {
		display: grid;
		grid-template-columns: repeat(var(--home-clip-cols), minmax(0, 1fr));
		gap: var(--rt-space-4);
		margin-top: var(--rt-space-4);
	}
	.home__posts {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
		column-gap: var(--rt-space-6);
		margin-top: var(--rt-space-2);
	}
	.home__sr-title {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.home__head {
		grid-column: 1 / -1;
		padding: var(--rt-space-6) var(--rt-space-6) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.home__head :global(.rt-section-head) {
		padding-bottom: var(--rt-space-2);
	}
	.home__main {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.home__main > * + * {
		border-top: 1px solid var(--rt-line);
	}

	.home__hero {
		flex: 1 1 auto;
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		gap: var(--rt-space-6);
		align-items: stretch;
		padding: var(--rt-space-6);
	}
	.home__stack {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	.home__chart,
	.home__lead {
		min-width: 0;
	}
	.home__chart + .home__lead {
		padding-top: var(--rt-space-5);
		border-top: 1px solid var(--rt-line);
	}
	.home__middle {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
		padding-left: var(--rt-space-6);
		border-left: 1px solid var(--rt-line);
	}
	.home__middle .home__video {
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.home__forums {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.home__lead-image {
		display: block;
		width: 100%;
		max-width: 37.5rem;
		height: auto;
		max-height: 26rem;
		object-fit: contain;
		object-position: left top;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.home__aside {
		display: flex;
		flex-direction: column;
		min-width: 0;
		border-left: 1px solid var(--rt-line);
	}
	.home__rail {
		padding: var(--rt-space-6);
	}
	.home__rail + .home__rail {
		border-top: 1px solid var(--rt-line);
	}
	.home__rail--fill {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.home__also {
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding-top: var(--rt-space-5);
		border-top: 1px solid var(--rt-line);
	}
	.home__post {
		--home-row-bleed: 0.75rem;
		display: block;
		margin-inline: calc(-1 * var(--home-row-bleed));
		color: inherit;
		text-decoration: none;
	}
	.home__post :global(.rt-activity) {
		padding-inline: var(--home-row-bleed);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		transition: background-color var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.home__post :global(.rt-activity:hover) {
		background-color: color-mix(in srgb, var(--rt-ink) 2.5%, var(--rt-paper));
	}
	.home__post:last-child :global(.rt-activity) {
		border-bottom: 0;
	}
	.home__video {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		border: 0;
		background: var(--rt-ink);
	}
	.home__newcomer-rail {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.home__newcomer-inline {
		display: none;
	}
	.home__newcomer {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 11rem), 1fr));
		gap: var(--rt-space-2);
	}

	@media (min-width: 1024px) and (max-width: 1279px) {
		.home__sheet {
			grid-template-columns: minmax(0, 1fr);
		}
		.home__aside {
			flex-direction: row;
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}
		.home__aside > .home__rail {
			flex: 1 1 0;
			min-width: 0;
		}
		.home__rail + .home__rail {
			border-top: 0;
			border-left: 1px solid var(--rt-line);
		}
	}

	@media (min-width: 1024px) {
		.home__hero {
			gap: 0;
			padding: 0;
		}
		.home__stack {
			padding: var(--rt-space-6);
		}
		.home__middle {
			padding: var(--rt-space-6);
		}
		.home__forums {
			flex: 1 1 0;
			min-height: 0;
			flex-wrap: wrap;
			align-content: flex-start;
			overflow: hidden;
		}
		.home__forums > :global(*) {
			flex: 0 0 auto;
			width: 100%;
		}
		.home__forums > .home__post {
			width: calc(100% + 2 * var(--home-row-bleed));
		}
		.home__also {
			flex: 1 1 0;
			min-height: 0;
			flex-wrap: wrap;
			align-content: flex-start;
			overflow: hidden;
		}
		.home__also > :global(*) {
			flex: 0 0 auto;
			width: 100%;
		}
	}

	@media (max-width: 1023px) {
		.home__sheet {
			grid-template-columns: minmax(0, 1fr);
		}
		.home__newcomer-inline {
			display: block;
			padding: var(--rt-space-6);
		}
		.home__newcomer-side {
			display: none;
		}
		.home__band {
			grid-template-columns: minmax(0, 1fr);
		}
		.home__cell + .home__cell {
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}
		.home__market-tiles {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.home__market-tiles > :global(*:last-child:nth-child(odd)) {
			grid-column: 1 / -1;
		}
		.home__aside {
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}
		.home__hero {
			grid-template-columns: minmax(0, 1fr);
		}
		.home__middle {
			padding: var(--rt-space-6) 0 0;
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}
	}

	@media (max-width: 767px) {
		.home {
			--home-phone-radius: var(--rt-radius-squircle-24);
			--rt-bleed: var(--rt-gutter);
			padding: 0 var(--rt-gutter) var(--rt-space-4);
		}
		.home__lead-image,
		.home__middle .home__video {
			border-radius: var(--home-phone-radius);
		}
		.home__frame {
			border: 0;
			background: none;
		}
		.home__cell {
			padding: var(--rt-space-4) 0;
		}
		.home__head {
			padding: var(--rt-space-4) 0 0;
		}
		.home__hero {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--rt-space-5);
			padding: var(--rt-space-4) 0;
		}
		.home__stack {
			gap: var(--rt-space-4);
		}
		.home__middle {
			gap: var(--rt-space-4);
			padding-top: var(--rt-space-4);
		}
		.home__rail {
			padding: var(--rt-space-4) 0;
		}
		.home__post {
			--home-row-bleed: var(--rt-gutter);
		}
		.home__post :global(.rt-activity) {
			border-radius: 0;
		}
		.home__newcomer-inline {
			padding: var(--rt-space-4) 0;
		}
		.home__newcomer,
		.home__market-tiles {
			gap: var(--rt-space-4);
		}
	}
	.home__hero.home__hero--single {
		grid-template-columns: minmax(0, 1fr);
	}
	@media (max-width: 767px) {
		.home__clips {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
