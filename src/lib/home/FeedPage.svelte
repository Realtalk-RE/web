<script>
	import BreakingBar from '#lib/home/BreakingBar.svelte';
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import YourMarket from '#lib/market/YourMarket.svelte';
	import CityRent from '#lib/market/CityRent.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { notify } from '#lib/toast/toast.svelte.js';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import JumpBack from '#lib/components/JumpBack/JumpBack.svelte';
	import MixedStream from './MixedStream.svelte';
	import ToolCard from './ToolCard.svelte';
	import FeedItem from '#lib/components/FeedItem/FeedItem.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { scrollAll } from './scrollAll.js';
	import {
		buildColumns,
		foldColumns,
		chapterFeeds,
		hotMarkets,
		fedWatch,
		BREAKS,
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
	import { loadRates } from '#lib/rates/rates.js';
	import { readMemberAnswers, readMemberCities } from '#lib/member.js';
	import { readIntent } from '#lib/intent.js';
	import { TOOL_CARDS } from './toolCards.js';
	import { recent, loadRecent, lessonOf, clearRecent } from './recent.svelte.js';
	import { hydrateProgress, isDone, lessonShare } from '#lib/learn/lesson/progress.svelte.js';
	import { subjectFor } from '#lib/learn/library.js';
	import { siteMenu } from '#lib/rail.svelte.js';
	import { MENU_WIDTH, dealToFeeds, feedCountFor } from './feedLayout.js';
	import { mixFeed } from './feedMix.js';
	import { toolCardsFor } from './toolCards.js';
	import { FEEDS, prefs, loadPrefs, togglePref, setAllPrefs } from './feedPrefs.svelte.js';
	import { listArticles } from '#lib/articles.js';
	import { ALL_EPISODES, listEpisodes } from '#lib/podcasts/data.js';
	import {
		listFeed,
		withReaction,
		setReaction,
		withRepost,
		setRepost,
		share
	} from '#lib/forums/api.js';
	import { withMockPosts } from '#lib/forums/mockFeed.js';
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

	let { title = 'Feed', topic = undefined, market = null } = $props();

	let allArticles = $state([]);
	let fetched = $state(false);
	let error = $state('');
	let episodes = $state([]);
	let forumPosts = $state([]);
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
	const feedCount = $derived(
		feedCountFor(viewWidth - (siteMenu.open && viewWidth >= 768 ? MENU_WIDTH : 0))
	);
	const marketColumn = $derived(feedCount > 1 ? 1 : 0);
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

	const clerk = useClerkContext();
	const signedIn = $derived(!!clerk.auth?.userId);

	function replacePost(next) {
		forumPosts = forumPosts.map((p) => (p.id === next.id ? next : p));
	}

	async function interact(before, after, call) {
		if (!signedIn) {
			goto(signInHref());
			return;
		}
		replacePost(after);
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
			rates: showsDetail('rates') && rates ? card('rates', { id: 'today' }) : null,
			wins: server.wins.map((w) => card('win', w)),
			property: propertyCard(server.betterGuests, server.getaway),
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
	const chapters = $derived(
		topic ? [dealToFeeds(mixed, feedCount)] : chapterFeeds(foldColumns(columns, feedCount))
	);
	const railed = $derived(feedCount > 1);
	const fed = fedWatch();
	const fedStories = $derived(allArticles.filter((a) => a.topicLabel === 'Rates').slice(0, 2));
	const fedSide = TOOL_CARDS.find((card) => card.id === 'numbers');

	function loadArticles() {
		fetched = false;
		error = '';
		listArticles()
			.then((list) => (allArticles = list))
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load articles.'))
			.finally(() => (fetched = true));
	}

	function loadExtras() {
		const answers = readMemberAnswers();
		const intentCity = readIntent()?.city;
		interests = {
			strategies: answers.strategies ?? [],
			cities: [...readMemberCities(), ...(intentCity ? [intentCity] : [])]
		};
		loadRates()
			.then((r) => (rates = r))
			.catch(() => (rates = null));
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
		loadArticles();
		listEpisodes(ALL_EPISODES, EPISODES_LOADED)
			.then((found) => (episodes = found.filter((episode) => episode.image)))
			.catch(() => (episodes = []))
			.finally(() => (episodesPending = false));
		listProfiles().then((found) => (profiles = found));
		loadForums();
		if (!topic) loadExtras();
	});
</script>

<svelte:window bind:innerWidth={viewWidth} />

{#snippet feedFilter(feed)}
	{@const chosen = prefs[feed.id]}
	{@const everything = chosen.length === feed.options.length}
	<div class="feed__filter">
		<span class="feed__filter-label">{feed.label}</span>
		<SortMenu
			size="body"
			label={`Show in ${feed.label}`}
			options={[{ id: 'all', label: 'All' }, ...feed.options]}
			selected={everything ? ['all', ...chosen] : chosen}
			summary={everything ? 'All' : `${chosen.length} of ${feed.options.length}`}
			onchange={(id) => (id === 'all' ? setAllPrefs(feed.id) : togglePref(feed.id, id))}
		/>
	</div>
{/snippet}

{#snippet pause(brk)}
	{#if brk?.id === 'fed' && fed}
		<div
			class="feed__break feed__break--2"
			style:--feed-count={feedCount}
			class:feed__break--railed={railed}
		>
			<section class="feed__break-body feed__fed" aria-label="Fed watch">
				<SectionHead title="Fed watch" level={2} size="title" />
				<StatStrip
					bare
					stats={[
						{ label: 'Next rate decision', value: fed.decision },
						{ label: 'Days away', value: String(fed.days) },
						...(fed.after ? [{ label: 'The one after', value: fed.after }] : [])
					]}
				/>
				{#each fedStories as story (story.id)}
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
				<p class="feed__fine">
					The Fed meets {fed.meeting} and announces its decision on the second day. Dates from the Federal
					Reserve’s 2027 calendar.
				</p>
				<div>
					<Button variant="outline" size="compact" href="/learn/the-fed">
						How the Fed moves mortgage rates
					</Button>
				</div>
			</section>
			{#if feedCount > 1 && fedSide}
				<div class="feed__break-side"><ToolCard card={fedSide} /></div>
			{/if}
		</div>
	{/if}
{/snippet}

<main class="feed">
	<div class="feed__frame">
		{#if !topic}
			<h1 class="feed__sr-title">{title}</h1>
			<BreakingBar />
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
				<TopicRail variant="nav" {topics} active={topic.id} label="" />
			</header>
		{/if}

		{#if topic && showsDetail('rates')}
			<section class="feed__span" aria-label="Across all feeds">
				<RatesBand />
			</section>
		{/if}

		{#if !topic}
			<div class="feed__filters">
				{#each FEEDS as feed (feed.id)}
					{@render feedFilter(feed)}
				{/each}
			</div>
		{/if}

		{#each chapters as chapter, c (c)}
			<div
				class="feed__columns"
				class:feed__columns--railed={railed}
				data-feeds={feedCount}
				style:--feed-count={feedCount}
			>
				{#if railed}
					<div
						class="feed__rail"
						role="scrollbar"
						aria-label="Scroll all the feeds together"
						aria-orientation="vertical"
						aria-controls={chapter.map((_, index) => `feed-${c}-${index}`).join(' ')}
						aria-valuemin="0"
						aria-valuemax="100"
						aria-valuenow="0"
						data-idle
						tabindex="0"
						use:scrollAll
					>
						<Icon name="layers" size={16} />
						<span class="feed__track"><span class="feed__thumb"></span></span>
					</div>
				{/if}
				{#each chapter as items, index (index)}
					<section
						class="feed__col"
						id="feed-{c}-{index}"
						aria-label={c === 0 ? `Feed ${index + 1}` : `Feed ${index + 1}, part ${c + 1}`}
					>
						{#if !topic && c === 0 && index === marketColumn}
							<div class="feed__market">
								<YourMarket />
								<CityRent />
							</div>
						{/if}
						{#if c === 0 || items.length}
							<MixedStream
								{items}
								pending={streamPending}
								{error}
								endnote={c === chapters.length - 1}
								onretry={loadArticles}
								onlike={toggleLike}
								onrepost={toggleRepost}
								onshare={sharePost}
							/>
						{/if}
					</section>
				{/each}
			</div>
			{#if !topic && c < chapters.length - 1}
				{@render pause(BREAKS[c])}
			{/if}
		{/each}
	</div>
</main>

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
		padding: var(--rt-space-4) var(--rt-frame-inset) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__head :global(.rt-section-head) {
		padding-bottom: var(--rt-space-2);
	}
	.feed__jump {
		display: grid;
		grid-template-rows: 1fr;
		padding: var(--rt-space-6) var(--rt-frame-inset);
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
	@media (min-width: 1024px) {
		.feed__jump {
			padding-block: var(--rt-space-7);
		}
	}
	.feed__market {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		padding-bottom: var(--rt-space-5);
		margin-bottom: var(--rt-space-3);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__span {
		padding: var(--rt-space-3) var(--rt-frame-inset);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__span:not(:has(*)) {
		display: none;
	}
	.feed__filters {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-5);
		padding: var(--rt-space-3) var(--rt-frame-inset);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__filter {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.feed__filter-label {
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.feed__columns {
		display: grid;
		grid-template-columns: repeat(var(--feed-count, 1), minmax(0, 1fr));
		gap: 0;
		min-width: 0;
		padding: 0 var(--rt-frame-inset);
	}
	.feed__columns--railed {
		grid-template-columns: var(--rt-space-6) repeat(var(--feed-count, 1), minmax(0, 1fr));
		padding-left: calc(var(--rt-frame-inset) - var(--rt-space-6));
	}
	.feed__col {
		min-width: 0;
		padding: var(--rt-space-4) var(--rt-space-5);
		box-sizing: border-box;
		background: var(--rt-paper);
	}
	.feed__col:first-of-type {
		padding-left: 0;
	}
	.feed__col:last-child {
		padding-right: 0;
	}
	.feed__col + .feed__col {
		border-inline-start: 1px solid var(--rt-line);
	}
	.feed__rail {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4) 0;
		color: var(--rt-ink-2);
		cursor: ns-resize;
		touch-action: none;
		user-select: none;
	}
	.feed__rail[data-idle] {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.feed__rail:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.feed__track {
		position: relative;
		flex: 1 1 auto;
		width: var(--rt-space-1);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.feed__thumb {
		position: absolute;
		left: 0;
		right: 0;
		height: var(--rt-space-8);
		top: calc(var(--lanes-at, 0) * (100% - var(--rt-space-8)));
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink-2);
	}
	.feed__break {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
		padding: var(--rt-space-6) var(--rt-frame-inset);
	}
	.feed__break-body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-screen-tint), var(--rt-paper);
	}
	.feed__fed :global(.rt-feed-item) {
		border-bottom: 0;
	}
	.feed__break-side {
		min-width: 0;
	}
	.feed__fine {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	@media (min-width: 1024px) {
		.feed__col {
			max-height: 100dvh;
			overflow-y: auto;
		}
		.feed__break {
			display: grid;
			grid-template-columns: repeat(var(--feed-count, 1), minmax(0, 1fr));
			gap: 0;
			padding-top: var(--rt-space-7);
			padding-bottom: var(--rt-space-7);
		}
		.feed__break--railed {
			grid-template-columns: var(--rt-space-6) repeat(var(--feed-count, 1), minmax(0, 1fr));
			padding-left: calc(var(--rt-frame-inset) - var(--rt-space-6));
		}
		.feed__break--railed .feed__break-body {
			grid-column: 2 / -1;
		}
		.feed__break--2 .feed__break-body {
			grid-column: 1 / -2;
		}
		.feed__break--2.feed__break--railed .feed__break-body {
			grid-column: 2 / -2;
		}
		.feed__break-side {
			padding-left: var(--rt-space-5);
		}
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
