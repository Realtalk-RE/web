<script>
	import BreakingBar from '#lib/home/BreakingBar.svelte';
	import ReminderList from '#lib/vault/ReminderList.svelte';
	import { reminders } from '#lib/vault/reminders.svelte.js';
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import YourMarket from '#lib/market/YourMarket.svelte';
	import CityRent from '#lib/market/CityRent.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import Toggle from '#lib/components/Toggle/Toggle.svelte';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { notify } from '#lib/toast/toast.svelte.js';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import JumpBack from '#lib/components/JumpBack/JumpBack.svelte';
	import MixedStream from './MixedStream.svelte';
	import LiveBar from '#lib/live/LiveBar.svelte';
	import LiveFeed from '#lib/live/LiveFeed.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { mergePosts, unseenPosts } from '#lib/live/live.js';
	import { addLive, live, LIVE_MS, watchLive } from '#lib/live/live.svelte.js';
	import FeedCard from './FeedCard.svelte';
	import {
		FEED_BANNERS,
		isCovered,
		layoutBanners,
		placedKinds,
		splitAtBanners
	} from './feedBanners.js';
	import {
		balanceEnds,
		buildColumns,
		foldColumns,
		hotMarkets,
		fedWatch,
		roughHeight,
		SITE_NEWS
	} from './feedChapters.js';
	import {
		card,
		calendarCard,
		btsCard,
		liveCard,
		factCard,
		propertyCard,
		siteCard
	} from './feedCards.js';
	import * as sources from './feedSources.js';
	import { getawayTile, promoTiles } from './promoTiles.js';
	import { loadRates } from '#lib/rates/rates.js';
	import { loadFedRate } from '#lib/news/fed.js';
	import { readMemberAnswers, readMemberCities } from '#lib/member.js';
	import { onMemberPulled } from '#lib/memberApi.js';
	import { readIntent } from '#lib/intent.js';
	import { recent, loadRecent, lessonOf, clearRecent } from './recent.svelte.js';
	import { hydrateProgress, isDone, lessonShare } from '#lib/learn/lesson/progress.svelte.js';
	import { subjectFor } from '#lib/learn/library.js';
	import { dealToFeeds, feedCountFor } from './feedLayout.js';
	import { mixFeed } from './feedMix.js';
	import { toolCardsFor } from './toolCards.js';
	import { FEEDS, prefs, loadPrefs, togglePref } from './feedPrefs.svelte.js';
	import { ALL_LINKED, linkSelection, linkedIndexes, scrollLinked } from './feedLink.js';
	import { feedLinks, loadFeedLinks, chooseFeedLink } from './feedLinkPrefs.svelte.js';
	import { listArticles } from '#lib/articles.js';
	import { ALL_EPISODES, listEpisodes } from '#lib/podcasts/data.js';
	import {
		listFeed,
		withReaction,
		setReaction,
		withRepost,
		setRepost,
		share,
		myAvatar,
		myAvatarSeed
	} from '#lib/forums/api.js';
	import { withMockPosts } from '#lib/forums/mockFeed.js';
	import NewPost from '#lib/forums/NewPost.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import FloatingAction from '#lib/components/FloatingAction/FloatingAction.svelte';
	import { topics } from '#lib/topics.js';
	import { storiesInMarket } from '#lib/market/feed.js';
	import { markets, listProfiles } from '#lib/market/markets.js';
	import { money } from '#lib/market/figures.js';

	const starters = [
		{ href: '/start', icon: 'home', kicker: 'First rental or tenth', title: 'Get started' },
		{ href: '/polls', icon: 'poll', kicker: 'Vote on real deals', title: 'Would you buy this?' },
		{
			href: '/map?compare=AUS',
			icon: 'map',
			kicker: 'On the map, side by side',
			title: 'Compare cities'
		}
	];

	const EPISODES_LOADED = 12;
	const FORUM_POSTS_LOADED = 40;
	const RENT_ROWS = 6;
	const YOUR_MARKET_HEIGHT = 520;
	const LIVE_HEIGHT = 560;

	let { title = 'Feed', topic = undefined, market = null } = $props();

	let allArticles = $state([]);
	let fetched = $state(false);
	let error = $state('');
	let episodes = $state([]);
	let forumPosts = $state([]);
	let changedPosts = $state({});
	let forumPending = $state(true);
	let episodesPending = $state(true);
	let profiles = $state({});
	let rates = $state(null);
	let interests = $state({ cities: [], strategies: [] });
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
		betterGuests: null,
		getaway: null,
		members: []
	});

	let viewWidth = $state(typeof window !== 'undefined' ? window.innerWidth : 0);
	const feedCount = $derived(feedCountFor(viewWidth));
	const sideBySide = $derived(feedCount > 1);
	const canLink = $derived(feedCount > 2);
	const allLinked = $derived(linkSelection(feedLinks.linked, feedCount).includes(ALL_LINKED));
	const linkedNow = $derived(
		canLink ? linkedIndexes(feedLinks.linked, feedCount) : feedCount > 1 ? [0, 1] : []
	);
	const marketColumn = $derived(feedCount > 1 ? 1 : 0);
	const liveColumn = $derived(!topic && feedCount > 2 ? feedCount - 1 : -1);
	const addedHeight = (index) =>
		index === marketColumn ? YOUR_MARKET_HEIGHT : index === liveColumn ? LIVE_HEIGHT : 0;
	const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	let dismissed = $state([]);
	const lessonProgress = (href) => {
		const lesson = lessonOf(href);
		if (!lesson) return undefined;
		if (lesson.topicId) return lessonShare(lesson.subjectId, lesson.topicId);
		const topics = subjectFor(lesson.subjectId)?.topics ?? [];
		if (!topics.length) return undefined;
		return topics.filter((t) => isDone(lesson.subjectId, t.id)).length / topics.length;
	};
	const starting = $derived(!recent.items.length && recent.firstVisit);
	const jumpItems = $derived(
		(starting ? starters : recent.items)
			.filter((i) => !dismissed.includes(i.href))
			.map((i) => ({ ...i, progress: lessonProgress(i.href) }))
	);
	let jumpShown = $state([]);
	let jumpTitle = $state('Jump back in');

	$effect(() => {
		if (!jumpItems.length) return;
		jumpShown = jumpItems;
		jumpTitle = starting ? 'Start here' : 'Jump back in';
	});

	let leaving = $state(false);
	let afterLeave = null;

	function hideRail(finish) {
		if (reducedMotion()) {
			finish();
			return;
		}
		afterLeave = finish;
		leaving = true;
	}

	function onRailHidden(event) {
		if (event.target !== event.currentTarget || event.propertyName !== 'grid-template-rows') return;
		if (!leaving) return;
		leaving = false;
		afterLeave?.();
		afterLeave = null;
	}

	function dismissJump(item) {
		const drop = () => (dismissed = [...dismissed, item.href]);
		if (jumpItems.some((i) => i.href !== item.href)) drop();
		else hideRail(drop);
	}

	const newsLabels = $derived(topics.filter((t) => prefs.news.includes(t.id)).map((t) => t.label));
	const pool = $derived(
		(topic
			? storiesInMarket(
					allArticles.filter((a) => a.topicLabel === topic.label),
					market
				)
			: allArticles.filter((a) => newsLabels.includes(a.topicLabel))
		).filter((a) => !topic || a.image)
	);
	const showsDetail = (id) => prefs.details.includes(id);

	const feedTopics = [{ id: 'all', label: 'For you', href: '/' }, ...topics];
	const customizeOptions = FEEDS.flatMap((feed) =>
		feed.options.map((option) => ({
			id: `${feed.id}:${option.id}`,
			label: feed.id === 'news' ? `${option.label} news` : option.label
		}))
	);
	const customizeSelected = $derived(
		FEEDS.flatMap((feed) => prefs[feed.id].map((id) => `${feed.id}:${id}`))
	);
	function toggleCustomize(key) {
		const [feedId, optionId] = key.split(':');
		togglePref(feedId, optionId);
	}

	const clerk = useClerkContext();
	const signedIn = $derived(!!clerk.auth?.userId);

	const latestPost = (post) => changedPosts[post.id] ?? post;

	const attachTools = [
		{ id: 'calc', label: 'Calculation', icon: 'calculator' },
		{ id: 'poll', label: 'Poll', icon: 'poll' },
		{ id: 'listing', label: 'Property', icon: 'home' }
	];
	let newPost = $state();
	let attached = $state([]);

	$effect(() => {
		if (!attached.length || !newPost) return;
		const tools = [...attached];
		attached = [];
		newPost.start({ tools });
	});

	const arrived = $derived(forumPending ? [] : unseenPosts(live.posts, forumPosts));

	function showArrived() {
		forumPosts = mergePosts(forumPosts, arrived);
	}

	const sendLive = (text) => newPost.quickPost(text);

	function addPosted(created) {
		addLive(created);
		forumPosts = [created, ...forumPosts];
		notify('Posted.', { icon: 'check', href: `/forums/${created.id}`, actionLabel: 'View' });
	}

	function replacePost(next) {
		changedPosts[next.id] = next;
	}

	async function interact(before, after, call) {
		if (!signedIn) {
			goto(signInHref());
			return;
		}
		replacePost(after);
		if (before.mock) return;
		try {
			await call();
		} catch (err) {
			replacePost(before);
			notify(err.message, { record: false });
		}
	}

	function toggleLike(p) {
		const kind = p.myReaction === 'like' ? '' : 'like';
		interact(p, withReaction(p, kind), () => setReaction(p.id, kind));
	}

	function toggleRepost(p) {
		interact(p, withRepost(p, !p.reposted), () => setRepost(p.id, !p.reposted));
	}

	async function sharePost(p) {
		const url = `${window.location.origin}/forums/${p.id}`;
		try {
			if (navigator.share) await navigator.share({ title: `${p.handle} on RealTalk`, url });
			else {
				await navigator.clipboard.writeText(url);
				notify('Link copied.', { icon: 'link' });
			}
		} catch {
			return;
		}
		if (signedIn) interact(p, { ...p, shares: p.shares + 1 }, () => share(p.id));
	}

	const rentFigures = $derived(
		markets
			.filter((m) => typeof profiles[m.code]?.median_rent === 'number')
			.slice(0, RENT_ROWS)
			.map((m) => ({ label: m.name, value: money(profiles[m.code].median_rent) }))
	);

	const fed = fedWatch();
	const SLIM = ['fed', 'textletter'];
	let fedRate = $state('');
	const bannerItems = $derived({
		fed: fed?.soon ? card('fed', { id: 'next', rate: fedRate, ...fed }) : null,
		textletter: card('textletter', { id: 'signup' })
	});
	const layout = $derived(
		layoutBanners(topic ? [] : FEED_BANNERS.filter(({ kind }) => bannerItems[kind]), feedCount)
	);
	const inFeed = (kind) => (placedKinds(layout).includes(kind) ? null : bannerItems[kind]);
	const feedsIn = (lane) => Array.from({ length: lane.span }, (_, i) => lane.start + i);
	const feedsInside = (lane) => feedsIn(lane).join(' ');
	const rowsIn = (lane) =>
		splitAtBanners(
			feedsIn(lane).map((index) => feeds[index]),
			lane.banners,
			roughHeight,
			feedsIn(lane).map(addedHeight)
		);
	const streamPending = $derived(!fetched || (!topic && (forumPending || episodesPending)));
	const mixed = $derived(topic ? mixFeed({ stories: pool }) : []);
	const columns = $derived.by(() => {
		if (topic) return [];
		const now = Date.now();
		const markets = hotMarkets(profiles, interests);
		return buildColumns({
			stories: pool.map((s) => card('story', s)),
			posts: showsDetail('forums') ? forumPosts.map((p) => card('post', p)) : [],
			videos: showsDetail('podcast') ? episodes.map((e) => card('video', e)) : [],
			tools: toolCardsFor(prefs.tools).map((t) => card('tool', t)),
			site: SITE_NEWS.map(siteCard),
			markets: markets.length
				? card('markets', { id: 'hot', markets, mine: interests.cities.length > 0 })
				: null,
			rents:
				showsDetail('rents') && rentFigures.length
					? card('rents', { id: 'rents', figures: rentFigures })
					: null,
			fed: inFeed('fed'),
			textletter: inFeed('textletter'),
			rates: showsDetail('rates') && rates ? card('rates', { id: 'today' }) : null,
			wins: server.wins.map((w) => card('win', w)),
			property: propertyCard(server.betterGuests, server.getaway) ?? getawayTile(),
			...promoTiles(now),
			fact: factCard(server.facts, interests.strategies, now),
			deal: server.deal ? card('deal', server.deal) : null,
			trending: server.trending ? card('trending', server.trending) : null,
			calendar: calendarCard(server.calendar, now),
			bts: btsCard(server.bts, now),
			members: server.members.length
				? card('members', { id: 'new', members: server.members })
				: null,
			quiz: server.quiz ? card('quiz', server.quiz) : null,
			xPosts: server.x.map((post) => card('x', post)),
			shorts: server.shorts.length
				? card('shorts', { id: server.shorts[0].id, shorts: server.shorts.slice(0, 4) })
				: null,
			live: liveCard(server.live, now),
			ad: card('ad', { id: 'better-guests' }),
			interests,
			now
		});
	});
	const feeds = $derived(
		topic ? dealToFeeds(mixed, feedCount) : balanceEnds(foldColumns(columns, feedCount))
	);

	function loadArticles() {
		fetched = false;
		error = '';
		listArticles()
			.then((list) => (allArticles = list))
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load articles.'))
			.finally(() => (fetched = true));
	}

	function loadInterests() {
		const answers = readMemberAnswers();
		const intentCity = readIntent()?.city;
		interests = {
			strategies: answers.strategies ?? [],
			cities: [...readMemberCities(), ...(intentCity ? [intentCity] : [])]
		};
	}

	function loadExtras() {
		loadInterests();
		loadRates()
			.then((r) => (rates = r))
			.catch(() => (rates = null));
		if (fed?.soon) loadFedRate().then((range) => (fedRate = range));
		const set = (key) => (value) => (server[key] = value ?? server[key]);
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
		sources.listNewMembers().then(set('members'));
	}

	function loadForums() {
		return listFeed({ limit: FORUM_POSTS_LOADED })
			.catch(() => [])
			.then((posts) => (forumPosts = withMockPosts(posts)))
			.finally(() => (forumPending = false));
	}

	$effect(() => {
		hydrateProgress();
		loadRecent();
		loadPrefs();
		loadFeedLinks();
		loadArticles();
		listEpisodes(ALL_EPISODES, EPISODES_LOADED)
			.then((found) => (episodes = found.filter((episode) => episode.image)))
			.catch(() => (episodes = []))
			.finally(() => (episodesPending = false));
		listProfiles().then((found) => (profiles = found));
		loadForums();
		if (!topic) loadExtras();
	});

	$effect(() => onMemberPulled(loadInterests));
	$effect(() => (topic ? undefined : watchLive(LIVE_MS)));
