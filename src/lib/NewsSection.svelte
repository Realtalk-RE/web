<script>
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import { untrack } from 'svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import LatestList from '#lib/components/LatestList/LatestList.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import { photoSrc } from '#lib/market/markets.js';
	import MarketTile from '#lib/components/MarketTile/MarketTile.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import VideoRail from '#lib/components/VideoRail/VideoRail.svelte';
	import Feed from '#lib/home/Feed.svelte';
	import BreakingBar from '#lib/home/BreakingBar.svelte';
	import { listArticles, withLoadedPictures } from '#lib/articles.js';
	import { getMarketTrend } from '#lib/market/data.js';
	import { listVideos } from '#lib/videos/data.js';
	import { latestEpisodeClip } from '#lib/podcasts/data.js';
	import { listTopPosts, relativeTime } from '#lib/forums/api.js';
	import { topics } from '#lib/topics.js';
	import { markets, listProfiles } from '#lib/market/markets.js';
	import { money, growthLabel } from '#lib/market/figures.js';

	const newcomer = [
		{
			href: '/start',
			icon: 'home',
			name: 'Get started',
			note: 'Three questions, then where to look'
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
	// Big employers moving in (chip plants, data centers, warehouses, factories, HQs): the newest
	// announcements, each linking to its market's research.
	let employers = $state([]);
	const MONTHS = [
		'Jan',
		'Feb',
		'Mar',
		'Apr',
		'May',
		'Jun',
		'Jul',
		'Aug',
		'Sep',
		'Oct',
		'Nov',
		'Dec'
	];
	const monthOf = (ym) => `${MONTHS[Number(ym.slice(5, 7)) - 1] ?? ''} ${ym.slice(0, 4)}`.trim();
	const STAGE = {
		announced: 'announced',
		under_construction: 'being built',
		open: 'open',
		delayed: 'delayed'
	};
	const employerItems = $derived(
		employers.slice(0, 6).map((e, i) => ({
			id: `${e.market.id}-${i}`,
			time: monthOf(e.announced),
			headline: `${e.company} in ${e.city ?? e.market.name}, ${e.market.state}${
				e.jobs ? `: ${e.jobs.toLocaleString('en-US')} jobs` : ''
			} · ${STAGE[e.status] ?? e.status}`,
			href: `/learn/markets/${e.market.id}`
		}))
	);
	$effect(() => {
		fetch('/api/v1/research/employers')
			.then((r) => (r.ok ? r.json() : { employers: [] }))
			.then((j) => (employers = j.employers ?? []))
			.catch(() => {});
	});
	let podcastClip = $state(null);
	let forumPosts = $state([]);
	let forumLoaded = $state(false);
	let profiles = $state({});
	const VIDEO_RAIL = { title: 'Latest video', href: '/videos' };
	const PODCAST_RAIL = { title: 'Latest podcast', href: '/podcasts' };
	const ARTICLES_PER_PAGE = 9;
	const FORUM_FEED_POSTS = 16;
	const HERO_FORUM_POSTS = 6;
	const BAND_FORUM_POSTS = 6;
	const MIN_BAND_FORUM_POSTS = 3;
	const STORIES_PER_BAND = 3;
	const PENDING_STORY_SLOTS = 3;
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
		const ready = await withLoadedPictures(page);
		if (run !== batch) return;
		shown = [...shown, ...ready];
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
			loadPage(list, batch);
		});
	});

	function showMore() {
		loadPage(pool, batch);
	}

	$effect(() => {
		loadArticles();
		getMarketTrend().then((t) => (trend = t));
		listVideos().then((v) => (videos = v));
		latestEpisodeClip().then((clip) => (podcastClip = clip));
		listProfiles().then((found) => (profiles = found));
		listTopPosts(FORUM_FEED_POSTS)
			.then((p) => (forumPosts = p))
			.finally(() => (forumLoaded = true));
	});

	const lead = $derived(articles[0]);
	const remaining = $derived(articles.slice(1));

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

	const pendingNote = $derived(
		error
			? 'Stories aren’t loading right now. Give it another try.'
			: 'We publish once a story checks out. Check back soon.'
	);
	const pendingLabel = $derived(error ? 'Couldn’t load stories' : 'Stories are on the way');

	const bands = $derived.by(() => {
		const queue = [...remaining];
		const out = [];
		let pendingMediaShown = false;
		const stories = (count) => {
			const items = queue.splice(0, count);
			if (items.length) out.push({ kind: 'stories', items, imaged: items.every((s) => s.image) });
			else if (loaded && !articles.length && !out.some((b) => b.kind === 'pending-stories'))
				out.push({ kind: 'pending-stories' });
		};
		const media = (flip, clips, postStart, rail) => {
			const posts = forumPosts.slice(postStart, postStart + BAND_FORUM_POSTS);
			if (clips.length && posts.length >= MIN_BAND_FORUM_POSTS)
				out.push({ kind: 'media', flip, clips, posts, rail });
			else if (loaded && forumLoaded && !pendingMediaShown) {
				pendingMediaShown = true;
				out.push({ kind: 'pending-media', flip });
			}
		};
		stories(3);
		media(
			false,
			videos.slice(1, 2).filter((v) => v.image),
			HERO_FORUM_POSTS,
			VIDEO_RAIL
		);
		stories(2);
		out.push({ kind: 'markets' });
		if (employerItems.length) out.push({ kind: 'employers' });
		stories(3);
		media(
			true,
			podcastClip ? [podcastClip] : [],
			HERO_FORUM_POSTS + BAND_FORUM_POSTS,
			PODCAST_RAIL
		);
		while (queue.length) stories(STORIES_PER_BAND);
		return out;
	});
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
			{/if}

			<div class="home__main">
				<section class="home__hero">
					<div class="home__stack">
						{#if trend}
							<div class="home__chart">
								<TrendChart
									title={trend.title}
									value={trend.value}
									change={trend.change}
									up={trend.up}
									points={trend.points}
									min={trend.min}
									max={trend.max}
									yTicks={trend.yTicks}
									xTicks={trend.xTicks}
									label={trend.label}
									tips={trend.tips}
								/>
								<p class="home__source">
									Source · <a href={trend.sourceHref} target="_blank" rel="noopener"
										>{trend.source}</a
									>
								</p>
							</div>
						{/if}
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
							{:else if loaded}
								<NewsPlaceholder
									kind="lead"
									label={error
										? pendingLabel
										: `No ${topic ? `${topic.label.toLowerCase()} ` : ''}stories yet`}
									note={pendingNote}
								>
									{#snippet action()}
										{#if error}
											<Button variant="outline" size="compact" onclick={loadArticles}
												>Try again</Button
											>
										{/if}
									{/snippet}
								</NewsPlaceholder>
							{:else}
								<NewsPlaceholder kind="lead" />
							{/if}
						</div>
					</div>
					<div class="home__middle">
						{#if videos[0]?.embed}
							<iframe
								class="home__video"
								src={videos[0].embed}
								title={videos[0].title}
								allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
								allowfullscreen
								loading="lazy"
							></iframe>
						{:else}
							<NewsPlaceholder kind="video" />
						{/if}
						<section class="home__forums" aria-label="Top in forums">
							<SectionHead title="Top in forums" href="/forums" />
							{#if heroPosts.length}
								{#each heroPosts as post (post.id)}
									{@render forumPost(post)}
								{/each}
							{:else if forumLoaded}
								<NewsPlaceholder
									kind="posts"
									icon="chat"
									label="No posts yet"
									note="Start the conversation in the forums."
								/>
							{:else}
								<Skeleton kind="text" count={3} label="Loading forum posts" />
							{/if}
						</section>
					</div>
				</section>

				<div class="home__newcomer-inline">{@render newcomerRail()}</div>
				<div class="home__newcomer-inline"><RatesBand /></div>
			</div>

			<aside class="home__aside">
				<RatesBand />
				<div class="home__rail home__newcomer-side">{@render newcomerRail()}</div>
				{#if latest.length}
					<div class="home__rail"><LatestList items={latest} /></div>
				{/if}
			</aside>
		</div>
		{#if !topic}
			<Feed
				stories={allArticles}
				storiesLoaded={feedFetched}
				{employers}
				skip={[lead?.id, ...heroPosts.map((p) => p.id)].filter(Boolean)}
			/>
		{:else if bands.length}
			<section class="home__stories" aria-label="More stories">
				{#each bands as band, i (i)}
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
					{:else if band.kind === 'pending-media'}
						<div class="home__band home__band--media" class:home__band--flip={band.flip}>
							<div class="home__cell home__cell--clips"><NewsPlaceholder kind="video" /></div>
							<section class="home__cell home__cell--forums" aria-label="More from forums">
								<SectionHead title="Latest in forums" href="/forums" />
								<NewsPlaceholder
									kind="posts"
									icon="chat"
									label="No posts yet"
									note="Start the conversation in the forums."
								/>
							</section>
						</div>
					{:else if band.kind === 'media'}
						<div class="home__band home__band--media" class:home__band--flip={band.flip}>
							<div class="home__cell home__cell--clips">
								<VideoRail title={band.rail.title} href={band.rail.href} videos={band.clips} />
							</div>
							<section class="home__cell home__cell--forums" aria-label="More from forums">
								<SectionHead title="Latest in forums" href="/forums" />
								<div class="home__fit">
									{#each band.posts as post (post.id)}
										{@render forumPost(post)}
									{/each}
								</div>
							</section>
						</div>
					{:else if band.kind === 'employers'}
						<section class="home__band" aria-label="Big employers moving in">
							<div class="home__cell">
								<LatestList title="Big employers moving in" items={employerItems} />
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
		{#if topic && hasMore}
			<div class="home__more">
				<Button variant="outline" onclick={showMore} disabled={loadingMore}>
					{loadingMore ? 'Loading stories' : 'Show more stories'}
				</Button>
			</div>
		{/if}
	</div>
</main>

<style>
	.home {
		margin: 0 auto;
		padding: 0 2rem 3rem;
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
		padding: 2rem;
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
		padding: 2rem;
	}
	.home__cell + .home__cell {
		border-left: 1px solid var(--rt-line);
	}
	.home__band--media {
		grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
	}
	.home__band--media.home__band--flip {
		grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
	}
	.home__band--flip .home__cell--clips {
		order: 2;
	}
	.home__cell--forums {
		display: flex;
		flex-direction: column;
	}
	.home__fit {
		display: flex;
		flex-direction: column;
	}
	.home__market-tiles {
		margin-top: 1.25rem;
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		gap: 0.5rem;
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
		padding: 2rem 2rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.home__head :global(.rt-section-head) {
		padding-bottom: 0.5rem;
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
		gap: 2rem;
		align-items: stretch;
		padding: 2rem;
	}
	.home__stack {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		min-width: 0;
	}
	.home__chart,
	.home__lead {
		min-width: 0;
	}
	.home__chart + .home__lead {
		padding-top: 1.5rem;
		border-top: 1px solid var(--rt-line);
	}
	.home__middle {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		min-width: 0;
		padding-left: 2rem;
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
	.home__source {
		margin: 0.5rem 0 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.home__source a {
		color: inherit;
	}
	.home__lead-image {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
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
		padding: 2rem;
	}
	.home__rail + .home__rail {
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
		gap: 0.75rem;
	}
	.home__newcomer-inline {
		display: none;
	}
	.home__newcomer {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 11rem), 1fr));
		gap: 0.5rem;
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
			padding: 2rem;
		}
		.home__middle {
			padding: 2rem;
			contain: size;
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
		.home__cell--forums {
			contain: size;
		}
		.home__fit {
			flex: 1 1 0;
			min-height: 0;
			flex-wrap: wrap;
			align-content: flex-start;
			overflow: hidden;
		}
		.home__fit > :global(*) {
			flex: 0 0 auto;
			width: 100%;
		}
		.home__forums > .home__post,
		.home__fit > .home__post {
			width: calc(100% + 2 * var(--home-row-bleed));
		}
	}

	@media (max-width: 1023px) {
		.home__sheet {
			grid-template-columns: minmax(0, 1fr);
		}
		.home__newcomer-inline {
			display: block;
			padding: 2rem;
		}
		.home__newcomer-side {
			display: none;
		}
		.home__band,
		.home__band--media,
		.home__band--media.home__band--flip {
			grid-template-columns: minmax(0, 1fr);
		}
		.home__band--flip .home__cell--clips {
			order: 0;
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
			padding: 2rem 0 0;
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}
	}

	@media (max-width: 767px) {
		.home {
			--home-phone-radius: calc(var(--rt-radius-squircle-24) - 1rem);
			padding: 0 1.5rem 2.5rem;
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
			padding: 2rem 0;
		}
		.home__head {
			padding: 1.5rem 0 0;
		}
		.home__hero {
			grid-template-columns: minmax(0, 1fr);
			gap: 1.5rem;
			padding: 2rem 0;
		}
		.home__stack {
			gap: 1.75rem;
		}
		.home__middle {
			gap: 2rem;
			padding-top: 2rem;
		}
		.home__rail {
			padding: 2rem 0;
		}
		.home__post {
			--home-row-bleed: 1.5rem;
		}
		.home__newcomer-inline {
			padding: 2rem 0;
		}
		.home__newcomer,
		.home__market-tiles {
			gap: 0.75rem;
		}
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.home__story {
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
