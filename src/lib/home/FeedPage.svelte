<script>
	import { untrack, tick } from 'svelte';
	import BreakingBar from '#lib/home/BreakingBar.svelte';
	import HomeTools from '#lib/HomeTools.svelte';
	import RatesBand from '#lib/rates/RatesBand.svelte';
	import YourMarket from '#lib/market/YourMarket.svelte';
	import CityRent from '#lib/market/CityRent.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import CategoryTabs, { forumCategories } from '#lib/components/CategoryTabs/CategoryTabs.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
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
	import ThreadView from '#lib/forums/ThreadView.svelte';
	import FeedStream from './FeedStream.svelte';
	import { recent, loadRecent, lessonOf, clearRecent } from './recent.svelte.js';
	import { hydrateProgress, isDone, lessonShare } from '#lib/learn/lesson/progress.svelte.js';
	import { subjectFor } from '#lib/learn/library.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { feedsFor } from './feedLayout.js';
	import { FEEDS, prefs, loadPrefs, togglePref, setAllPrefs } from './feedPrefs.svelte.js';
	import {
		COLUMNS,
		board,
		loadBoard,
		addColumn,
		removeColumn,
		isAutoUpdating,
		setAutoUpdate,
		moveColumn,
		resetBoard
	} from './feedBoard.svelte.js';
	import { listArticles } from '#lib/articles.js';
	import { ALL_EPISODES, listEpisodes } from '#lib/podcasts/data.js';
	import {
		listTopPosts,
		listFeed,
		relativeTime,
		withReaction,
		setReaction,
		withRepost,
		setRepost,
		share,
		recordView
	} from '#lib/forums/api.js';
	import { profileHref } from '#lib/forums/embeds.js';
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
	const FORUM_POSTS_SHOWN = 4;
	const CHAT_POSTS_LOADED = 40;
	const AUTO_UPDATE_MS = 60000;
	const RENT_ROWS = 6;
	const POST_PREVIEW_CHARS = 140;
	const CUSTOMIZABLE = ['news', 'chat', 'details'];

	let { title = 'Feed', topic = undefined, market = null } = $props();

	let allArticles = $state([]);
	let fetched = $state(false);
	let error = $state('');
	let episodes = $state([]);
	let forumPosts = $state([]);
	let profiles = $state({});
	let boardEl = $state(null);
	let chatPosts = $state([]);
	let chatPending = $state(true);
	let chatTab = $state('all');
	let openThreadId = $state(null);
	let threadTitle = $state('Thread');
	let chatScroll = 0;

	const desktop = viewportVariant(1024);
	const wide = viewportVariant(1440);
	const feedCount = $derived(
		wide.variant === 'desktop' ? 3 : desktop.variant === 'desktop' ? 2 : 1
	);
	const feedGroups = $derived(feedsFor(feedCount));
	const columnLabel = (id) => COLUMNS.find((c) => c.id === id)?.label ?? id;
	const boardMode = $derived(desktop.variant === 'desktop' && !topic);
	const available = COLUMNS;
	const defaultColumns = $derived(
		available.filter((c) => !c.id.startsWith('topic:')).map((c) => c.id)
	);
	const columns = $derived(board.columns ?? defaultColumns);
	const spare = $derived(available.filter((c) => !columns.includes(c.id)));
	const topicStories = (id) => {
		const label = topics.find((t) => `topic:${t.id}` === id)?.label;
		return allArticles.filter((a) => a.topicLabel === label && a.image);
	};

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

	function shiftWheel(node) {
		const onWheel = (e) => {
			if (!e.shiftKey) return;
			const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
			if (!delta) return;
			e.preventDefault();
			node.scrollLeft += delta;
		};
		node.addEventListener('wheel', onWheel, { passive: false });
		return { destroy: () => node.removeEventListener('wheel', onWheel) };
	}

	let canLeft = $state(false);
	let canRight = $state(false);
	function syncPager() {
		if (!boardEl) return;
		canLeft = boardEl.scrollLeft > 4;
		canRight = boardEl.scrollLeft + boardEl.clientWidth < boardEl.scrollWidth - 4;
	}
	function page(dir) {
		const col = boardEl?.querySelector('.feed__col');
		const gap = Number.parseFloat(getComputedStyle(boardEl).columnGap) || 0;
		const step = col ? col.offsetWidth + gap : boardEl.clientWidth * 0.8;
		boardEl.scrollBy({ left: dir * step, behavior: reducedMotion() ? 'auto' : 'smooth' });
	}
	$effect(() => {
		if (!boardEl) return;
		syncPager();
		const observer = new ResizeObserver(syncPager);
		observer.observe(boardEl);
		boardEl.addEventListener('scroll', syncPager, { passive: true });
		return () => {
			observer.disconnect();
			boardEl?.removeEventListener('scroll', syncPager);
		};
	});

	const AUTOSCROLL_EDGE = 96;
	const AUTOSCROLL_SPEED = 14;
	const MAX_TILT = 2.5;
	const SETTLE_MS = 420;

	const MIN_BOARD_HEIGHT = 320;
	const SWIPE_PX = 12;
	const GLIDE_MAX_MS = 900;
	const MOMENTUM_MS = 450;
	const SNAP_REACH = 0.35;
	let boardHeight = $state(null);
	let columnMovedAt = 0;

	$effect(() => {
		if (!boardEl) return;
		const fit = () => {
			boardHeight = Math.max(MIN_BOARD_HEIGHT, innerHeight);
		};
		fit();
		const observer = new ResizeObserver(fit);
		observer.observe(document.body);
		observer.observe(boardEl.parentElement);
		addEventListener('resize', fit);
		return () => {
			observer.disconnect();
			removeEventListener('resize', fit);
		};
	});

	$effect(() => {
		if (!boardEl) return;
		let snapping = false;
		const onColumnScroll = (e) => {
			if (e.target.classList?.contains('rt-feed-column__panel')) columnMovedAt = performance.now();
		};
		const onHeaderClick = (e) => {
			if (e.target.closest('button, a, input, [role="menu"]')) return;
			const row = e.target.closest('.rt-feed-column__title-row');
			if (!row) return;
			scrollerOf(row.closest('.rt-feed-column--scrollable'))?.scrollTo({
				top: 0,
				behavior: reducedMotion() ? 'auto' : 'smooth'
			});
		};
		boardEl.addEventListener('scroll', onColumnScroll, true);
		boardEl.addEventListener('click', onHeaderClick);
		let settleTimer = 0;
		const boardTop = () => boardEl.getBoundingClientRect().top + scrollY;
		const scrollsFreely = (goingDown, top, scroller) => {
			if (scroller) return false;
			return goingDown ? top - scrollY > innerHeight * SNAP_REACH : scrollY < top - 1;
		};
		const settle = () => {
			clearTimeout(settleTimer);
			snapping = false;
		};
		const glide = (top) => {
			snapping = true;
			clearTimeout(settleTimer);
			settleTimer = setTimeout(settle, GLIDE_MAX_MS);
			scrollTo({ top, behavior: reducedMotion() ? 'auto' : 'smooth' });
		};
		const onWheel = (e) => {
			if (e.shiftKey || drag || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
			if (snapping) {
				e.preventDefault();
				return;
			}
			const top = boardTop();
			const scroller = scrollerOf(e.target.closest?.('.rt-feed-column--scrollable'));
			if (scrollsFreely(e.deltaY > 0, top, scroller)) return;
			if (e.deltaY > 0 && scrollY < top - 1) {
				e.preventDefault();
				glide(top);
			} else if (e.deltaY < 0 && scrollY > 0 && (!scroller || scroller.scrollTop <= 0)) {
				e.preventDefault();
				if (scroller && performance.now() - columnMovedAt < MOMENTUM_MS) return;
				glide(0);
			}
		};
		let touchY = null;
		const onTouchStart = (e) => (touchY = e.touches[0]?.clientY ?? null);
		const onTouchMove = (e) => {
			if (touchY === null || drag) return;
			const swipe = touchY - e.touches[0].clientY;
			if (Math.abs(swipe) < SWIPE_PX) return;
			if (snapping) {
				e.preventDefault();
				return;
			}
			const top = boardTop();
			const scroller = scrollerOf(e.target.closest?.('.rt-feed-column--scrollable'));
			if (scrollsFreely(swipe > 0, top, scroller)) {
				touchY = null;
				return;
			}
			if (swipe > 0 && scrollY < top - 1) {
				e.preventDefault();
				touchY = null;
				glide(top);
			} else if (swipe < 0 && scrollY > 0 && (!scroller || scroller.scrollTop <= 0)) {
				e.preventDefault();
				touchY = null;
				glide(0);
			}
		};
		addEventListener('wheel', onWheel, { passive: false });
		addEventListener('touchstart', onTouchStart, { passive: true });
		addEventListener('touchmove', onTouchMove, { passive: false });
		addEventListener('scrollend', settle);
		return () => {
			removeEventListener('wheel', onWheel);
			boardEl?.removeEventListener('scroll', onColumnScroll, true);
			boardEl?.removeEventListener('click', onHeaderClick);
			removeEventListener('touchstart', onTouchStart);
			removeEventListener('touchmove', onTouchMove);
			removeEventListener('scrollend', settle);
			clearTimeout(settleTimer);
		};
	});

	let drag = $state(null);
	let tiltTimer = 0;
	let frame = 0;

	const stepOf = () => {
		const cols = boardEl.querySelectorAll('.feed__col:not(.feed__col--add)');
		return cols.length > 1 ? cols[1].offsetLeft - cols[0].offsetLeft : cols[0].offsetWidth;
	};
	const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
	const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	function colStyle(index) {
		if (!drag) return undefined;
		const { from, to, dx, tilt, step, settling } = drag;
		if (index === from) {
			if (settling) return `translate: ${(to - from) * step}px 0; scale: 1; rotate: 0deg;`;
			return `translate: ${dx}px 0; scale: 1.025; rotate: ${tilt}deg;`;
		}
		if (from < to && index > from && index <= to) return `translate: ${-step}px 0;`;
		if (from > to && index >= to && index < from) return `translate: ${step}px 0;`;
		return 'translate: 0 0;';
	}

	function slotStyle() {
		const col = boardEl?.querySelectorAll('.feed__col')[drag.to];
		if (!col) return undefined;
		return `left: ${col.offsetLeft}px; top: ${col.offsetTop}px; width: ${col.offsetWidth}px; height: ${col.offsetHeight}px;`;
	}

	function colClass(index) {
		if (!drag) return '';
		if (index !== drag.from) return 'feed__col--shifting';
		return drag.settling ? 'feed__col--settling' : 'feed__col--held';
	}

	function startDrag(event, from) {
		if (event.button !== 0 || drag) return;
		event.preventDefault();
		const handle = event.currentTarget;
		handle.setPointerCapture(event.pointerId);
		const step = stepOf();
		const origin = { x: event.clientX, scroll: boardEl.scrollLeft };
		let pointerX = event.clientX;
		drag = { from, to: from, dx: 0, tilt: 0, step, settling: false };
		document.body.style.userSelect = 'none';

		const update = () => {
			const dx = pointerX - origin.x + (boardEl.scrollLeft - origin.scroll);
			const to = clamp(Math.round(from + dx / step), 0, columns.length - 1);
			drag = { ...drag, dx, to };
		};

		const autoscroll = () => {
			const bounds = boardEl.getBoundingClientRect();
			const left = bounds.left + AUTOSCROLL_EDGE - pointerX;
			const right = pointerX - (bounds.right - AUTOSCROLL_EDGE);
			if (left > 0) boardEl.scrollLeft -= AUTOSCROLL_SPEED * Math.min(1, left / AUTOSCROLL_EDGE);
			else if (right > 0)
				boardEl.scrollLeft += AUTOSCROLL_SPEED * Math.min(1, right / AUTOSCROLL_EDGE);
			update();
			frame = requestAnimationFrame(autoscroll);
		};
		frame = requestAnimationFrame(autoscroll);

		const onMove = (e) => {
			pointerX = e.clientX;
			update();
			if (reducedMotion()) return;
			drag = { ...drag, tilt: clamp(e.movementX * 0.4, -MAX_TILT, MAX_TILT) };
			clearTimeout(tiltTimer);
			tiltTimer = setTimeout(() => drag && (drag = { ...drag, tilt: 0 }), 90);
		};

		const finish = () => {
			handle.removeEventListener('pointermove', onMove);
			handle.removeEventListener('pointerup', finish);
			handle.removeEventListener('pointercancel', finish);
			cancelAnimationFrame(frame);
			clearTimeout(tiltTimer);
			document.body.style.userSelect = '';
			const { to } = drag;
			drag = { ...drag, settling: true, tilt: 0 };
			setTimeout(
				() => {
					moveColumn(from, to, columns);
					drag = null;
				},
				reducedMotion() ? 0 : SETTLE_MS
			);
		};

		handle.addEventListener('pointermove', onMove);
		handle.addEventListener('pointerup', finish);
		handle.addEventListener('pointercancel', finish);
	}

	async function nudge(from, delta) {
		moveColumn(from, from + delta, columns);
		await tick();
		boardEl
			?.querySelectorAll('.feed__col:not(.feed__col--add) .rt-feed-column__grip')
			[from + delta]?.focus();
	}

	async function add(id) {
		addColumn(id, columns);
		await tick();
		boardEl?.scrollTo({ left: boardEl.scrollWidth, behavior: 'smooth' });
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
	const chatTabs = $derived(
		forumCategories.filter((c) => c.id === 'all' || prefs.chat.includes(c.id))
	);
	const chatShown = $derived(
		chatPosts.filter(
			(p) => prefs.chat.includes(p.category) && (chatTab === 'all' || p.category === chatTab)
		)
	);
	const showsDetail = (id) => prefs.details.includes(id);

	const preview = (body) =>
		body.length > POST_PREVIEW_CHARS ? `${body.slice(0, POST_PREVIEW_CHARS).trimEnd()}…` : body;
	const count = (n, noun) => `${n} ${noun}${n === 1 ? '' : 's'}`;
	const postMeta = (p) =>
		`${count(p.likes + p.bulls + p.bears, 'reaction')} · ${count(p.comments, 'reply').replace('replys', 'replies')}`;

	const clerk = useClerkContext();
	const signedIn = $derived(!!clerk.auth?.userId);
	const threadHref = (p) => `/forums/${p.id}`;

	const scrollerOf = (column) => column?.querySelector(':scope > .rt-feed-column__panel') ?? null;
	const chatColumn = () =>
		scrollerOf(
			document.querySelector('.feed__col[data-column="chat"] .rt-feed-column--scrollable')
		);

	function openThread(id) {
		if (openThreadId === null) chatScroll = chatColumn()?.scrollTop ?? 0;
		openThreadId = id;
		tick().then(() => {
			const column = chatColumn();
			if (column) column.scrollTop = 0;
		});
	}

	async function closeThread() {
		openThreadId = null;
		await tick();
		const column = chatColumn();
		if (column) column.scrollTop = chatScroll;
	}

	function followThreadLinks(node) {
		const onclick = (event) => {
			if (event.defaultPrevented || event.button !== 0) return;
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			const link = event.target.closest('a.rt-post-card__body--link');
			if (!link || !node.contains(link)) return;
			event.preventDefault();
			openThread(new URL(link.href).pathname.split('/').pop());
		};
		node.addEventListener('click', onclick);
		return { destroy: () => node.removeEventListener('click', onclick) };
	}

	const chatProps = (post, i) => ({
		avatarSrc: post.avatarSrc,
		handle: post.handle,
		handleHref: profileHref(post.handle),
		time: relativeTime(post.createdAt),
		edited: post.edited,
		cityLabel: post.cityLabel,
		sentiment: post.sentiment,
		sentimentLabel: post.sentimentLabel,
		body: preview(post.body),
		href: threadHref(post),
		likes: post.likes,
		comments: post.comments,
		reposts: post.reposts,
		shares: post.shares,
		liked: post.myReaction === 'like',
		reposted: post.reposted,
		divider: i < chatShown.length - 1,
		onview: () => recordView(post.id),
		onlike: () => toggleLike(post),
		onreply: () => openThread(post.id),
		onrepost: () => toggleRepost(post),
		onshare: () => sharePost(post)
	});

	function replaceChat(next) {
		chatPosts = chatPosts.map((p) => (p.id === next.id ? next : p));
	}

	async function interact(before, after, call) {
		if (!signedIn) {
			goto(signInHref());
			return;
		}
		replaceChat(after);
		try {
			await call();
		} catch (err) {
			replaceChat(before);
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
		const url = `${window.location.origin}${threadHref(p)}`;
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

	function loadChat() {
		return listFeed({ limit: CHAT_POSTS_LOADED })
			.then((posts) => (chatPosts = posts.filter((p) => !p.parentId && !p.articleId && p.body)))
			.catch(() => (chatPosts = []))
			.finally(() => (chatPending = false));
	}

	function refreshArticles() {
		listArticles()
			.then((list) => (allArticles = list))
			.catch(() => undefined);
	}

	function refreshChat() {
		listFeed({ limit: CHAT_POSTS_LOADED })
			.then((posts) => (chatPosts = posts.filter((p) => !p.parentId && !p.articleId && p.body)))
			.catch(() => undefined);
	}

	const wantsArticles = $derived(
		boardMode &&
			columns.some((id) => (id === 'news' || id.startsWith('topic:')) && isAutoUpdating(id))
	);
	const wantsChat = $derived(boardMode && columns.includes('chat') && isAutoUpdating('chat'));

	$effect(() => {
		if (!wantsArticles) return;
		const timer = setInterval(refreshArticles, AUTO_UPDATE_MS);
		return () => clearInterval(timer);
	});

	$effect(() => {
		if (!wantsChat) return;
		const timer = setInterval(refreshChat, AUTO_UPDATE_MS);
		return () => clearInterval(timer);
	});

	$effect(() => {
		hydrateProgress();
		loadRecent();
		loadPrefs();
		untrack(() => loadBoard(available.map((c) => c.id)));
		loadArticles();
		listEpisodes(ALL_EPISODES, EPISODES_SHOWN)
			.then((found) => (episodes = found.filter((episode) => episode.image)))
			.catch(() => (episodes = []));
		listProfiles().then((found) => (profiles = found));
		listTopPosts(FORUM_POSTS_SHOWN).then((posts) => (forumPosts = posts));
		loadChat();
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

{#snippet chatTabStrip()}
	<CategoryTabs
		size="strip"
		label="Market Chat categories"
		categories={chatTabs}
		active={chatTabs.some((c) => c.id === chatTab) ? chatTab : 'all'}
		onchange={(id) => (chatTab = id)}
	/>
{/snippet}

{#snippet widgets(feedId)}
	{#if feedId === 'news'}
		<FeedStream stories={pool} pending={!fetched} {error} onretry={loadArticles} />
	{:else if feedId === 'chat'}
		{#if openThreadId}
			<ThreadView
				id={openThreadId}
				bind:title={threadTitle}
				onopen={(id) => openThread(id)}
				onback={closeThread}
			/>
		{:else if chatShown.length}
			<div class="feed__block feed__block--flush" use:followThreadLinks>
				{#each chatShown as post, i (post.id)}
					{#if post.embed?.kind === 'property'}
						<PostCard {...chatProps(post, i)}>
							{#snippet embed()}<PropertyCard
									{...post.embed.property}
									cityLabel={post.cityLabel}
								/>{/snippet}
						</PostCard>
					{:else}
						<PostCard {...chatProps(post, i)} />
					{/if}
				{/each}
			</div>
		{:else if !chatPending}
			<p class="feed__empty">No posts here yet.</p>
		{/if}
	{:else if feedId.startsWith('topic:')}
		<FeedStream stories={topicStories(feedId)} pending={!fetched} />
	{:else if feedId === 'tools'}
		<HomeTools show={prefs.tools} />
	{:else}
		{#if showsDetail('rents') && rentFigures.length}
			<section class="feed__block" aria-label="Median rent by market">
				<SectionHead title="Median rent by market" level={3} href="/markets" />
				<FigureList figures={rentFigures} />
			</section>
		{/if}
		{#if showsDetail('forums') && forumPosts.length}
			<section class="feed__block" aria-label="Top in forums">
				<SectionHead title="Top in forums" level={3} />
				{#each forumPosts as post (post.id)}
					<a class="feed__post" href={`/forums/${post.id}`}>
						<ActivityRow
							avatarSrc={post.avatarSrc}
							handle={post.handle}
							time={relativeTime(post.createdAt)}
							cityLabel={post.cityLabel}
							text={preview(post.body)}
							meta={postMeta(post)}
						/>
					</a>
				{/each}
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

		{#if boardMode}
			<div class="feed__board-wrap">
				{#if canLeft}
					<button
						type="button"
						class="feed__pager feed__pager--left"
						aria-label="Scroll the feed left"
						onclick={() => page(-1)}
					>
						<Icon name="chevron-left" size={22} />
					</button>
				{/if}
				{#if canRight}
					<button
						type="button"
						class="feed__pager feed__pager--right"
						aria-label="Scroll the feed right"
						onclick={() => page(1)}
					>
						<Icon name="chevron-right" size={22} />
					</button>
				{/if}
				<div
					class="feed__board"
					style:height={boardHeight ? `${boardHeight}px` : undefined}
					bind:this={boardEl}
					use:shiftWheel
				>
					{#if drag}
						{#key drag.to}
							<div class="feed__slot" style={slotStyle()} aria-hidden="true"></div>
						{/key}
					{/if}
					{#each columns as id, index (id)}
						<div class="feed__col {colClass(index)}" style={colStyle(index)} data-column={id}>
							<FeedColumn
								variant="panel"
								scrollable
								title={id === 'chat' && openThreadId ? threadTitle : columnLabel(id)}
								onback={id === 'chat' && openThreadId ? closeThread : undefined}
								dragging={drag?.from === index}
								onhandledown={(event) => startDrag(event, index)}
								onreorder={(delta) => nudge(index, delta)}
								onclose={() => removeColumn(id, columns)}
								autoUpdate={isAutoUpdating(id)}
								onautoupdatechange={(on) => setAutoUpdate(id, on)}
								tabs={id === 'chat' && !openThreadId ? chatTabStrip : undefined}
							>
								{#snippet filter()}{#if !(id === 'chat' && openThreadId)}{@render feedFilter(
											id
										)}{/if}{/snippet}
								<div class="feed__widgets">
									{@render widgets(id)}
								</div>
							</FeedColumn>
						</div>
					{/each}
					<div class="feed__col feed__col--add">
						<FeedColumn variant="panel" scrollable title="Add column">
							<div class="feed__widgets">
								{#each spare as column (column.id)}
									<Button variant="outline" size="compact" onclick={() => add(column.id)}>
										<Icon name="plus" size={16} />{column.label}
									</Button>
								{/each}
								{#if board.columns}
									<Button variant="ghost" size="compact" onclick={resetBoard}>Reset layout</Button>
								{/if}
							</div>
						</FeedColumn>
					</div>
				</div>
			</div>
		{:else}
			<div class="feed__columns" data-feeds={feedCount} style:--feed-count={feedCount}>
				{#each feedGroups as group, index (index)}
					<div class="feed__group">
						{#each group as feedId (feedId)}
							<FeedColumn
								variant="panel"
								title={feedId === 'chat' && openThreadId ? threadTitle : columnLabel(feedId)}
								onback={feedId === 'chat' && openThreadId ? closeThread : undefined}
								tabs={feedId === 'chat' && !openThreadId ? chatTabStrip : undefined}
							>
								{#snippet filter()}{#if !(feedId === 'chat' && openThreadId)}{@render feedFilter(
											feedId
										)}{/if}{/snippet}
								<div class="feed__widgets">
									{@render widgets(feedId)}
								</div>
							</FeedColumn>
						{/each}
					</div>
				{/each}
			</div>
		{/if}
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
	.feed__board-wrap {
		display: grid;
		grid-template: minmax(0, auto) / minmax(0, 1fr);
		flex: none;
		min-width: 0;
	}
	.feed__board-wrap > :global(*) {
		grid-area: 1 / 1;
	}
	.feed__pager {
		z-index: calc(var(--rt-z-raised) + 4);
		align-self: center;
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 1px solid var(--rt-line);
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-raise);
		cursor: pointer;
		transition: scale var(--rt-motion-press) var(--rt-motion-ease);
	}
	.feed__pager:hover {
		scale: 1.06;
	}
	.feed__pager:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.feed__pager--left {
		justify-self: start;
		margin-left: var(--rt-space-2);
	}
	.feed__pager--right {
		justify-self: end;
		margin-right: var(--rt-space-2);
	}
	@media (hover: none) {
		.feed__pager {
			display: none;
		}
	}
	.feed__board {
		position: relative;
		display: flex;
		min-width: 0;
		gap: var(--rt-space-2);
		flex: none;
		min-height: 20rem;
		padding: var(--rt-space-4) 0 0 var(--rt-gutter);
		overflow-x: auto;
		overscroll-behavior-x: contain;
		background: var(--rt-paper);
	}
	.feed__board::-webkit-scrollbar-thumb {
		background-color: var(--rt-ink-2);
	}
	@supports not selector(::-webkit-scrollbar) {
		.feed__board {
			scrollbar-width: thin;
			scrollbar-color: var(--rt-ink-2) transparent;
		}
	}
	.feed__col {
		flex: none;
		box-sizing: border-box;
		width: 500px;
		height: 100%;
	}
	.feed__col :global(.rt-feed-column--scrollable) {
		scrollbar-gutter: auto;
	}
	.feed__col :global(.rt-feed-column__grip) {
		justify-content: flex-start;
	}
	.feed__col--shifting {
		transition: translate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.feed__col--held {
		position: relative;
		z-index: calc(var(--rt-z-raised) + 3);
		background: var(--rt-wash);
		box-shadow: var(--rt-shadow-raise);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		transition:
			scale var(--rt-motion) var(--rt-motion-ease-out),
			rotate var(--rt-motion) var(--rt-motion-ease-out),
			box-shadow var(--rt-motion) var(--rt-motion-ease-out);
	}
	.feed__col--settling {
		position: relative;
		z-index: calc(var(--rt-z-raised) + 3);
		background: var(--rt-wash);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		transition:
			translate var(--rt-motion-slow) var(--rt-motion-ease),
			scale var(--rt-motion-slow) var(--rt-motion-ease),
			rotate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.feed__col--held :global(.rt-feed-column__panel),
	.feed__col--settling :global(.rt-feed-column__panel) {
		background: var(--rt-wash);
	}
	.feed__slot {
		position: absolute;
		z-index: 0;
		box-sizing: border-box;
		border: 0.5px dashed var(--rt-line);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-motion-tint);
		pointer-events: none;
		animation: feed-slot-in var(--rt-motion) var(--rt-motion-ease-out) both;
	}
	@keyframes feed-slot-in {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.feed__slot {
			animation: none;
		}
		.feed__col--shifting,
		.feed__col--held,
		.feed__col--settling {
			transition: none;
		}
	}
	.feed__col--add {
		width: 20rem;
	}
	.feed__group {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		padding: 0 var(--rt-gutter) var(--rt-space-3);
		background: var(--rt-paper);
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
	.feed__post {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	.feed__post:last-child :global(.rt-activity) {
		border-bottom: 0;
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
