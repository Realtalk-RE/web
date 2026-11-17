<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import LatestList from '#lib/components/LatestList/LatestList.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import { listArticles } from '#lib/articles.js';
	import { getMarketTrend } from '#lib/market/data.js';
	import { listVideos } from '#lib/videos/data.js';
	import { listTopPosts, relativeTime } from '#lib/forums/api.js';
	import { topics } from '#lib/topics.js';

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

	let { title = 'Today', topic = undefined } = $props();

	let allArticles = $state([]);
	const articles = $derived(
		topic ? allArticles.filter((a) => a.topicLabel === topic.label) : allArticles
	);
	let loaded = $state(false);
	let error = $state('');
	let trend = $state(null);
	let videos = $state([]);
	let forumPosts = $state([]);
	let forumLoaded = $state(false);
	const FORUM_COLUMN_POSTS = 6;
	const POST_PREVIEW_CHARS = 140;
	const preview = (body) =>
		body.length > POST_PREVIEW_CHARS ? `${body.slice(0, POST_PREVIEW_CHARS).trimEnd()}…` : body;
	const count = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;
	const postMeta = (p) =>
		`${count(p.likes + p.bulls + p.bears, 'reaction')} · ${count(p.comments, 'reply').replace('replys', 'replies')}`;

	$effect(() => {
		listArticles()
			.then((list) => (allArticles = list))
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load articles.'))
			.finally(() => (loaded = true));
		getMarketTrend().then((t) => (trend = t));
		listVideos().then((v) => (videos = v));
		listTopPosts(FORUM_COLUMN_POSTS)
			.then((p) => (forumPosts = p))
			.finally(() => (forumLoaded = true));
	});

	const lead = $derived(articles[0]);
	const feature = $derived(articles[1]);
	const STRIP_COUNT = 3;
	const strip = $derived(articles.slice(2, 2 + STRIP_COUNT));

	const rows = $derived.by(() => {
		const rest = articles.slice(2 + STRIP_COUNT);
		const out = [];
		for (let i = 0; i < rest.length; i += 3) out.push(rest.slice(i, i + 3));
		return out;
	});

	const latest = $derived(
		articles
			.slice(0, 6)
			.map((a) => ({ id: a.id, time: a.time, headline: a.headline, href: a.href }))
	);

	const byline = (a) => ({ author: a.author || a.outlet, time: a.time });
</script>

{#snippet newcomerRail()}
	<section class="home__newcomer-rail" aria-label="New to real estate investing?">
		<SectionHead title="New to real estate investing?" level={3} />
		<div class="home__newcomer">
			{#each newcomer as tile (tile.href)}<CalculatorTile {...tile} />{/each}
		</div>
	</section>
{/snippet}

<main class="home">
	<div class="home__sheet">
		<header class="home__head">
			<SectionHead {title} level={1} size="display" />
			{#if topic}<TopicRail variant="nav" {topics} active={topic.id} label="" />{/if}
		</header>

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
								Source · <a href={trend.sourceHref} target="_blank" rel="noopener">{trend.source}</a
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
							{#if feature}
								<div class="home__callout">
									<Story
										variant="standard"
										href={feature.href}
										kicker={feature.topicLabel}
										kickerTone="blue"
										headline={feature.headline}
										dek={feature.dek}
										image={feature.image}
										imageAlt={feature.imageAlt}
										{...byline(feature)}
									/>
								</div>
							{/if}
						{:else}
							<div class="home__empty-note">
								{#if error}
									<p class="home__status home__status--error">{error}</p>
								{:else if loaded}
									<EmptyState
										icon="today"
										title="No {topic ? `${topic.label.toLowerCase()} ` : ''}stories yet"
										note="We publish once a story checks out. Check back soon."
									/>
								{:else}
									<Skeleton kind="text" count={2} label="Loading stories" />
								{/if}
							</div>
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
					{/if}
					<section class="home__forums" aria-label="Top in forums">
						<SectionHead title="Top in forums" href="/forums" />
						{#if forumPosts.length}
							{#each forumPosts as post (post.id)}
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
							{/each}
						{:else if forumLoaded}
							<EmptyState
								icon="chat"
								title="No posts yet"
								note="Start the conversation in the forums."
							/>
						{:else}
							<Skeleton kind="text" count={3} label="Loading forum posts" />
						{/if}
					</section>
				</div>
			</section>

			<div class="home__newcomer-inline">{@render newcomerRail()}</div>

			{#if strip.length}
				<section class="home__strip" aria-label="More top stories">
					{#each strip as story, i (story.id)}
						<Story
							variant="row"
							href={story.href}
							kicker={story.topicLabel}
							headline={story.headline}
							image={story.image}
							imageAlt={story.imageAlt}
							{...byline(story)}
							divider={i > 0}
						/>
					{/each}
				</section>
			{/if}

			{#each rows as [first, ...more] (first.id)}
				<section class="home__second">
					<Story
						variant={first.image ? 'standard' : 'lead'}
						href={first.href}
						kicker={first.topicLabel}
						kickerTone="blue"
						headline={first.headline}
						dek={first.dek}
						image={first.image}
						imageAlt={first.imageAlt}
						{...byline(first)}
					/>
					{#if more.length}
						<div class="home__more">
							{#each more as story, i (story.id)}
								<Story
									variant={story.image ? 'row' : 'compact'}
									href={story.href}
									kicker={story.image ? story.topicLabel : ''}
									kickerTone="blue"
									headline={story.headline}
									image={story.image}
									imageAlt={story.imageAlt}
									{...byline(story)}
									divider={i > 0}
								/>
							{/each}
						</div>
					{/if}
				</section>
			{/each}
		</div>

		<aside class="home__aside">
			{#if latest.length}
				<div class="home__rail"><LatestList items={latest} /></div>
			{/if}
			<div class="home__rail home__newcomer-side">{@render newcomerRail()}</div>
		</aside>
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
	.home__sheet {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 25rem;
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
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
	.home__callout {
		margin-top: 1.25rem;
		padding: 1rem 1.25rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.home__empty-note :global(.rt-empty-state),
	.home__empty-note .home__status {
		margin: 0;
	}
	.home__status {
		margin: 1.5rem 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.home__status--error {
		color: var(--rt-error);
	}

	.home__strip {
		display: flex;
		flex-direction: column;
		padding: 0.5rem 2rem;
	}

	.home__second {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 22rem);
		gap: 1.75rem;
		padding: 2rem;
	}
	.home__more {
		display: flex;
		flex-direction: column;
	}
	.home__more :global(.rt-story) {
		padding-top: 0;
	}
	.home__more :global(.rt-story + .rt-story) {
		padding-top: 1rem;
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
		--home-row-bleed: 2rem;
		display: block;
		margin-inline: calc(-1 * var(--home-row-bleed));
		color: inherit;
		text-decoration: none;
	}
	.home__post :global(.rt-activity) {
		padding-inline: var(--home-row-bleed);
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
			padding: 0 1.25rem 2rem;
		}
		.home__sheet {
			border: 0;
			background: none;
		}
		.home__head {
			padding: 1rem 0 0;
		}
		.home__hero,
		.home__second {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
			padding: 1.25rem 0;
		}
		.home__strip {
			padding: 0;
		}
		.home__rail {
			padding: 1.5rem 0;
		}
		.home__post {
			--home-row-bleed: 1.25rem;
		}
		.home__newcomer-inline {
			padding: 1.5rem 0;
		}
	}
	@supports (animation-timeline: view()) {
		@media (prefers-reduced-motion: no-preference) {
			.home__strip,
			.home__second {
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
