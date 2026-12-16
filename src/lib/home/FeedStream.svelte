<script>
	import { untrack } from 'svelte';
	import FeedItem from '#lib/components/FeedItem/FeedItem.svelte';
	import BetterGuestsAd from '#lib/ads/BetterGuestsAd.svelte';
	import { SPONSORED_POSITION } from '#lib/ads/data.js';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { createStoryPager } from './storyPager.svelte.js';
	import { listKey } from './feedPaging.js';

	const PRELOAD_DISTANCE = '800px 0px';

	let { stories = [], pending = false, error = '', onretry } = $props();

	const pager = createStoryPager();
	let sentinel = $state(null);
	let appliedKey = null;

	function scrollParent(node) {
		for (let el = node.parentElement; el && el !== document.body; el = el.parentElement) {
			const overflow = getComputedStyle(el).overflowY;
			if (overflow === 'auto' || overflow === 'scroll') return el;
		}
		return null;
	}

	$effect(() => {
		if (pending) return;
		const list = stories;
		const key = listKey(list);
		untrack(() => {
			if (key === appliedKey) return;
			appliedKey = key;
			pager.reset(list);
		});
	});

	$effect(() => {
		if (!sentinel || typeof IntersectionObserver === 'undefined') return;
		pager.items.length;
		pager.loading;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting && pager.started && pager.more && !pager.loading) {
					pager.next();
				}
			},
			{ root: scrollParent(sentinel), rootMargin: PRELOAD_DISTANCE }
		);
		observer.observe(sentinel);
		return () => observer.disconnect();
	});
</script>

{#if pager.items.length}
	<div class="feed-stream">
		{#each pager.items as story, index (story.id)}
			{#if index === SPONSORED_POSITION}<BetterGuestsAd />{/if}
			<FeedItem
				href={story.href}
				headline={story.headline}
				image={story.image}
				imageAlt={story.imageAlt}
				author={story.outlet || story.author}
				subtitle={story.topicLabel}
				time={story.time}
			/>
		{/each}
	</div>
{:else if error}
	<NewsPlaceholder label="Stories didn’t load" note="Check your connection and try again.">
		{#snippet action()}
			<Button variant="outline" size="compact" onclick={onretry}>Try again</Button>
		{/snippet}
	</NewsPlaceholder>
{:else if pending || !pager.started}
	<NewsPlaceholder kind="standard" />
{:else}
	<NewsPlaceholder label="No stories yet" note="Check back soon." />
{/if}

{#if pager.loading && pager.items.length}<NewsPlaceholder kind="standard" />{/if}

{#if pager.more}
	<div class="feed-stream__sentinel" bind:this={sentinel}></div>
{:else if pager.items.length}
	<p class="feed-stream__end">You’re all caught up.</p>
{/if}

<style>
	.feed-stream {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.feed-stream__sentinel {
		height: 1px;
	}
	.feed-stream__end {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-align: center;
	}
</style>
