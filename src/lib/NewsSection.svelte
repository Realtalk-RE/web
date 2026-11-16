<script>
	/**
	 * A news section — canvas N1 (desktop) / N6 Today (mobile), shared by the news home
	 * ("Today") and each topic page. One sheet under the masthead: the section's name in
	 * Display over its topic links, then the lead story with the market chart beside a column
	 * of stories, then the second row (a lead and two compact stories, repeated for the rest);
	 * the right rail holds Today's videos and the Latest list. Stories come from
	 * GET /api/v1/articles, narrowed to `topic` when one is given; the chart and videos are
	 * from GET /api/v1/markets (Zillow rent index, #lib/market); videos from GET /api/v1/videos
	 * (the YouTube channel, #lib/videos).
	 */
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import VideoRail from '#lib/components/VideoRail/VideoRail.svelte';
	import LatestList from '#lib/components/LatestList/LatestList.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';

	// "New to rentals?" — the way in for someone who has never bought one (IDEAL_CUSOMTER.md,
	// customer 2): start, practice on real deals, compare cities, and see who's verified.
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
	import { listArticles } from '#lib/articles.js';
	import { getMarketTrend } from '#lib/market/data.js';
	import { listVideos } from '#lib/videos/data.js';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import { topics } from '#lib/topics.js';

	let {
		title = 'Today',
		topic = undefined // a topic from #lib/topics.js, or undefined for every story
	} = $props();

	let allArticles = $state([]);
	const articles = $derived(
		topic ? allArticles.filter((a) => a.topicLabel === topic.label) : allArticles
	);
	let loaded = $state(false);
	let error = $state('');
	let trend = $state(null);
	let videos = $state([]);

	$effect(() => {
		listArticles()
			.then((list) => (allArticles = list))
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load articles.'))
			.finally(() => (loaded = true));
		getMarketTrend().then((t) => (trend = t));
		listVideos().then((v) => (videos = v));
	});

	const lead = $derived(articles[0]);
	const feature = $derived(articles[1]);
	const SIDE_HEADLINE_COUNT = 4;
	const sideHeadlines = $derived(articles.slice(2, 2 + SIDE_HEADLINE_COUNT));

	const rows = $derived.by(() => {
		const rest = articles.slice(2 + SIDE_HEADLINE_COUNT);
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

{#snippet chart()}
	<div class="home__chart-row" class:home__chart-row--solo={!videos.length}>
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
					Source · <a href={trend.sourceHref} target="_blank" rel="noopener">{trend.source}</a>
				</p>
			</div>
		{/if}
		{#if videos.length}
			<div class="home__video">
				<VideoRail {videos} href="/podcasts" />
			</div>
		{/if}
	</div>
{/snippet}

<main class="home">
	<div class="home__sheet">
		<header class="home__head">
			<SectionHead {title} level={1} size="display" />
			<TopicRail variant="nav" {topics} active={topic?.id ?? ''} label="" />
		</header>

		<div class="home__main">
			<div class="home__top" class:home__top--solo={!feature}>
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
							media={chart}
						/>
					{:else}
						<div class="home__empty">
							{@render chart()}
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
						</div>
					{/if}
				</div>

				{#if feature}
					<div class="home__side">
						<Story
							variant="standard"
							href={feature.href}
							kicker={feature.topicLabel}
							kickerTone="blue"
							headline={feature.headline}
							dek={feature.dek}
							{...byline(feature)}
						/>
						{#each sideHeadlines as story (story.id)}
							<Story href={story.href} headline={story.headline} {...byline(story)} />
						{/each}
					</div>
				{/if}
			</div>

			{#each rows as [first, ...more] (first.id)}
				<div class="home__second">
					<Story
						variant="lead"
						href={first.href}
						kicker={first.topicLabel}
						kickerTone="blue"
						headline={first.headline}
						{...byline(first)}
					/>
					{#if more.length}
						<div class="home__more">
							{#each more as story, i (story.id)}
								<Story
									variant="compact"
									href={story.href}
									headline={story.headline}
									{...byline(story)}
									divider={i > 0}
								/>
							{/each}
						</div>
					{/if}
				</div>
			{/each}
		</div>

		<aside class="home__aside">
			<div class="home__rail">
				<section class="home__newcomer-rail" aria-label="New to rentals?">
					<SectionHead title="New to rentals?" level={3} />
					<div class="home__newcomer">
						{#each newcomer as tile (tile.href)}<CalculatorTile {...tile} />{/each}
					</div>
				</section>
			</div>
			{#if latest.length}
				<div class="home__rail"><LatestList items={latest} /></div>
			{/if}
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

	.home__newcomer-rail {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.home__newcomer {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 11rem), 1fr));
		gap: 0.5rem;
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

	.home__chart-row {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(12rem, 16.25rem);
		gap: 1.75rem;
		align-items: start;
	}
	.home__chart-row--solo {
		grid-template-columns: minmax(0, 1fr);
	}
	.home__chart {
		min-width: 0;
		max-width: 55.5rem;
	}
	.home__video {
		min-width: 0;
	}
	@media (max-width: 1023px) {
		.home__chart-row {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.home__empty {
		display: grid;
		grid-template-columns: minmax(0, 55.5rem) minmax(16rem, 1fr);
		gap: 2rem;
		align-items: center;
	}
	.home__empty .home__chart {
		max-width: none;
	}
	@media (max-width: 1399px) {
		.home__empty {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.home__empty-note :global(.rt-empty-state),
	.home__empty-note .home__status {
		margin: 0;
	}

	.home__source {
		margin: 0.5rem 0 1rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.home__source a {
		color: inherit;
	}

	/* N1: one sheet under the masthead — main column | 400px rail, Line-edged, open on top. */
	.home__sheet {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 25rem;
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}

	/* The section's name over its topic links, across both columns — N1's sheet top. */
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

	.home__top {
		display: grid;
		grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
		padding: 2rem 0 2rem 2rem;
	}
	.home__lead {
		min-width: 0;
		padding-right: 1.75rem;
		border-right: 1px solid var(--rt-line);
	}
	/* Nothing beside the lead yet (no or few stories): it takes the full width. */
	.home__top--solo {
		grid-template-columns: minmax(0, 1fr);
		padding-right: 2rem;
	}
	.home__top--solo .home__lead {
		padding-right: 0;
		border-right: 0;
	}

	.home__side {
		display: flex;
		flex-direction: column;
		padding: 0 1.75rem;
	}
	.home__side :global(.rt-story--standard) {
		padding-bottom: 1.25rem;
	}

	.home__second {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 16.25rem;
		gap: 1.75rem;
		padding: 2rem;
		border-top: 1px solid var(--rt-line);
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

	/* No room for the rail beside the stories: it drops under them. */
	@media (max-width: 1023px) {
		.home__sheet {
			grid-template-columns: minmax(0, 1fr);
		}
		.home__aside {
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}
	}

	/* Mobile — N6 Today: one column, no frame. */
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
		.home__top,
		.home__second {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
			padding: 1rem 0;
		}
		.home__lead {
			padding-right: 0;
			border-right: 0;
		}
		.home__side {
			padding: 0;
		}
		.home__rail {
			padding: 1.5rem 0;
		}
	}
</style>
