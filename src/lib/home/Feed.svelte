<script>
	/**
	 * The home Feed: top news stories, forum posts, market updates, jobs moving in, today's
	 * rates, new members and new episodes in one stream, ranked for this member (feed.js).
	 * "For you" is the ranked mix; "Latest" is newest first. Each item is a design-system row.
	 */
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import StoryRow from '#lib/components/StoryRow/StoryRow.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import FollowRow from '#lib/components/FollowRow/FollowRow.svelte';
	import Kicker from '#lib/components/Kicker/Kicker.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { withLoadedPictures } from '#lib/articles.js';
	import { listFeed, relativeTime } from '#lib/forums/api.js';
	import { loadRates } from '#lib/rates/rates.js';
	import { listMarkets, getMarket, placeName } from '#lib/learn/markets/data.js';
	import { listEpisodes, ALL_EPISODES } from '#lib/podcasts/data.js';
	import { shortlist, loadShortlist } from '#lib/learn/markets/shortlist.svelte.js';
	import { readMemberAnswers } from '#lib/member.js';
	import { readIntent } from '#lib/intent.js';
	import {
		storyItem,
		postItem,
		marketItem,
		jobsItem,
		rateItem,
		membersItem,
		episodeItem,
		rankFeed,
		pickMarkets,
		readTaps,
		recordTap,
		listNewMembers
	} from './feed.js';

	const PAGE = 12;
	const POST_PREVIEW_CHARS = 180;
	const ORDERS = [
		{ id: 'foryou', label: 'For you' },
		{ id: 'latest', label: 'Latest' }
	];

	/** stories: articles from the news home; skip: ids already shown above (lead story, posts). */
	let { stories = [], storiesLoaded = false, employers = [], skip = [] } = $props();

	let order = $state('foryou');
	let shown = $state(PAGE);
	let posts = $state([]);
	let rates = $state(null);
	let markets = $state([]);
	let asOf = $state('');
	let members = $state([]);
	let episodes = $state([]);
	let goodPictures = $state(new Set());
	let interests = $state({});
	let postsLoaded = $state(false);
	let list = $state(null);

	$effect(() => {
		loadShortlist();
		const answers = readMemberAnswers();
		const intent = readIntent();
		interests = {
			savedIds: shortlist.ids,
			savedNames: {},
			city: intent?.city ?? '',
			goal: intent?.goal ?? '',
			role: answers.role,
			strategies: answers.strategies,
			taps: readTaps()
		};
		listFeed({ limit: 40 })
			.then((p) => (posts = p))
			.catch(() => {})
			.finally(() => (postsLoaded = true));
		loadRates().then((r) => (rates = r));
		listMarkets().then(async (body) => {
			const list = body?.markets ?? [];
			asOf = body?.asOf ?? '';
			// Saved markets get their full numbers (rents and values), where the plan allows.
			const full = await Promise.all(
				shortlist.ids.slice(0, 6).map((id) => getMarket(id).catch(() => null))
			);
			const byId = new Map(full.filter((m) => m?.metrics).map((m) => [m.id, m]));
			markets = list.map((m) =>
				byId.has(m.id) ? { ...m, metrics: { ...m.metrics, ...byId.get(m.id).metrics } } : m
			);
		});
		listNewMembers().then((m) => (members = m));
		listEpisodes(ALL_EPISODES, 6)
			.then((list) => (episodes = list))
			.catch(() => {});
	});

	// A story keeps its picture only if the picture loads.
	$effect(() => {
		const withPictures = stories.filter((s) => s.image);
		if (!withPictures.length) return;
		withLoadedPictures(withPictures).then((ok) => (goodPictures = new Set(ok.map((s) => s.id))));
	});

	const savedNames = $derived(
		Object.fromEntries(
			markets.filter((m) => shortlist.ids.includes(m.id)).map((m) => [m.id, placeName(m)])
		)
	);

	const items = $derived.by(() => {
		const skipped = new Set(skip);
		const all = [
			...stories
				.filter((s) => !skipped.has(s.id))
				.map((s) => storyItem({ ...s, image: goodPictures.has(s.id) ? s.image : '' })),
			...posts
				.filter((p) => !p.parentId && !p.articleId && p.body && !skipped.has(p.id))
				.map(postItem),
			...pickMarkets(markets, { savedIds: shortlist.ids, city: interests.city }).map((m) =>
				marketItem(m, asOf)
			),
			...employers.slice(0, 6).map(jobsItem),
			rateItem(rates),
			membersItem(members),
			...episodes.map(episodeItem)
		];
		return rankFeed(all, { ...interests, savedNames }, { order });
	});

	const visible = $derived(items.slice(0, shown));
	const loading = $derived(!items.length && !(storiesLoaded && postsLoaded));

	function pickOrder(id) {
		order = id;
		shown = PAGE;
	}

	// Taps teach the ranking what this member likes (counted in this browser).
	$effect(() => {
		if (!list) return;
		const onclick = (event) => {
			const row = event.target.closest?.('[data-feed-id]');
			if (row) recordTap(items.find((i) => i.id === row.dataset.feedId));
		};
		list.addEventListener('click', onclick);
		return () => list.removeEventListener('click', onclick);
	});

	const preview = (body) =>
		body.length > POST_PREVIEW_CHARS ? `${body.slice(0, POST_PREVIEW_CHARS).trimEnd()}…` : body;
	const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
	const postMeta = (p) =>
		`${count(p.likes + p.bulls + p.bears, 'reaction', 'reactions')} · ${count(p.comments, 'reply', 'replies')}`;
	const withReason = (meta, reason) => [meta, reason].filter(Boolean).join(' · ');
