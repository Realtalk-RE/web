<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import StoryRow from '#lib/components/StoryRow/StoryRow.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import { dateLabel } from '#lib/podcasts/listen.js';
	import { listArticles, withLoadedPictures } from '#lib/articles.js';

	let { data } = $props();

	const LOADING_ROWS = 6;
	const TABS = [
		{ id: 'articles', label: 'Articles' },
		{ id: 'podcasts', label: 'Podcasts' }
	];
	const INTROS = {
		articles: 'Real estate news for investors, from the RealTalk feed.',
		podcasts: 'Summaries, key numbers and transcripts of Real Talk Real Estate episodes.'
	};

	const tab = $derived(page.url.searchParams.get('tab') === 'podcasts' ? 'podcasts' : 'articles');
	const pickTab = (id) =>
		goto(id === 'podcasts' ? '/blog?tab=podcasts' : '/blog', { replace: true, reset: false });

	let articles = $state([]);
	let ready = $state(false);
	let failed = $state(false);

	async function load() {
		ready = false;
		failed = false;
		try {
			articles = await listArticles();
		} catch {
			failed = true;
		}
		ready = true;
		if (articles.length) articles = await withLoadedPictures(articles);
	}

	$effect(() => {
		load();
	});

	const metaFor = (article) => [article.topicLabel, article.date].filter(Boolean).join(' · ');
</script>

<Seo title={tab === 'podcasts' ? 'Podcast blog' : 'Blog'} description={INTROS[tab]} />

<PageSheet title="Blog" intro={INTROS[tab]}>
	{#snippet toolbar()}
		<SegmentedControl options={TABS} active={tab} onchange={pickTab} label="Blog sections" fit />
	{/snippet}
	{#if tab === 'podcasts'}
		<ul class="blog">
			{#each data.episodes as episode (episode.id)}
				<li>
					<StoryRow
						href="/podcasts/{episode.id}"
						title={episode.title}
						dek={episode.dek}
						meta="Podcast · {dateLabel(episode.publishedAt)}"
						image={episode.image}
						imageAlt=""
					/>
				</li>
			{/each}
		</ul>
	{:else if !ready}
		<div aria-busy="true">
			{#each { length: LOADING_ROWS }, row (row)}
				<StoryRow loading />
			{/each}
		</div>
	{:else if failed}
		<EmptyState
			icon="today"
			title="The blog didn’t load"
			note="Check your connection and try again."
		>
			{#snippet action()}
				<Button variant="outline" size="compact" onclick={load}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else if !articles.length}
		<EmptyState
			icon="today"
			title="No articles yet"
			note="Articles show here as they post to the Feed."
		/>
	{:else}
		<ul class="blog">
			{#each articles as article (article.id)}
				<li>
					<StoryRow
						href={article.href}
						title={article.headline}
						dek={article.dek}
						meta={metaFor(article)}
						image={article.image}
						imageAlt=""
					/>
				</li>
			{/each}
		</ul>
	{/if}
</PageSheet>

<style>
	.blog {
		list-style: none;
		margin: 0;
		padding: 0;
	}
</style>
