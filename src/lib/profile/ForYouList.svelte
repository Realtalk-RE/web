<script>
	import { onMount } from 'svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import { listArticles } from '#lib/articles.js';
	import { listFeed } from '#lib/forums/api.js';
	import { picksFor } from './picks.js';

	let { about, handle = '', guides = [] } = $props();

	const POSTS = 50;
	const LOADING_ROWS = 6;

	let loading = $state(true);
	let found = $state({ articles: [], posts: [] });

	onMount(async () => {
		const [articles, posts] = await Promise.allSettled([
			listArticles(),
			listFeed({ limit: POSTS })
		]);
		found = {
			articles: articles.value ?? [],
			posts: posts.value ?? []
		};
		loading = false;
	});

	const picks = $derived(picksFor({ about, handle, guides, ...found }));
</script>

<RailCard title="You might like">
	<div class="for-you">
		{#if loading}
			{#each { length: LOADING_ROWS }, i (i)}
				<ListRow loading divider={i < LOADING_ROWS - 1} />
			{/each}
		{:else}
			{#each picks as pick (pick.id)}
				<a class="for-you__pick" href={pick.href}>
					<span class="for-you__icon"><Icon name={pick.icon} size={20} /></span>
					<span class="for-you__words">
						<span class="for-you__label">{pick.label}</span>
						<span class="for-you__title">{pick.title}</span>
					</span>
				</a>
			{/each}
		{/if}
	</div>
</RailCard>

<style>
	.for-you {
		padding: 0 var(--rt-space-3) var(--rt-space-2);
	}
	.for-you__pick {
		display: flex;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.for-you__pick:last-child {
		border-bottom: 0;
	}
	.for-you__pick:hover .for-you__title {
		text-decoration: underline;
	}
	.for-you__pick:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.for-you__icon {
		flex: none;
		color: var(--rt-blue-text);
	}
	.for-you__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.for-you__label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.for-you__title {
		font-weight: var(--rt-weight-semibold);
		overflow-wrap: anywhere;
	}
</style>
