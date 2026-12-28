<script>
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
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
	import HouseAd from '#lib/ads/HouseAd.svelte';
	import { HOME_FEED } from '#lib/ads/house.js';
	import ToolCard from './ToolCard.svelte';
	import FeedCard from './FeedCard.svelte';
	import { withLoadedPictures } from '#lib/articles.js';
	import { forumContext } from '#lib/forums/wall.js';
	import { relativeTime, recordView } from '#lib/forums/api.js';
	import { calcReceipt, profileHref, propertyEmbed } from '#lib/forums/embeds.js';
	import { pageAt, hasMoreAt } from './feedPaging.js';

	const PRELOAD_BELOW_AND_CATCH_UP_ABOVE = '1000000px 0px 800px 0px';
	const PREVIEW_CHARS = 140;
	const SKELETON_KINDS = ['story', 'post', 'video'];
	const SKELETON_COUNT = 3;

	let {
		items = [],
		pending = false,
		error = '',
		endnote = true,
		lead = false,
		expected = ['story', 'post', 'story'],
		fill = false,
		latestPost = (post) => post,
		onretry,
		onopen,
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
	const coming = $derived.by(() => {
		if (pending) return expected;
		const kinds = pageAt(items, cursor)
			.map((item) => item.kind)
			.filter((kind) => SKELETON_KINDS.includes(kind))
			.slice(0, SKELETON_COUNT);
		return kinds.length ? kinds : expected.slice(0, 1);
	});

	const preview = (body) =>
		body.length > PREVIEW_CHARS ? `${body.slice(0, PREVIEW_CHARS).trimEnd()}…` : body;

	const hasPicture = (item) => item.kind === 'story' || item.kind === 'creator';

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
		const pictured = page.filter(hasPicture).map((item) => item.data);
		const checked = new Map((await withLoadedPictures(pictured)).map((data) => [data.id, data]));
		if (mine !== run) return;
		shown = [
			...shown,
			...page.map((item) =>
				hasPicture(item) ? { ...item, data: checked.get(item.data.id) ?? item.data } : item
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
			{ root: scrollParent(sentinel), rootMargin: PRELOAD_BELOW_AND_CATCH_UP_ABOVE }
		);
		observer.observe(sentinel);
		return () => observer.disconnect();
	});

	const postProps = (post, trending = false) => ({
		context: forumContext(post, { trending }),
		avatarSrc: post.avatarSrc,
		handle: post.handle,
		handleHref: post.mock ? undefined : profileHref(post.handle),
		time: relativeTime(post.createdAt),
		edited: post.edited,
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
		divider: false,
		onview: post.mock ? undefined : () => recordView(post.id),
		onlike: () => onlike?.(post),
		onopen: () => onopen?.(post),
		onreply: () => onopen?.(post),
		onrepost: () => onrepost?.(post),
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
			<PropertyCard {...propertyEmbed(post)} />
		{:else if post.embed?.kind === 'calculation'}
			{#if post.embed.calculation?.deal_address}
				<SharedDealCard calculation={post.embed.calculation} createdAt={post.createdAt} />
			{:else}
				<ReceiptPrinter animate={false} label="Shared calculation">
					<CalculatorReceipt {...calcReceipt(post.embed.calculation, post.createdAt)} />
				</ReceiptPrinter>
			{/if}
		{/if}
	</div>
{/snippet}

{#snippet waiting()}
	<div class="feed-mix">
		<SkeletonGroup label="Loading stories" count={coming.length}>
			{#snippet children(i)}
				<div class="feed-mix__item feed-mix__item--{coming[i]}">
					{#if coming[i] === 'post'}
						<PostCard loading divider={false} />
					{:else if coming[i] === 'video'}
						<VideoCard variant="tile" loading />
					{:else}
						<FeedItem loading />
					{/if}
				</div>
			{/snippet}
		</SkeletonGroup>
	</div>
{/snippet}

{#snippet waitingPost()}
	<div class="feed-mix">
		<SkeletonGroup label="Loading the trending post" count={1}>
			<div class="feed-mix__item feed-mix__item--post"><PostCard loading divider={false} /></div>
		</SkeletonGroup>
	</div>
{/snippet}

{#if shown.length}
	<div class="feed-mix" class:feed-mix--fill={fill}>
		{#each shown as item (item.key)}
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
					{@const post = latestPost(item.data)}
					{#if post.embed || post.poll}
						<PostCard {...postProps(post, item.trending)}>
							{#snippet embed()}{@render attachments(post)}{/snippet}
						</PostCard>
					{:else}
						<PostCard {...postProps(post, item.trending)} />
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
					<HouseAd placement={HOME_FEED} />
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
	<div class="feed-mix__note">
		<NewsPlaceholder label="Stories didn’t load" note="Check your connection and try again.">
			{#snippet action()}
				<Button variant="outline" size="compact" onclick={onretry}>Try again</Button>
			{/snippet}
		</NewsPlaceholder>
	</div>
{:else if pending || !started}
	{#if lead}{@render waitingPost()}{:else}{@render waiting()}{/if}
{:else}
	<div class="feed-mix__note">
		<NewsPlaceholder label="Nothing here yet" note="Check back soon." />
	</div>
{/if}

{#if loading && shown.length}{@render waiting()}{/if}

{#if started && !finished}
	<div class="feed-mix__sentinel" bind:this={sentinel}></div>
{:else if shown.length && endnote}
	<p class="feed-mix__end">You’re all caught up.</p>
{/if}

<style>
	.feed-mix {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.feed-mix__item {
		min-width: 0;
		padding-block: var(--rt-space-3);
		padding-inline: var(--rt-container-inset, var(--rt-space-4));
		border-bottom: 1px solid var(--rt-line);
	}
	.feed-mix__item--ad:not(:has(*)) {
		display: none;
	}
	.feed-mix--fill {
		flex: 1;
	}
	.feed-mix--fill .feed-mix__item {
		flex: 1 0 auto;
	}
	.feed-mix--fill .feed-mix__item:last-child {
		border-bottom: 0;
	}
	.feed-mix__item--post {
		padding: 0;
	}
	.feed-mix__item--tool {
		padding-block: var(--rt-space-2);
	}
	.feed-mix__item :global(.rt-story-row) {
		padding: 0;
		border-bottom: 0;
	}
	.feed-mix__item > :global(.rt-feed-item) {
		padding: 0;
		border-bottom: 0;
	}
	.feed-mix__note {
		padding-block: var(--rt-space-4);
		padding-inline: var(--rt-container-inset, var(--rt-space-4));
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
			align-items: center;
			gap: var(--rt-space-2);
			padding: 0;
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
		padding-top: var(--rt-space-5);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-align: center;
	}
</style>