</script>

<svelte:window bind:innerWidth={viewWidth} />

{#snippet scrollTogether()}
	<Toggle
		title="Scroll together"
		checked={allLinked}
		onchange={() => chooseFeedLink(ALL_LINKED, feedCount)}
	/>
{/snippet}

{#snippet stream(items, index, first, last)}
	{#if !topic && first && index === marketColumn}
		<div class="feed__market">
			<CityRent />
			<YourMarket />
		</div>
	{/if}
	{#if first && index === liveColumn}
		<div class="feed__live"><LiveFeed onsend={sendLive} /></div>
	{/if}
	{#if items.length || last || streamPending}
		<MixedStream
			{items}
			pending={streamPending}
			{error}
			fill={!last}
			endnote={last}
			onretry={loadArticles}
			{latestPost}
			onlike={toggleLike}
			onrepost={toggleRepost}
			onshare={sharePost}
		/>
	{/if}
{/snippet}

<main class="feed">
	<div class="feed__frame">
		{#if !topic}
			<h1 class="feed__sr-title">{title}</h1>
			<BreakingBar />
			{#if liveColumn < 0}<LiveBar onsend={sendLive} />{/if}
			{#if reminders.all.length}
				<div class="feed__reminders"><ReminderList heading="Your reminders" limit={3} /></div>
			{/if}
		{/if}
		{#if !topic && jumpItems.length}
			<div class="feed__jump" class:feed__jump--leaving={leaving} ontransitionend={onRailHidden}>
				<div class="feed__jump-body">
					<JumpBack
						title={jumpTitle}
						items={jumpShown}
						ondismiss={dismissJump}
						onclear={() => hideRail(clearRecent)}
					/>
				</div>
			</div>
		{/if}
		{#if topic}
			<header class="feed__head">
				<SectionHead {title} level={1} size="display" />
				<TopicRail variant="nav" topics={feedTopics} active={topic.id} label="" />
			</header>
		{/if}

		{#if topic && showsDetail('rates')}
			<section class="feed__span" aria-label="Across all feeds">
				<RatesBand />
			</section>
		{/if}

		{#if !topic}
			<PostComposer
				avatarSrc={myAvatar(clerk.user)}
				avatarSeed={myAvatarSeed(clerk.user)}
				placeholder="Add a post"
				attachments={attachTools}
				bind:attached
				onpost={() => newPost.start()}
				onopen={() => newPost.start()}
			/>
		{/if}

		{#if !topic}
			<div class="feed__bar">
				<div class="feed__topics">
					<TopicRail variant="nav" topics={feedTopics} active="all" label="" />
				</div>
				<div class="feed__tools">
					{#if canLink}{@render scrollTogether()}{/if}
					<SortMenu
						size="body"
						label="Customize your feed"
						options={customizeOptions}
						selected={customizeSelected}
						summary="Customize"
						align="end"
						onchange={toggleCustomize}
					/>
				</div>
			</div>
		{:else if canLink}
			<div class="feed__bar">
				<div class="feed__tools">{@render scrollTogether()}</div>
			</div>
		{/if}

		{#if !topic && arrived.length}
			<div class="feed__arrived">
				<Button variant="primary" size="compact" onclick={showArrived}>
					Show {arrived.length} new {arrived.length === 1 ? 'post' : 'posts'}
				</Button>
			</div>
		{/if}

		<div
			class="feed__columns"
			class:feed__columns--apart={sideBySide}
			data-feeds={feedCount}
			style:--feed-count={feedCount}
			use:scrollLinked={linkedNow}
		>
			{#each layout.top as banner (banner.kind)}
				<div
					class="feed__banner"
					class:feed__banner--fed={banner.kind === 'fed'}
					class:feed__banner--slim={SLIM.includes(banner.kind)}
					style:grid-column="{banner.start + 1} / span {banner.span}"
				>
					<FeedCard item={bannerItems[banner.kind]} />
				</div>
			{/each}
			{#each layout.lanes as lane (lane.start)}
				{@const beside = layout.top.length > 0 && !isCovered(layout.top, lane)}
				{#if lane.banners.length}
					{@const rows = rowsIn(lane)}
					{@const firstFeeds = rows.findIndex((row) => row.feeds)}
					<div
						class="feed__lane"
						class:feed__lane--beside={beside}
						style:grid-column="{lane.start + 1} / span {lane.span}"
						style:--lane-span={lane.span}
						data-feeds-inside={feedsInside(lane)}
					>
						{#each rows as row, at (at)}
							{#if row.banner}
								<div
									class="feed__banner"
									class:feed__banner--fed={row.banner.kind === 'fed'}
									class:feed__banner--slim={SLIM.includes(row.banner.kind)}
								>
									<FeedCard item={bannerItems[row.banner.kind]} />
								</div>
							{:else}
								<div class="feed__row">
									{#each row.feeds as items, offset (offset)}
										{@const index = lane.start + offset}
										{@const first = at === firstFeeds}
										{@const last = at === rows.length - 1}
										<section
											class="feed__col"
											class:feed__col--cut={!last}
											id={first ? `feed-${index}` : undefined}
											aria-label={`Feed ${index + 1}${first ? '' : ', continued'}`}
										>
											{@render stream(items, index, first, last)}
										</section>
									{/each}
								</div>
							{/if}
						{/each}
					</div>
				{:else}
					<section
						class="feed__col"
						class:feed__col--beside={beside}
						style:grid-column={lane.start + 1}
						data-feeds-inside={lane.start}
						id="feed-{lane.start}"
						aria-label={`Feed ${lane.start + 1}`}
					>
						{@render stream(feeds[lane.start], lane.start, true, true)}
					</section>
				{/if}
			{/each}
		</div>
	</div>
</main>

{#if !topic}
	<NewPost bind:this={newPost} onposted={addPosted} />
	<FloatingAction label="Add a post" onclick={() => newPost.start()} />
{/if}

<style>
	.feed {
		display: flex;
		min-width: 0;
		max-width: 100%;
		flex: 1 1 auto;
		flex-direction: column;
		min-height: 0;
		margin: 0 auto;
		padding: 0;
		box-sizing: border-box;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.feed__frame {
		display: flex;
		min-width: 0;
		flex: 1 1 auto;
		flex-direction: column;
		min-height: 0;
		background: var(--rt-paper);
	}
	.feed__reminders {
		padding: var(--rt-space-4) var(--rt-gutter) 0;
	}
	.feed__sr-title {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.feed__head {
		padding: var(--rt-space-4) var(--rt-gutter) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__head :global(.rt-section-head) {
		padding-bottom: var(--rt-space-2);
	}
	.feed__jump {
		display: grid;
		grid-template-rows: 1fr;
		padding: var(--rt-space-4) 0 var(--rt-space-3) var(--rt-gutter);
		transition:
			grid-template-rows var(--rt-motion-slow) var(--rt-motion-ease),
			padding var(--rt-motion-slow) var(--rt-motion-ease),
			opacity var(--rt-motion) var(--rt-motion-ease-out);
	}
	.feed__jump-body {
		min-width: 0;
		min-height: 0;
	}
	.feed__jump.feed__jump--leaving {
		grid-template-rows: 0fr;
		padding-block: 0;
		opacity: 0;
	}
	.feed__jump--leaving .feed__jump-body {
		overflow: hidden;
	}
	.feed__market {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		padding: var(--rt-space-5) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__live {
		box-sizing: border-box;
		height: 35rem;
		padding: var(--rt-space-5) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__arrived {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-3) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__span {
		padding: var(--rt-space-3) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__span:not(:has(*)) {
		display: none;
	}
	.feed__bar {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-2) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__topics {
		flex: 1 1 auto;
		min-width: 0;
		overflow-x: auto;
		scrollbar-width: none;
	}
	.feed__tools {
		display: flex;
		flex: none;
		align-items: center;
		gap: var(--rt-space-3);
		margin-inline-start: auto;
	}
	.feed__columns {
		display: grid;
		grid-template-columns: repeat(var(--feed-count, 1), minmax(0, 1fr));
		gap: 0;
		min-width: 0;
	}
	.feed__col {
		min-width: 0;
		padding: 0 var(--rt-gutter) var(--rt-space-5);
		box-sizing: border-box;
		background: var(--rt-paper);
	}
	.feed__columns--apart {
		--feed-view: calc(100dvh - var(--rail-top, 0px));

		grid-template-rows: auto var(--feed-view);
	}
	.feed__columns--apart > .feed__col,
	.feed__lane {
		grid-row: 2;
		height: var(--feed-view);
		overflow-y: auto;
	}
	.feed__lane {
		min-width: 0;
		background: var(--rt-paper);
	}
	.feed__row {
		display: grid;
		grid-template-columns: repeat(var(--lane-span), minmax(0, 1fr));
	}
	.feed__col--cut {
		display: flex;
		flex-direction: column;
		padding-bottom: 0;
	}
	.feed__row + .feed__banner {
		border-top: 1px solid var(--rt-line);
	}
	.feed__columns--apart > .feed__col--beside,
	.feed__lane--beside {
		position: sticky;
		top: var(--rail-top, 0px);
		grid-row: 1 / span 2;
	}
	.feed__banner {
		grid-row: 1;
		min-width: 0;
		padding: var(--rt-space-5) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__banner--slim {
		padding-block: var(--rt-space-3);
	}
	.feed__banner--fed :global(.rt-feed-banner) {
		--rt-ink: var(--rt-gold-5);
		--rt-ink-2: var(--rt-gold-4);
		--rt-line: var(--rt-gold-3);
		--rt-paper: var(--rt-gold-1);
	}
	.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__card) {
		--rt-feed-banner-pad: var(--rt-space-4);
		--rt-feed-banner-art: var(--rt-space-8);

		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		column-gap: var(--rt-space-6);
		row-gap: var(--rt-space-2);
		min-height: 0;
	}
	.feed__banner--fed :global(.rt-feed-banner .rt-feed-banner__card) {
		background: linear-gradient(120deg, var(--rt-gold-1), var(--rt-gold-2));
	}
	.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__lines) {
		width: 30%;
		height: 100%;
		mask-image: none;
	}
	.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__title) {
		min-height: 0;
		font-size: var(--rt-h4-size);
		line-height: var(--rt-h4-line);
	}
	.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__stats) {
		grid-column: 2;
		grid-row: 1 / span 2;
		gap: var(--rt-space-5);
		padding-right: calc(var(--rt-feed-banner-art) + var(--rt-space-4));
	}
	.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__stats dt) {
		font-size: var(--rt-caption-size);
		line-height: var(--rt-caption-line);
	}
	.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__stats dd) {
		font-size: var(--rt-h5-size);
		line-height: var(--rt-h5-line);
	}
	.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__actions) {
		grid-column: 1;
		gap: var(--rt-space-3);
	}
	.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__actions .rt-button),
	.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__link) {
		font-size: var(--rt-paragraph-small-size);
	}
	@container (max-width: 30rem) {
		.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__card) {
			grid-template-columns: 1fr;
		}
		.feed__banner--slim :global(.rt-feed-banner .rt-feed-banner__stats) {
			grid-column: 1;
			grid-row: auto;
			padding-right: 0;
		}
	}
	.feed__columns > .feed__banner + .feed__banner,
	.feed__columns > .feed__lane + .feed__col,
	.feed__columns > .feed__col + .feed__lane,
	.feed__columns > .feed__lane + .feed__lane {
		border-inline-start: 1px solid var(--rt-line);
	}
	.feed__col + .feed__col {
		border-inline-start: 1px solid var(--rt-line);
	}
	@media (max-width: 767px) {
		.feed__frame {
			background: none;
		}
		.feed__jump {
			display: none;
		}
	}
</style>
