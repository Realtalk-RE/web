<script>
	/**
	 * RealTalk NewsFeed — news phase (phase 4, full screen). TopicRail filter, optional
	 * BreakingBanner, then the ArticleCard list — rule 04 extended: every story card looks
	 * the same, so the list is a plain vertical stack, nothing one-off.
	 */
	import TopicRail from '../TopicRail/TopicRail.svelte';
	import BreakingBanner from '../BreakingBanner/BreakingBanner.svelte';
	import ArticleCard from '../ArticleCard/ArticleCard.svelte';

	let {
		topics = [],
		activeTopic = '',
		ontopicchange,
		breaking = null, // { label, headline, time, href, ondismiss } | null
		articles = [],
		onarticleclick
	} = $props();
</script>

<div class="rt-news-feed">
	{#if topics.length}
		<TopicRail {topics} active={activeTopic} onchange={ontopicchange} />
	{/if}

	{#if breaking}
		<BreakingBanner
			label={breaking.label}
			headline={breaking.headline}
			time={breaking.time}
			href={breaking.href}
			ondismiss={breaking.ondismiss}
		/>
	{/if}

	<div class="rt-news-feed__list">
		{#each articles as article (article.id)}
			<ArticleCard {...article} onclick={() => onarticleclick?.(article)} />
		{/each}
	</div>
</div>

<style>
	.rt-news-feed {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}

	.rt-news-feed__list {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
</style>
