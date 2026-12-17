<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Story from '#lib/components/Story/Story.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { listArticles } from '#lib/articles.js';
	import { getMarketTrend } from '#lib/market/data.js';

	const STORY_COUNT = 6;

	let articles = $state([]);
	let loaded = $state(false);
	let trend = $state(null);

	$effect(() => {
		listArticles()
			.then((list) => (articles = list.slice(0, STORY_COUNT)))
			.catch(() => (articles = []))
			.finally(() => (loaded = true));
		getMarketTrend().then((t) => (trend = t));
	});
</script>

<section class="map-news" aria-label="Around Phoenix">
	<div class="map-news__market">
		<SectionHead title="The Phoenix market" level={2} />
		{#if trend}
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
			<p class="map-news__source">
				Source · <a href={trend.sourceHref} target="_blank" rel="noopener">{trend.source}</a>
			</p>
		{:else}
			<SkeletonGroup label="Loading the market">
				<TrendChart loading />
				<p class="map-news__source"><Skeleton width="10rem" /></p>
			</SkeletonGroup>
		{/if}
	</div>

	<div class="map-news__stories">
		<SectionHead title="Latest news" level={2} href="/" />
		{#if articles.length}
			<div class="map-news__list">
				{#each articles as story, i (story.id)}
					<Story
						variant="compact"
						href={story.href}
						headline={story.headline}
						author={story.author || story.outlet}
						time={story.time}
						divider={i > 0}
					/>
				{/each}
			</div>
		{:else if loaded}
			<EmptyState
				icon="today"
				title="No stories yet"
				note="We publish once a story checks out. Check back soon."
			/>
		{:else}
			<SkeletonGroup label="Loading stories">
				<div class="map-news__list">
					{#each { length: STORY_COUNT }, i (i)}
						<Story variant="compact" loading divider={i > 0} />
					{/each}
				</div>
			</SkeletonGroup>
		{/if}
	</div>
</section>

<style>
	.map-news {
		display: grid;
		grid-template-columns: minmax(0, 55.5rem) minmax(0, 1fr);
		border-top: 1px solid var(--rt-line);
		background: var(--rt-paper);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.map-news__market,
	.map-news__stories {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
		padding: var(--rt-space-6);
	}
	.map-news__stories {
		border-left: 1px solid var(--rt-line);
	}
	.map-news__list {
		display: flex;
		flex-direction: column;
	}
	.map-news__list :global(.rt-story + .rt-story) {
		padding-top: var(--rt-space-4);
	}
	.map-news__source {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.map-news__source a {
		color: inherit;
	}

	@media (max-width: 1023px) {
		.map-news {
			grid-template-columns: minmax(0, 1fr);
		}
		.map-news__stories {
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}
	}
	@media (max-width: 767px) {
		.map-news__market,
		.map-news__stories {
			padding: var(--rt-space-5) var(--rt-space-5);
		}
	}
</style>
