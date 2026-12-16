<script>
	import { untrack } from 'svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import { relativeTime, recordView } from '#lib/forums/api.js';
	import { calcReceipt, profileHref } from '#lib/forums/embeds.js';
	import { pageAt, hasMoreAt, listKey } from './feedPaging.js';

	const PRELOAD_DISTANCE = '800px 0px';
	const PREVIEW_CHARS = 140;

	let { posts = [], pending = false, onlike, onrepost, onshare } = $props();

	let shown = $state([]);
	let cursor = $state(0);
	let sentinel = $state(null);
	let appliedKey = null;
	const more = $derived(hasMoreAt(posts, cursor));

	const preview = (body) =>
		body.length > PREVIEW_CHARS ? `${body.slice(0, PREVIEW_CHARS).trimEnd()}…` : body;

	function loadNext() {
		if (!hasMoreAt(posts, cursor)) return;
		const page = pageAt(posts, cursor);
		shown = [...shown, ...page];
		cursor += page.length;
	}

	$effect(() => {
		if (pending) return;
		const key = listKey(posts);
		untrack(() => {
			if (key === appliedKey) return;
			appliedKey = key;
			shown = [];
			cursor = 0;
			loadNext();
		});
	});

	$effect(() => {
		if (!sentinel || typeof IntersectionObserver === 'undefined') return;
		shown.length;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting) loadNext();
			},
			{ rootMargin: PRELOAD_DISTANCE }
		);
		observer.observe(sentinel);
		return () => observer.disconnect();
	});

	const cardProps = (post, index) => ({
		avatarSrc: post.avatarSrc,
		handle: post.handle,
		handleHref: post.mock ? undefined : profileHref(post.handle),
		time: relativeTime(post.createdAt),
		edited: post.edited,
		cityLabel: post.cityLabel,
		sentiment: post.sentiment,
		sentimentLabel: post.sentimentLabel,
		body: preview(post.body),
		href: post.mock ? undefined : `/forums/${post.id}`,
		likes: post.likes,
		comments: post.comments,
		reposts: post.reposts,
		shares: post.shares,
		liked: post.myReaction === 'like',
		reposted: post.reposted,
		divider: index < shown.length - 1,
		onview: post.mock ? undefined : () => recordView(post.id),
		onlike: post.mock ? undefined : () => onlike?.(post),
		onrepost: post.mock ? undefined : () => onrepost?.(post),
		onshare: post.mock ? undefined : () => onshare?.(post)
	});
</script>

{#snippet attachments(post)}
	<div class="forum-stream__embed">
		{#if post.poll}
			<PostPoll
				options={post.poll.options}
				myVote={post.poll.myVote}
				closed={post.poll.closed}
				endsLabel=""
			/>
		{/if}
		{#if post.embed?.kind === 'property'}
			<PropertyCard {...post.embed.property} cityLabel={post.cityLabel} />
		{:else if post.embed?.kind === 'calculation'}
			<ReceiptPrinter animate={false} label="Shared calculation">
				<CalculatorReceipt {...calcReceipt(post.embed.calculation, post.createdAt)} />
			</ReceiptPrinter>
		{/if}
	</div>
{/snippet}

{#if shown.length}
	<div class="forum-stream">
		{#each shown as post, index (post.id)}
			{#if post.embed || post.poll}
				<PostCard {...cardProps(post, index)}>
					{#snippet embed()}{@render attachments(post)}{/snippet}
				</PostCard>
			{:else}
				<PostCard {...cardProps(post, index)} />
			{/if}
		{/each}
	</div>
{:else if pending}
	<NewsPlaceholder kind="standard" />
{:else}
	<p class="forum-stream__end">No posts here yet.</p>
{/if}

{#if more}
	<div class="forum-stream__sentinel" bind:this={sentinel}></div>
{:else if shown.length}
	<p class="forum-stream__end">You’re all caught up.</p>
{/if}

<style>
	.forum-stream {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.forum-stream__embed {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.forum-stream__sentinel {
		height: 1px;
	}
	.forum-stream__end {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-align: center;
	}
</style>
