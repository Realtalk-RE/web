<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import BreakingBar from '#lib/home/BreakingBar.svelte';
	import ReminderList from '#lib/vault/ReminderList.svelte';
	import { reminders } from '#lib/vault/reminders.svelte.js';
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import YourMarket from '#lib/market/YourMarket.svelte';
	import CityRent from '#lib/market/CityRent.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import Toggle from '#lib/components/Toggle/Toggle.svelte';
	import { tick, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { notify } from '#lib/toast/toast.svelte.js';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import JumpBack from '#lib/components/JumpBack/JumpBack.svelte';
	import MixedStream from './MixedStream.svelte';
	import LiveBar from '#lib/live/LiveBar.svelte';
	import LiveFeed from '#lib/live/LiveFeed.svelte';
	import { addLive, dropLive, live, LIVE_MS, watchLive } from '#lib/live/live.svelte.js';
	import FeedCard from './FeedCard.svelte';
	import FeedThread from './FeedThread.svelte';
	import NewPostsPill from '#lib/components/NewPostsPill/NewPostsPill.svelte';
	import { alerts, clearAlerts } from '#lib/forums/alerts.svelte.js';
	import { trendingTopic, withFollowed } from '#lib/forums/wall.js';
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
		leadWith,
		leadsOf,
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
		conceptCards,
		factCard,
		propertyCard,
		siteCard,
		makeoverCard
	} from './feedCards.js';
	import * as sources from './feedSources.js';
	import { getawayTile, promoTiles } from './promoTiles.js';
	import { loadRates } from '#lib/rates/rates.js';
	import { loadFedRate } from '#lib/news/fed.js';
	import { readMemberAnswers, readMemberCities } from '#lib/member.js';
	import { onMemberPulled } from '#lib/memberApi.js';
	import { readIntent } from '#lib/intent.js';
	import { isNewVisitor, markExplored } from './lastPlace.js';
	import { dealToFeeds, feedCountFor } from './feedLayout.js';
	import { mixFeed } from './feedMix.js';
	import { loadSaved } from './saved.svelte.js';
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
	import { arrivals, watchArrivals } from './arrivals.svelte.js';
	import { CITIES_A_REQUEST, citiesToday, marketCards } from './marketCards.js';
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
	const MOST_NEW_ON_TOP = 5;
	const TOP_WAIT_MS = 1500;
	const openedAt = Date.now();
	const YOUR_MARKET_HEIGHT = 520;
	const LIVE_HEIGHT = 560;

	let { title = 'Feed', topic = undefined, market = null } = $props();

	let allArticles = $state([]);
	let fetched = $state(false);
	let error = $state('');
	let episodes = $state([]);
	let latestPosts = $state([]);
	let followedPosts = $state([]);
	const forumPosts = $derived(withFollowed(latestPosts, followedPosts));
	let newIds = $state([]);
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
		creators: [],
		concepts: [],
		shorts: [],
		wins: [],
		deal: null,
		quiz: null,
		facts: [],
		betterGuests: null,
		getaway: null,
		makeover: null,
		cities: [],
		employers: [],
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
	let newVisitor = $state(false);
	const startItems = $derived(
		newVisitor ? starters.filter((i) => !dismissed.includes(i.href)) : []
	);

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

	function clearStarters() {
		newVisitor = false;
		markExplored();
	}

	function dismissStarter(item) {
		const drop = () => (dismissed = [...dismissed, item.href]);
		if (startItems.some((i) => i.href !== item.href)) drop();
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

	const customizeMenu = $derived({
		label: 'Customize your feed',
		options: customizeOptions,
		selected: customizeSelected,
		onchange: toggleCustomize
	});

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

	const sendLive = (text) => newPost.quickPost(text);

	let opened = $state.raw({});
	const thread = $derived(page.state.thread ?? null);
	const threadFeed = $derived(thread ? Math.min(thread.feed, feedCount - 1) : -1);
	const threadSeed = $derived.by(() => {
		if (!thread) return null;
		const known = opened[thread.id] ?? forumPosts.find((post) => post.id === thread.id);
		return known ? latestPost(known) : null;
	});
	const reading = $derived(!!thread && !sideBySide);
	let feedScroll = 0;
	let feedTitle = '';

	async function openPost(post, feed) {
		if (!thread) {
			feedScroll = window.scrollY;
			feedTitle = document.title;
		}
		opened = { ...opened, [post.id]: post };
		await goto(post.mock ? page.url.href : `/forums/${post.id}`, {
			shallow: true,
			state: { thread: { id: post.id, feed } }
		});
		if (!sideBySide) {
			await tick();
			window.scrollTo(0, 0);
		}
	}

	const openReply = (post) => openPost(post, threadFeed);
	const closeThread = () => history.back();

	let wasReading = false;
	let wasOpen = false;
	$effect(() => {
		const open = !!thread;
		const now = reading;
		if (wasOpen && !open && feedTitle) document.title = feedTitle;
		if (wasReading && !open) tick().then(() => window.scrollTo(0, feedScroll));
		wasOpen = open;
		wasReading = now;
	});

	function dropPost(id) {
		latestPosts = latestPosts.filter((post) => post.id !== id);
		followedPosts = followedPosts.filter((post) => post.id !== id);
		dropLive(id);
	}

	function addPosted(created) {
		addLive(created);
		latestPosts = [created, ...latestPosts];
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
		fed: fed ? card('fed', { id: 'next', rate: fedRate, ...fed }) : null,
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
		const talk = showsDetail('forums')
			? forumPosts.filter((post) => !newIds.includes(post.id))
			: [];
		const hot = trendingTopic(talk, now);
		return buildColumns({
			stories: pool.map((s) => card('story', s)),
			posts: talk.map((p) => card('post', p)),
			topic: hot ? { ...card('post', hot), trending: true, lead: true } : null,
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
			...marketCards(server.cities, server.employers),
			makeover: makeoverCard(server.makeover),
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
			creators: showsDetail('creators') ? server.creators.map((post) => card('creator', post)) : [],
			concepts: showsDetail('concepts') ? conceptCards(server.concepts, now) : [],
			shorts: server.shorts.length
				? card('shorts', { id: server.shorts[0].id, shorts: server.shorts.slice(0, 4) })
				: null,
			live: liveCard(server.live, now),
			ad: card('ad', { id: 'better-guests' }),
			interests,
			now
		});
	});
	const newCards = $derived(
		showsDetail('forums')
			? forumPosts
					.filter((post) => newIds.includes(post.id))
					.map((post) => ({ ...card('post', post), lead: true }))
			: []
	);
	const feeds = $derived(
		topic
			? dealToFeeds(mixed, feedCount)
			: leadWith(newCards, balanceEnds(foldColumns(columns, feedCount)))
	);

	const showsPosts = $derived(!topic && showsDetail('forums'));
	const justPosted = $derived.by(() => {
		if (!showsPosts) return [];
		const known = new Set(forumPosts.map((post) => post.id));
		return live.posts.filter(
			(post) =>
				!post.mock && !post.mine && !known.has(post.id) && Date.parse(post.createdAt) > openedAt
		);
	});
	const arrived = $derived(showsPosts ? [...justPosted, ...arrivals.posts] : []);
	const waitingIds = $derived([
		...new Set([...alerts.posts.map((n) => n.id), ...arrived.map((post) => post.id)])
	]);
	const newPosters = $derived([
		...new Map(
			[
				...arrived.map((post) => ({ handle: post.handle, avatarSrc: post.avatarSrc })),
				...alerts.posts.map((n) => ({ handle: n.actorHandle, avatarSrc: n.actorAvatar }))
			]
				.reverse()
				.map((person) => [person.handle, person])
		).values()
	]);
	const pillText = $derived(
		waitingIds.length === 1 ? 'Show 1 post' : `Show ${waitingIds.length} posts`
	);
	const newPostsLabel = $derived(
		!alerts.posts.length
			? pillText
			: alerts.posts.length === 1
				? `${pillText}, 1 new post from ${alerts.posts[0].actorHandle}`
				: `${pillText}, ${alerts.posts.length} new posts from people you follow`
	);
	let revealing = $state(false);

	async function scrollFeedsToTop() {
		const feedsInside = [...document.querySelectorAll('[data-feeds-inside]')];
		const behavior = reducedMotion() ? 'auto' : 'smooth';
		for (const el of [window, ...feedsInside]) el.scrollTo({ top: 0, behavior });
		const giveUpAt = performance.now() + TOP_WAIT_MS;
		const atTop = () => window.scrollY < 1 && feedsInside.every((el) => el.scrollTop < 1);
		while (!atTop() && performance.now() < giveUpAt)
			await new Promise((resolve) => requestAnimationFrame(resolve));
	}

	async function showNewPosts() {
		if (revealing) return;
		revealing = true;
		try {
			const fromFollowed = alerts.posts.slice(0, MOST_NEW_ON_TOP).map((n) => n.id);
			const fresh = arrived;
			await Promise.all([
				scrollFeedsToTop(),
				fromFollowed.length && showsPosts ? loadFollowed() : null
			]);
			const freshIds = new Set(fresh.map((post) => post.id));
			latestPosts = [...fresh, ...latestPosts.filter((post) => !freshIds.has(post.id))];
			arrivals.posts = arrivals.posts.filter((post) => !freshIds.has(post.id));
			const found = [...fromFollowed, ...freshIds].filter((id) =>
				forumPosts.some((post) => post.id === id)
			);
			if (!showsPosts || !found.length) {
				goto('/me/notifications');
				return;
			}
			newIds = [...new Set([...found, ...newIds])];
			if (fromFollowed.length) clearAlerts().catch(() => {});
			await tick();
			await scrollFeedsToTop();
		} finally {
			revealing = false;
		}
	}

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
		if (fed) loadFedRate().then((range) => (fedRate = range));
		const set = (key) => (value) => (server[key] = value ?? server[key]);
		sources.loadTrending().then(set('trending'));
		sources.loadBehindTheShine().then(set('bts'));
		sources.loadCalendar().then(set('calendar'));
		sources.loadLiveEvents().then(set('live'));
		sources.loadXPosts().then(set('x'));
		sources.loadCreatorPosts().then(set('creators'));
		sources.loadConcepts().then(set('concepts'));
		sources.loadShorts().then(set('shorts'));
		sources.loadMemberWins().then(set('wins'));
		sources.loadDealOfTheWeek().then(set('deal'));
		sources.loadQuiz().then(set('quiz'));
		sources.loadFacts().then(set('facts'));
		sources.loadBetterGuests().then(set('betterGuests'));
		sources.loadGetawayPick().then(set('getaway'));
		sources.loadMakeover().then(set('makeover'));
		sources
			.loadMarketSnapshots(citiesToday(untrack(() => interests)), CITIES_A_REQUEST)
			.then(set('cities'));
		sources.loadEmployers().then(set('employers'));
		sources.listNewMembers().then(set('members'));
	}

	function loadFollowed() {
		return listFeed({ limit: FORUM_POSTS_LOADED, following: true })
			.then((posts) => (followedPosts = posts))
			.catch(() => {});
	}

	function loadForums() {
		return listFeed({ limit: FORUM_POSTS_LOADED })
			.catch(() => [])
			.then((posts) => (latestPosts = withMockPosts(posts)))
			.finally(() => (forumPending = false));
	}

	$effect(() => {
		newVisitor = isNewVisitor();
		loadPrefs();
		loadSaved();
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

	$effect(() => {
		if (topic) return;
		if (!signedIn) {
			followedPosts = [];
			return;
		}
		loadFollowed();
	});

	$effect(() => onMemberPulled(loadInterests));
	$effect(() => (topic ? undefined : watchLive(LIVE_MS)));
	$effect(() => (topic ? undefined : watchArrivals()));
</script>

<svelte:window bind:innerWidth={viewWidth} />

{#snippet scrollTogether()}
	<Toggle
		title="Scroll together"
		checked={allLinked}
		onchange={() => chooseFeedLink(ALL_LINKED, feedCount)}
	/>
{/snippet}

{#snippet mix(items, index, last, options)}
	<MixedStream
		{items}
		{error}
		fill={!last}
		onretry={loadArticles}
		onopen={(post) => openPost(post, index)}
		{latestPost}
		expected={topic ? ['story', 'story'] : undefined}
		onlike={toggleLike}
		onrepost={toggleRepost}
		onshare={sharePost}
		{...options}
	/>
{/snippet}

{#snippet stream(items, index, first, last)}
	{@const leads = !topic && !sideBySide && first ? leadsOf(items) : []}
	{@const rest = items.slice(leads.length)}
	{#if !topic && !sideBySide && first && (leads.length || forumPending)}
		{@render mix(leads, index, true, {
			lead: true,
			pending: forumPending,
			error: '',
			endnote: false
		})}
	{/if}
	{#if !topic && first && index === marketColumn}
		<div class="feed__market">
			<CityRent />
			<YourMarket />
		</div>
	{/if}
	{#if first && index === liveColumn}
		<div class="feed__live">
			<LiveFeed onsend={sendLive} onopen={(post) => openPost(post, index)} />
		</div>
	{/if}
	{#if rest.length || last || streamPending}
		{@render mix(rest, index, last, { pending: streamPending, endnote: last })}
	{/if}
{/snippet}

{#snippet openThread(scrollable)}
	<FeedThread
		id={thread.id}
		seed={threadSeed}
		{scrollable}
		onopen={openReply}
		onback={closeThread}
		onchange={replacePost}
		ondeleted={dropPost}
	/>
{/snippet}

<main class="feed">
	{#if reading}
		<div class="feed__reading">{@render openThread(false)}</div>
	{/if}
	<div class="feed__frame" class:feed__frame--away={reading}>
		{#if !topic}
			<h1 class="feed__sr-title">{title}</h1>
			<BreakingBar />
			{#if liveColumn < 0}<LiveBar
					onsend={sendLive}
					onopen={(post) => openPost(post, feedCount - 1)}
				/>{/if}
			{#if reminders.all.length}
				<div class="feed__reminders"><ReminderList heading="Your reminders" limit={3} /></div>
			{/if}
		{/if}
		{#if !topic && startItems.length}
			<div class="feed__start" class:feed__start--leaving={leaving} ontransitionend={onRailHidden}>
				<div class="feed__start-body">
					<JumpBack
						title="Start here"
						items={startItems}
						ondismiss={dismissStarter}
						onclear={() => hideRail(clearStarters)}
					/>
				</div>
			</div>
		{/if}
		{#if topic}
			<header class="feed__head">
				<SectionHead {title} level={1} size="display" />
				<div class="feed__menu">
					<SubMenu items={feedTopics} active={topic.id} label="Feed" />
				</div>
			</header>
		{/if}

		{#if topic && showsDetail('rates')}
			<section class="feed__span" aria-label="Across all feeds">
				<RatesBand />
			</section>
		{/if}

		{#if !topic}
			<div class="feed__compose">
				<PostComposer
					avatarSrc={myAvatar(clerk.user)}
					avatarSeed={myAvatarSeed(clerk.user)}
					placeholder="Add a post"
					attachments={attachTools}
					bind:attached
					onpost={() => newPost.start()}
					onopen={() => newPost.start()}
				/>
			</div>
		{/if}

		{#if !topic}
			<div class="feed__bar">
				<div class="feed__topics">
					<SubMenu items={feedTopics} active="all" label="Feed" extra={customizeMenu} />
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

		{#if !topic && !thread && !revealing && waitingIds.length}
			<div class="feed__new">
				<NewPostsPill
					people={newPosters}
					label={newPostsLabel}
					text={pillText}
					onclick={showNewPosts}
				/>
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
						class:feed__lane--start-covered={lane.span > 1 && threadFeed === lane.start}
						class:feed__lane--end-covered={lane.span > 1 &&
							threadFeed === lane.start + lane.span - 1}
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
											class:feed__col--first={index === 0}
											class:feed__col--last={index === feedCount - 1}
											inert={sideBySide && threadFeed === index}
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
						class:feed__col--first={lane.start === 0}
						class:feed__col--last={lane.start === feedCount - 1}
						inert={sideBySide && threadFeed === lane.start}
						style:grid-column={lane.start + 1}
						data-feeds-inside={lane.start}
						id="feed-{lane.start}"
						aria-label={`Feed ${lane.start + 1}`}
					>
						{@render stream(feeds[lane.start], lane.start, true, true)}
					</section>
				{/if}
			{/each}
			{#if thread && sideBySide}
				<div
					class="feed__thread"
					class:feed__col--first={threadFeed === 0}
					class:feed__col--last={threadFeed === feedCount - 1}
					style:grid-column={threadFeed + 1}
				>
					{@render openThread(true)}
				</div>
			{/if}
		</div>
	</div>
</main>

{#if !topic}
	<NewPost bind:this={newPost} onposted={addPosted} />
	{#if !reading}
		<div class="feed__float feed__float--phone">
			<FloatingAction label="Add a post" onclick={() => newPost.start()} />
		</div>
		<div class="feed__float feed__float--wide">
			<PostComposer
				floating
				avatarSrc={myAvatar(clerk.user)}
				avatarSeed={myAvatarSeed(clerk.user)}
				placeholder="Something on your mind?"
				onpost={() => newPost.start()}
				onopen={() => newPost.start()}
			/>
		</div>
	{/if}
{/if}

<style>
	.feed {
		--feed-edge: var(--rt-gutter);
		--feed-inset: var(--rt-gutter);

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
		padding: var(--rt-space-4) var(--feed-edge) 0;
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
		padding: var(--rt-space-4) var(--feed-edge) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__head :global(.rt-section-head) {
		padding-bottom: var(--rt-space-2);
	}
	.feed__start {
		display: grid;
		grid-template-rows: 1fr;
		padding: var(--rt-space-3) 0 var(--rt-space-2) var(--feed-edge);
		transition:
			grid-template-rows var(--rt-motion-slow) var(--rt-motion-ease),
			padding var(--rt-motion-slow) var(--rt-motion-ease),
			opacity var(--rt-motion) var(--rt-motion-ease-out);
	}
	.feed__start-body {
		min-width: 0;
		min-height: 0;
	}
	.feed__start.feed__start--leaving {
		grid-template-rows: 0fr;
		padding-block: 0;
		opacity: 0;
	}
	.feed__start--leaving .feed__start-body {
		overflow: hidden;
	}
	.feed__market {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding-block: var(--rt-space-4);
		padding-inline: var(--rt-container-inset, var(--rt-space-4));
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__live {
		box-sizing: border-box;
		height: 35rem;
		padding-block: var(--rt-space-4);
		padding-inline: var(--rt-container-inset, var(--rt-space-4));
		border-bottom: 1px solid var(--rt-line);
	}

	.feed__span {
		padding: var(--rt-space-3) var(--feed-edge);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__span:not(:has(*)) {
		display: none;
	}
	.feed__bar {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-1) var(--feed-edge);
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
	.feed__tools :global(.rt-toggle) {
		align-items: center;
	}
	.feed__tools :global(.rt-toggle__hit) {
		margin-block: calc(var(--rt-space-2) * -1);
	}
	.feed__columns {
		display: grid;
		grid-template-columns: repeat(var(--feed-count, 1), minmax(0, 1fr));
		gap: 0;
		min-width: 0;
	}
	.feed__col {
		min-width: 0;
		padding-bottom: var(--rt-space-5);
		box-sizing: border-box;
		background: var(--rt-paper);
	}
	.feed__col--first {
		--rt-container-inset: var(--feed-inset) var(--rt-space-4);
	}
	.feed__col--last {
		--rt-container-inset: var(--rt-space-4) var(--feed-inset);
	}
	.feed__col--first.feed__col--last {
		--rt-container-inset: var(--feed-inset);
	}
	.feed__frame--away {
		display: none;
	}
	.feed__reading {
		--rt-feed-column-top: var(--rail-top, 0px);

		padding-bottom: var(--rt-space-7);
		background: var(--rt-paper);
	}
	.feed__thread {
		position: relative;
		z-index: var(--rt-z-raised);
		grid-row: 2;
		min-width: 0;
		height: var(--feed-view);
		background: var(--rt-paper);
	}
	.feed__thread > :global(.rt-feed-column--scrollable) {
		scrollbar-gutter: auto;
	}
	.feed__thread:not(.feed__col--first) {
		border-inline-start: 1px solid var(--rt-line);
	}
	.feed__thread:not(.feed__col--last) {
		margin-inline-end: -1px;
		border-inline-end: 1px solid var(--rt-line);
	}
	.feed__lane--start-covered .feed__banner {
		margin-inline-start: calc(100% / var(--lane-span));
	}
	.feed__lane--end-covered .feed__banner {
		margin-inline-end: calc(100% / var(--lane-span));
	}
	.feed__new {
		position: sticky;
		top: calc(var(--header-bottom, 0px) + var(--rt-space-6));
		z-index: var(--rt-z-sticky);
		display: flex;
		align-items: center;
		justify-content: center;
		height: 0;
		pointer-events: none;
	}
	.feed__new > :global(*) {
		margin-bottom: var(--rt-space-3);
		pointer-events: auto;
	}
	.feed__topics :global(.rt-sub-menu),
	.feed__menu :global(.rt-sub-menu) {
		display: flex;
	}
	@media (min-width: 768px) {
		.feed__topics :global(.rt-sub-menu__filter),
		.feed__menu :global(.rt-sub-menu__filter) {
			display: none;
		}
	}
	.feed__new :global(.rt-button) {
		border-radius: var(--rt-radius-pill);
		corner-shape: round;
	}
	.feed__compose > :global(.rt-post-composer) {
		--rt-container-inset: var(--rt-gutter);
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
		padding: var(--rt-space-3) var(--rt-gutter);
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
	.feed__float--wide {
		display: none;
	}
	@media (min-width: 768px) {
		.feed {
			--feed-edge: 0px;
			--feed-inset: var(--rt-space-4);

			width: 100%;
			max-width: var(--rt-width-max);
			padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-8);
		}
		.feed__columns {
			overflow: clip;
			border: 1px solid var(--rt-line);
			border-radius: var(--rt-radius-squircle-24);
			corner-shape: var(--rt-corner-shape);
		}
		.feed__bar {
			border-bottom: 0;
			padding-bottom: var(--rt-space-3);
		}
		.feed__compose,
		.feed__float--phone {
			display: none;
		}
		.feed__float--wide {
			display: contents;
		}
	}
	@media (max-width: 767px) {
		.feed__frame {
			background: none;
		}
		.feed__start,
		.feed__tools {
			display: none;
		}
		.feed__bar,
		.feed__head {
			--rt-bleed: var(--feed-edge);
		}
		.feed__head {
			display: flex;
			flex-direction: column-reverse;
			padding-top: var(--rt-space-1);
		}
	}
</style>