</script>

<div class="feed">
	<FeedColumn>
		<div class="feed__head">
			<h2 id="feed-title" class="feed__title">Feed</h2>
			<SegmentedControl
				options={ORDERS}
				active={order}
				onchange={pickOrder}
				size="small"
				label="Order the feed"
			/>
		</div>

		{#if loading}
			<Skeleton kind="text" count={4} label="Loading the feed" />
		{:else if !items.length}
			<EmptyState
				icon="today"
				title="Nothing in the feed yet"
				note="Stories, posts and market updates show up here as they come in."
			/>
		{:else}
			<ul class="feed__list" bind:this={list}>
				{#each visible as item (item.id)}
					<li class="feed__item" data-feed-id={item.id} data-kind={item.kind}>
						{#if item.kind === 'post'}
							<a class="feed__post" href={item.href}>
								<ActivityRow
									avatarSrc={item.post.avatarSrc}
									handle={item.post.handle}
									time={relativeTime(item.post.createdAt)}
									cityLabel={item.post.cityLabel}
									text={preview(item.post.body)}
									meta={withReason(postMeta(item.post), item.reason)}
								/>
							</a>
						{:else if item.kind === 'members'}
							<div class="feed__members">
								<Kicker label="New members" />
								{#each item.members as m (m.handle)}
									<FollowRow
										name={m.name}
										handle={m.handleLabel}
										bio={m.bio}
										avatarSrc={m.avatarSrc}
										href={m.href}
										followable={false}
									/>
								{/each}
							</div>
						{:else}
							<StoryRow
								href={item.href}
								kicker={item.kicker}
								title={item.title}
								dek={item.dek}
								meta={withReason(item.meta, item.reason)}
								image={item.image}
								imageAlt={item.imageAlt}
							/>
						{/if}
					</li>
				{/each}
			</ul>
			{#if items.length > shown}
				<div class="feed__more">
					<Button variant="outline" onclick={() => (shown += PAGE)}>Show more</Button>
				</div>
			{/if}
		{/if}
	</FeedColumn>
</div>

<style>
	.feed {
		padding: 2rem;
		border-top: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.feed :global(.rt-feed-column) {
		max-width: 48rem;
	}
	.feed__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 0.5rem;
	}
	.feed__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.feed__list {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.feed__post {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	.feed__members {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__more {
		display: flex;
		justify-content: center;
		padding-top: 1.5rem;
	}
	@media (max-width: 767px) {
		.feed {
			padding: 1.25rem 1rem;
		}
	}
</style>
