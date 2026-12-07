<script>
	/**
	 * The home Feed (Master Spec, Feed): news, forum posts, market updates, jobs, new members,
	 * episodes, member wins, Deal of the Week, live events, David's X posts, Shorts, quizzes,
	 * facts, guides, Ask David and Better-Guests listings, ranked for this member (feed.js), with
	 * the shared items in fixed places: Trending now, Behind the Shine on the day it ships,
	 * Today's rates, Run the numbers, David's companies, Featured market and the market
	 * calendar. "For you" is the ranked mix; "Latest" is newest first. Server-made items stay out
	 * until their route answers (feedSources.js).
	 */
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { withLoadedPictures } from '#lib/articles.js';
	import { listFeed } from '#lib/forums/api.js';
	import { loadRates } from '#lib/rates/rates.js';
	import { listMarkets, getMarket, placeName } from '#lib/learn/markets/data.js';
	import { listEpisodes, ALL_EPISODES } from '#lib/podcasts/data.js';
	import { shortlist, loadShortlist } from '#lib/learn/markets/shortlist.svelte.js';
	import { readMemberAnswers } from '#lib/member.js';
	import { readIntent } from '#lib/intent.js';
	import { BETA } from '#lib/beta.js';
	import FeedItem from './FeedItem.svelte';
	import {
		storyItem,
		postItem,
		marketItem,
		jobsItem,
		rateItem,
		membersItem,
		episodeItem,
		rankFeed,
		placeFixed,
		pickMarkets,
		interestScores,
		recordTap,
		recordSignal,
		WEIGHTS
	} from './feed.js';
	import {
		SLOTS,
		trendingItem,
		btsItem,
		calendarItem,
		liveItem,
		xItem,
		shortsItem,
		winItem,
		dealItem,
		quizItem,
		factItem,
		propertyItem,
		companyItems,
		askItem,
		runItem,
		guideItem,
		featuredMarkets,
		featuredItem
	} from './feedItems.js';
	import * as sources from './feedSources.js';
	import { saved, loadSaved, isSaved, toggleSaved, readSeen, markSeen } from './saved.svelte.js';

	const PAGE = 12;
	const NEW_KINDS = new Set(['story', 'episode', 'bts', 'shorts', 'win']);
	const SEEN_AFTER_MS = 1500;
	const ORDERS = [
		{ id: 'foryou', label: 'For you' },
		{ id: 'latest', label: 'Latest' }
	];

	/** stories: articles from the news home; skip: ids already shown above (lead story, posts). */
	let { stories = [], storiesLoaded = false, employers = [], skip = [] } = $props();

	let order = $state('foryou');
	let shown = $state(PAGE);
	let posts = $state([]);
	let postsLoaded = $state(false);
	let rates = $state(null);
	let markets = $state([]);
	let asOf = $state('');
	let members = $state([]);
	let episodes = $state([]);
	let goodPictures = $state(new Set());
	let profile = $state({ strategies: [], role: '', city: '' });
	let learned = $state(0); // bumps when the member teaches the feed (Show less), to re-rank
	let hidden = $state(new Set());
	let seenAtLoad = $state(new Set());
	let seenNow = $state(new Set());
	let server = $state({
		trending: null,
		bts: null,
		calendar: [],
		live: [],
		x: [],
		shorts: [],
		wins: [],
		deal: null,
		quiz: null,
		facts: [],
		betterGuests: { featured: null, recent: [] },
		getaway: null
	});
	let list = $state(null);

	$effect(() => {
		loadShortlist();
		loadSaved();
		seenAtLoad = readSeen();
		const answers = readMemberAnswers();
		profile = {
			strategies: answers.strategies,
			role: answers.role,
			city: readIntent()?.city ?? ''
		};
		listFeed({ limit: 40 })
			.then((p) => (posts = p))
			.catch(() => {})
			.finally(() => (postsLoaded = true));
		loadRates().then((r) => (rates = r));
		listMarkets().then(async (body) => {
			const all = body?.markets ?? [];
			asOf = body?.asOf ?? '';
			// Saved and featured markets get their full numbers (rents, values, days on market).
			const wanted = [
				...new Set([...shortlist.ids.slice(0, 6), ...featuredMarkets(all).map((m) => m.id)])
			];
			const full = await Promise.all(wanted.map((id) => getMarket(id).catch(() => null)));
			const byId = new Map(full.filter((m) => m?.metrics).map((m) => [m.id, m]));
			markets = all.map((m) =>
				byId.has(m.id) ? { ...m, metrics: { ...m.metrics, ...byId.get(m.id).metrics } } : m
			);
		});
		sources.listNewMembers().then((m) => (members = m));
		listEpisodes(ALL_EPISODES, 6)
			.then((found) => (episodes = found))
			.catch(() => {});
		const set = (key) => (value) => (server = { ...server, [key]: value });
		sources.loadTrending().then(set('trending'));
		sources.loadBehindTheShine().then(set('bts'));
		sources.loadCalendar().then(set('calendar'));
		sources.loadLiveEvents().then(set('live'));
		sources.loadXPosts().then(set('x'));
		sources.loadShorts().then(set('shorts'));
		sources.loadMemberWins().then(set('wins'));
		sources.loadDealOfTheWeek().then(set('deal'));
		sources.loadQuiz().then(set('quiz'));
		sources.loadFacts().then(set('facts'));
		sources.loadBetterGuests().then(set('betterGuests'));
		sources.loadGetawayPick().then(set('getaway'));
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

	const interests = $derived.by(() => {
		learned;
		return {
			scores: interestScores({ strategies: profile.strategies, savedIds: shortlist.ids }),
			savedNames,
			city: profile.city
		};
	});

	const items = $derived.by(() => {
		const skipped = new Set(skip);
		const now = Date.now();
		const ranked = [
			...stories
				.filter((s) => !skipped.has(s.id))
				.map((s) => storyItem({ ...s, image: goodPictures.has(s.id) ? s.image : '' })),
			...posts
				.filter((p) => !p.parentId && !p.articleId && p.body && !skipped.has(p.id))
				.map(postItem),
			...pickMarkets(markets, { savedIds: shortlist.ids, city: profile.city }).map((m) =>
				marketItem(m, asOf)
			),
			...employers.slice(0, 6).map(jobsItem),
			membersItem(members),
			...episodes.map(episodeItem),
			...server.wins.map(winItem),
			dealItem(server.deal),
			liveItem(server.live, now),
			...server.x.slice(0, 3).map(xItem),
			shortsItem(server.shorts),
			quizItem(server.quiz),
			factItem(server.facts, profile, now),
			guideItem(profile, now),
			askItem(),
			...server.betterGuests.recent.slice(0, 3).map((p) => propertyItem(p))
		];
		const bts = btsItem(server.bts, now);
		const rate = rateItem(rates);
		const fixed = [
			trendingItem(server.trending),
			bts?.slot !== undefined ? bts : null,
			rate ? { ...rate, slot: SLOTS.rate } : null,
			runItem({ strategies: profile.strategies, runsNote: BETA ? 'Free while we test' : '' }),
			...companyItems(
				server.getaway,
				ranked.filter(Boolean).length + 10,
				propertyItem(server.betterGuests.featured, true)
			),
			featuredItem(featuredMarkets(markets, now)),
			calendarItem(server.calendar, now)
		];
		if (bts && bts.slot === undefined) ranked.push(bts);
		return placeFixed(rankFeed(ranked, interests, { order, now, hidden }), fixed);
	});

	const visible = $derived(items.slice(0, shown));
	const hasNews = $derived(items.some((i) => !i.fixed));
	const loading = $derived(!hasNews && !(storiesLoaded && postsLoaded));
	const isNew = (item) =>
		NEW_KINDS.has(item.kind) && !seenAtLoad.has(item.id) && !seenNow.has(item.id);

	function pickOrder(id) {
		order = id;
		shown = PAGE;
	}

	function showLess(item) {
		recordSignal(item, WEIGHTS.showLess);
		hidden = new Set([...hidden, item.id]);
		learned += 1;
	}

	function save(item) {
		if (toggleSaved(item)) recordSignal(item, WEIGHTS.save);
	}

	// Taps teach the ranking what this member likes (counted in this browser). Buttons inside
	// an item (Save, Show less, quiz answers) aren't taps on the item.
	$effect(() => {
		if (!list) return;
		const onclick = (event) => {
			if (event.target.closest?.('button')) return;
			const row = event.target.closest?.('[data-feed-id]');
			if (row) recordTap(items.find((i) => i.id === row.dataset.feedId));
		};
		list.addEventListener('click', onclick);
		return () => list.removeEventListener('click', onclick);
	});

	// New dots: an item counts as seen once it has been on screen for a moment.
	$effect(() => {
		if (!list || typeof IntersectionObserver === 'undefined') return;
		visible.length;
		const timers = new Map();
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const id = entry.target.dataset.feedId;
					if (entry.isIntersecting && !timers.has(id)) {
						timers.set(
							id,
							setTimeout(() => {
								markSeen([id]);
								seenNow = new Set([...seenNow, id]);
							}, SEEN_AFTER_MS)
						);
					} else if (!entry.isIntersecting && timers.has(id)) {
						clearTimeout(timers.get(id));
						timers.delete(id);
					}
				}
			},
			{ threshold: 0.6 }
		);
		for (const row of list.querySelectorAll('[data-new="true"]')) observer.observe(row);
		return () => {
			observer.disconnect();
			timers.forEach(clearTimeout);
		};
	});
</script>

<div class="feed">
	<FeedColumn>
		<div class="feed__head">
			<h2 id="feed-title" class="feed__title">Feed</h2>
			<div class="feed__controls">
				<SegmentedControl
					options={ORDERS}
					active={order}
					onchange={pickOrder}
					size="small"
					label="Order the feed"
				/>
				<Button variant="outline" size="small" href="/saved">
					Saved{saved.items.length ? ` · ${saved.items.length}` : ''}
				</Button>
			</div>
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
					<li
						class="feed__item"
						data-feed-id={item.id}
						data-kind={item.kind}
						data-new={isNew(item)}
					>
						<FeedItem
							{item}
							isNew={isNew(item)}
							saved={isSaved(item.id)}
							onsave={save}
							onshowless={showLess}
						/>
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
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem 1rem;
		margin-bottom: 0.5rem;
	}
	.feed__controls {
		display: flex;
		align-items: center;
		gap: 0.5rem;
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
