<script>
	import { untrack } from 'svelte';
	import FeedItem from '#lib/components/FeedItem/FeedItem.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import BetterGuestsAd from '#lib/ads/BetterGuestsAd.svelte';
	import ToolCard from './ToolCard.svelte';
	import FeedCard from './FeedCard.svelte';
	import { withLoadedPictures } from '#lib/articles.js';
	import { relativeTime, recordView } from '#lib/forums/api.js';
	import { calcReceipt, profileHref } from '#lib/forums/embeds.js';
	import { dealProperty } from '#lib/forums/dealEmbed.js';
	import { pageAt, hasMoreAt } from './feedPaging.js';

	const PRELOAD_DISTANCE = '800px 0px';
	const PREVIEW_CHARS = 140;

	let {
		items = [],
		pending = false,
		error = '',
		endnote = true,
		onretry,
		onlike,
		onrepost,
		onshare
	} = $props();

	let shown = $state([]);
	let loading = $state(false);
	let started = $state(false);
	let sentinel = $state(null);
	let cursor = $state(0);
	let run = 0;
	let appliedKey = null;
	const finished = $derived(!hasMoreAt(items, cursor));

	const preview = (body) =>
		body.length > PREVIEW_CHARS ? `${body.slice(0, PREVIEW_CHARS).trimEnd()}…` : body;

	function scrollParent(node) {
		for (let el = node.parentElement; el && el !== document.body; el = el.parentElement) {
			const overflow = getComputedStyle(el).overflowY;
			if (overflow === 'auto' || overflow === 'scroll') return el;
		}
		return null;
	}

	async function next() {
		if (loading || finished) return;
		const mine = run;
		loading = true;
		const page = pageAt(items, cursor);
		const stories = page.filter((item) => item.kind === 'story').map((item) => item.data);
		const checked = new Map((await withLoadedPictures(stories)).map((story) => [story.id, story]));
		if (mine !== run) return;
		shown = [
			...shown,
			...page.map((item) =>
				item.kind === 'story' ? { ...item, data: checked.get(item.data.id) ?? item.data } : item
			)
		];
		cursor += page.length;
		loading = false;
		started = true;
	}

	$effect(() => {
		if (pending) return;
		const key = items.map((item) => item.key).join('|');
		untrack(() => {
			if (key === appliedKey) return;
			appliedKey = key;
			run += 1;
			cursor = 0;
			shown = [];
			loading = false;
			started = items.length === 0;
			next();
		});
	});

	$effect(() => {
		if (!sentinel || typeof IntersectionObserver === 'undefined') return;
		shown.length;
		loading;
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries[0].isIntersecting && started && !loading) next();
			},
			{ root: scrollParent(sentinel), rootMargin: PRELOAD_DISTANCE }
		);
		observer.observe(sentinel);
		return () => observer.disconnect();
	});

	const postProps = (post, last) => ({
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
		divider: !last,
		onview: post.mock ? undefined : () => recordView(post.id),
		onlike: post.mock ? undefined : () => onlike?.(post),
		onrepost: post.mock ? undefined : () => onrepost?.(post),
		onshare: post.mock ? undefined : () => onshare?.(post)
	});
</script>

{#snippet attachments(post)}
	<div class="feed-mix__embed">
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
			{@const dealCard = dealProperty(post.embed.calculation)}
			{#if dealCard}<PropertyCard {...dealCard} cityLabel={post.cityLabel} />{/if}
			<ReceiptPrinter animate={false} label="Shared calculation">
				<CalculatorReceipt {...calcReceipt(post.embed.calculation, post.createdAt)} />
			</ReceiptPrinter>
		{/if}
	</div>
{/snippet}

{#if shown.length}
	<div class="feed-mix">
		{#each shown as item, index (item.key)}
			<div class="feed-mix__item feed-mix__item--{item.kind}">
				{#if item.kind === 'story'}
					<FeedItem
						href={item.data.href}
						headline={item.data.headline}
						image={item.data.image}
						imageAlt={item.data.imageAlt}
						author={item.data.outlet || item.data.author}
						subtitle={item.data.topicLabel}
						time={item.data.time}
					/>
				{:else if item.kind === 'post'}
					{#if item.data.embed || item.data.poll}
						<PostCard {...postProps(item.data, index === shown.length - 1)}>
							{#snippet embed()}{@render attachments(item.data)}{/snippet}
						</PostCard>
					{:else}
						<PostCard {...postProps(item.data, index === shown.length - 1)} />
					{/if}
				{:else if item.kind === 'video'}
					<VideoCard
						variant="tile"
						image={item.data.image}
						title={item.data.title}
						duration={item.data.duration}
						meta={item.data.date ?? ''}
						href={`/podcasts/${item.data.id}`}
					/>
				{:else if item.kind === 'tool'}
					<ToolCard card={item.data} />
				{:else if item.kind === 'ad'}
					<BetterGuestsAd />
				{:else if item.kind === 'rents'}
					<section class="feed-mix__rents" aria-label="Median rent by market">
						<SectionHead title="Median rent by market" level={3} href="/markets" />
						<FigureList figures={item.data.figures} />
					</section>
				{:else}
					<FeedCard {item} />
				{/if}
			</div>
		{/each}
	</div>
{:else if error}
	<NewsPlaceholder label="Stories didn’t load" note="Check your connection and try again.">
		{#snippet action()}
			<Button variant="outline" size="compact" onclick={onretry}>Try again</Button>
		{/snippet}
	</NewsPlaceholder>
{:else if pending || !started}
	<NewsPlaceholder kind="standard" />
{:else}
	<NewsPlaceholder label="Nothing here yet" note="Check back soon." />
{/if}

{#if loading && shown.length}<NewsPlaceholder kind="standard" />{/if}

{#if started && !finished}
	<div class="feed-mix__sentinel" bind:this={sentinel}></div>
{:else if shown.length && endnote}
	<p class="feed-mix__end">You’re all caught up.</p>
{/if}

<style>
	.feed-mix {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.feed-mix__item {
		min-width: 0;
	}
	.feed-mix__embed {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
		container-type: inline-size;
	}
	@container (max-width: 22rem) {
		.feed-mix__embed :global(.rt-property-card__stats) {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--rt-space-2);
		}
		.feed-mix__embed :global(.rt-property-card__stat) {
			flex-direction: row;
			justify-content: space-between;
			align-items: baseline;
			gap: var(--rt-space-2);
		}
		.feed-mix__embed :global(.rt-property-card__stat + .rt-property-card__stat) {
			border-left: 0;
		}
	}
	.feed-mix__rents {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.feed-mix__sentinel {
		height: 1px;
	}
	.feed-mix__end {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-align: center;
	}
</style>
