<script>
	import BreakingBar from '#lib/home/BreakingBar.svelte';
	import HomeTools from '#lib/HomeTools.svelte';
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import YourMarket from '#lib/market/YourMarket.svelte';
	import CityRent from '#lib/market/CityRent.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { notify } from '#lib/toast/toast.svelte.js';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import JumpBack from '#lib/components/JumpBack/JumpBack.svelte';
	import FeedStream from './FeedStream.svelte';
	import ForumStream from './ForumStream.svelte';
	import { recent, loadRecent, lessonOf, clearRecent } from './recent.svelte.js';
	import { hydrateProgress, isDone, lessonShare } from '#lib/learn/lesson/progress.svelte.js';
	import { subjectFor } from '#lib/learn/library.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { feedsFor } from './feedLayout.js';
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

	const EPISODES_SHOWN = 1;
	const FORUM_POSTS_LOADED = 40;
	const RENT_ROWS = 6;
	const CUSTOMIZABLE = ['news', 'tools', 'details'];

	let { title = 'Feed', topic = undefined, market = null } = $props();

	let allArticles = $state([]);
	let fetched = $state(false);
	let error = $state('');
	let episodes = $state([]);
	let forumPosts = $state([]);
	let forumPending = $state(true);
	let profiles = $state({});

	const desktop = viewportVariant(1024);
	const wide = viewportVariant(1440);
	const feedCount = $derived(
		wide.variant === 'desktop' ? 3 : desktop.variant === 'desktop' ? 2 : 1
	);
	const feedGroups = $derived(feedsFor(feedCount));
	const columnLabel = (id) => FEEDS.find((f) => f.id === id)?.label ?? id;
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
		).filter((a) => a.image)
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

	function loadArticles() {
		fetched = false;
		error = '';
		listArticles()
			.then((list) => (allArticles = list))
			.catch((err) => (error = err instanceof Error ? err.message : 'Could not load articles.'))
			.finally(() => (fetched = true));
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
		listEpisodes(ALL_EPISODES, EPISODES_SHOWN)
			.then((found) => (episodes = found.filter((episode) => episode.image)))
			.catch(() => (episodes = []));
		listProfiles().then((found) => (profiles = found));
		loadForums();
	});
</script>

{#snippet feedFilter(feedId)}
	{#if CUSTOMIZABLE.includes(feedId) && (feedId !== 'news' || !topic)}
		{@const feed = FEEDS.find((f) => f.id === feedId)}
		{@const chosen = prefs[feedId]}
		{@const everything = chosen.length === feed.options.length}
		<SortMenu
			size="title"
			label={`Show in ${feed.label}`}
			options={[{ id: 'all', label: 'All' }, ...feed.options]}
			selected={everything ? ['all', ...chosen] : chosen}
			summary={everything ? 'All' : `${chosen.length} of ${feed.options.length}`}
			onchange={(id) => (id === 'all' ? setAllPrefs(feedId) : togglePref(feedId, id))}
		/>
	{/if}
{/snippet}

{#snippet widgets(feedId)}
	{#if feedId === 'news'}
		<FeedStream stories={pool} pending={!fetched} {error} onretry={loadArticles} />
	{:else if feedId === 'tools'}
		<HomeTools show={prefs.tools} />
	{:else}
		{#if showsDetail('rents') && rentFigures.length}
			<section class="feed__block" aria-label="Median rent by market">
				<SectionHead title="Median rent by market" level={3} href="/markets" />
				<FigureList figures={rentFigures} />
			</section>
		{/if}
		{#if showsDetail('podcast') && episodes.length}
			<section class="feed__block" aria-label="Latest podcast">
				<SectionHead title="Latest podcast" level={3} href="/podcasts" />
				{#each episodes as episode (episode.id)}
					<VideoCard
						variant="tile"
						image={episode.image}
						title={episode.title}
						duration={episode.duration}
						meta={episode.date ?? ''}
						href={`/podcasts/${episode.id}`}
					/>
				{/each}
			</section>
		{/if}
		{#if showsDetail('forums')}
			<section class="feed__block feed__block--flush" aria-label="Forums">
				<SectionHead title="Forums" level={3} href="/forums" />
				<ForumStream
					posts={forumPosts}
					pending={forumPending}
					onlike={toggleLike}
					onrepost={toggleRepost}
					onshare={sharePost}
				/>
			</section>
		{/if}
	{/if}
{/snippet}

<main class="feed">
	<div class="feed__frame">
		{#if !topic}
			<h1 class="feed__sr-title">{title}</h1>
			<div class="feed__market">
				<YourMarket />
				<CityRent />
			</div>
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

		{#if showsDetail('rates')}
			<section class="feed__span" aria-label="Across all feeds">
				<RatesBand />
			</section>
		{/if}

		<div class="feed__columns" data-feeds={feedCount} style:--feed-count={feedCount}>
			{#each feedGroups as group, index (index)}
				<div class="feed__group">
					{#each group as feedId (feedId)}
						<FeedColumn variant="panel" title={columnLabel(feedId)}>
							{#snippet filter()}{@render feedFilter(feedId)}{/snippet}
							<div class="feed__widgets">
								{@render widgets(feedId)}
							</div>
						</FeedColumn>
					{/each}
				</div>
			{/each}
		</div>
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
		padding: var(--rt-space-4) var(--rt-gutter) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__head :global(.rt-section-head) {
		padding-bottom: var(--rt-space-2);
	}
	.feed__jump {
		display: grid;
		grid-template-rows: 1fr;
		padding: 2rem 0 2rem var(--rt-gutter);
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
		padding: var(--rt-space-5) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__span {
		padding: var(--rt-space-3) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
	}
	.feed__span:not(:has(*)) {
		display: none;
	}
	.feed__columns {
		display: grid;
		grid-template-columns: repeat(var(--feed-count, 1), minmax(0, 1fr));
		height: fit-content;
	}
	.feed__group {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		padding: 0 var(--rt-gutter) var(--rt-space-3);
		background: var(--rt-paper);
	}
	.feed__group :global(.rt-feed-column) {
		flex: 1 1 auto;
	}
	.feed__widgets {
		display: flex;
		flex: 1 0 auto;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-3);
	}
	.feed__widgets :global(.rt-section-head__title) {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.feed__block {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
		padding-top: var(--rt-space-3);
		border-top: 1px solid var(--rt-line);
	}
	.feed__block:first-child {
		padding-top: 0;
		border-top: 0;
	}
	.feed__block--flush {
		padding-top: 0;
		border-top: 0;
	}
	.feed__empty {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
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
