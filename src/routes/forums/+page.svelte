<script>
	/**
	 * Forums — canvas board 06 / N5: the social side, under the news masthead. The feeds sit
	 * straight on the screen ground in FeedColumns, with strokes, not cards, marking out each
	 * column and post (rule 04: every post looks the same). Phones get one feed. From 1024px
	 * up, two feeds sit side by side (three from 1440px), each with its own forum picker; the
	 * member can add or close columns, and the picks are remembered on this device.
	 * Everything here is live against apps/server's /api/v1/posts: likes, reposts, shares and
	 * votes update at once (in every column showing that post) and roll back if the server
	 * refuses; replies, threads, polls and attachments persist; and a member can edit or
	 * delete only their own posts (the More menu only appears on those, and the server
	 * enforces it again).
	 */
	import { untrack } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import CategoryTabs, { forumCategories } from '#lib/components/CategoryTabs/CategoryTabs.svelte';
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import CalcBars from '#lib/components/CalcBars/CalcBars.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import ThreadComposer from '#lib/components/ThreadComposer/ThreadComposer.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { calcBars, profileHref } from '#lib/forums/embeds.js';
	import { listListings } from '#lib/listings/data.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import * as api from '#lib/forums/api.js';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	// ---- layout --------------------------------------------------------------------
	const tablet = viewportVariant(640);
	const desktop = viewportVariant(1024);
	const wide = viewportVariant(1440);
	const multi = $derived(desktop.variant === 'desktop');
	const framed = $derived(tablet.variant === 'desktop');
	const maxFeeds = $derived(wide.variant === 'desktop' ? 3 : 2);

	const labelFor = (id) =>
		id === 'all' ? 'All forums' : (forumCategories.find((c) => c.id === id)?.label ?? id);

	// ---- feeds ---------------------------------------------------------------------
	// Each feed column keeps its own forum, posts and open thread. A post can show in more
	// than one column, so every change to a post is applied across all of them.
	const STORE_KEY = 'rt-forums-feeds';
	const DEFAULT_FEEDS = ['all', 'single-family'];
	let nextKey = 0;
	const newFeed = (category) => ({
		key: nextKey++,
		category,
		posts: [],
		loading: true,
		error: '',
		loadedFor: '',
		openThread: '',
		replyDraft: ''
	});

	let feeds = $state(DEFAULT_FEEDS.map(newFeed));
	let restored = $state(false);
	let notice = $state('');

	const visibleFeeds = $derived(multi ? feeds.slice(0, maxFeeds) : feeds.slice(0, 1));
	const canAddFeed = $derived(multi && visibleFeeds.length < maxFeeds);

	// Restore this device's columns after hydration (the server always renders the default).
	$effect(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null');
			const known = (id) => forumCategories.some((c) => c.id === id);
			if (Array.isArray(saved) && saved.length && saved.length <= 3 && saved.every(known)) {
				const same = saved.join() === untrack(() => feeds.map((f) => f.category).join());
				if (!same) feeds = saved.map(newFeed);
			}
		} catch {
			// storage blocked — keep the default columns
		}
		restored = true;
	});
	$effect(() => {
		const categories = feeds.map((f) => f.category);
		if (!untrack(() => restored)) return;
		try {
			localStorage.setItem(STORE_KEY, JSON.stringify(categories));
		} catch {
			// storage blocked — the columns just won't be remembered
		}
	});

	async function loadFeed(feed) {
		const tag = `${feed.category}|${signedIn}`;
		feed.loadedFor = tag;
		feed.loading = true;
		feed.error = '';
		try {
			const list = await api.listFeed({ category: feed.category });
			if (feed.loadedFor === tag) feed.posts = list;
		} catch (err) {
			if (feed.loadedFor === tag) feed.error = err.message;
		} finally {
			if (feed.loadedFor === tag) feed.loading = false;
		}
	}

	// Load a column when it appears or changes forum, and again once the Clerk session is
	// known (so the feed includes this member's own reactions and votes).
	$effect(() => {
		const tags = visibleFeeds.map((f) => `${f.category}|${signedIn}`);
		untrack(() =>
			visibleFeeds.forEach((f, i) => {
				if (f.loadedFor !== tags[i]) loadFeed(f);
			})
		);
	});

	function setCategory(feed, id) {
		feed.category = id;
		feed.openThread = '';
	}

	function addFeed() {
		const used = new Set(visibleFeeds.map((f) => f.category));
		const next = forumCategories.find((c) => !used.has(c.id))?.id ?? 'all';
		feeds = [...feeds.slice(0, visibleFeeds.length), newFeed(next)];
	}

	function closeFeed(feed) {
		feeds = feeds.filter((f) => f.key !== feed.key);
	}

	function replacePost(updated) {
		for (const f of feeds) {
			f.posts = f.posts.map((p) => (p.id === updated.id ? { ...p, ...updated } : p));
		}
		replies = Object.fromEntries(
			Object.entries(replies).map(([id, list]) => [
				id,
				list.map((r) => (r.id === updated.id ? { ...r, ...updated } : r))
			])
		);
	}

	function findPost(id) {
		for (const f of feeds) {
			const hit = f.posts.find((p) => p.id === id);
			if (hit) return hit;
		}
		return Object.values(replies)
			.flat()
			.find((r) => r.id === id);
	}

	function flash(message) {
		notice = message;
		setTimeout(() => notice === message && (notice = ''), 4000);
	}

	function requireSignIn() {
		if (signedIn) return true;
		goto(resolve('/auth'));
		return false;
	}

	// Apply `optimistic` now; reconcile with the server's post, or roll back on failure.
	async function interact(post, optimistic, call) {
		if (!requireSignIn()) return;
		const before = findPost(post.id);
		replacePost(optimistic);
		try {
			const fresh = await call();
			if (fresh) replacePost(fresh);
		} catch (err) {
			if (before) replacePost(before);
			flash(err.message);
		}
	}

	const toggleLike = (p) => {
		const kind = p.myReaction === 'like' ? '' : 'like';
		interact(p, api.withReaction(p, kind), () => api.setReaction(p.id, kind));
	};
	const toggleRepost = (p) =>
		interact(p, api.withRepost(p, !p.reposted), () => api.setRepost(p.id, !p.reposted));

	async function sharePost(p) {
		const url = `${window.location.origin}/forums#post-${p.id}`;
		try {
			if (navigator.share) await navigator.share({ title: `${p.handle} on RealTalk`, url });
			else {
				await navigator.clipboard.writeText(url);
				flash('Link copied.');
			}
		} catch {
			return; // the share sheet was dismissed
		}
		if (signedIn) interact(p, { ...p, shares: p.shares + 1 }, () => api.share(p.id));
	}

	async function castVote(p, optionId) {
		const before = findPost(p.id);
		if (!requireSignIn()) return;
		replacePost(api.withVote(p, optionId));
		try {
			await api.vote(p.poll.id, optionId);
		} catch (err) {
			if (before) replacePost(before);
			flash(err.message);
		}
	}

	async function takeBackVote(p) {
		const before = findPost(p.id);
		replacePost(api.withVote(p, ''));
		try {
			await api.unvote(p.poll.id);
		} catch (err) {
			if (before) replacePost(before);
			flash(err.message);
		}
	}

	async function removePost(p) {
		if (!window.confirm('Delete this post? Replies to it go too. This can’t be undone.')) return;
		const before = feeds.map((f) => ({ key: f.key, posts: f.posts }));
		const beforeReplies = replies;
		for (const f of feeds) f.posts = f.posts.filter((x) => x.id !== p.id);
		replies = Object.fromEntries(
			Object.entries(replies).map(([id, list]) => [id, list.filter((r) => r.id !== p.id)])
		);
		try {
			await api.deletePost(p.id);
			const parent = p.parentId && findPost(p.parentId);
			if (parent) replacePost({ ...parent, comments: Math.max(0, parent.comments - 1) });
		} catch (err) {
			for (const f of feeds) {
				const old = before.find((b) => b.key === f.key);
				if (old) f.posts = old.posts;
			}
			replies = beforeReplies;
			flash(err.message);
		}
	}

	// ---- replies -------------------------------------------------------------------
	let replies = $state({}); // postId → replies, loaded when opened (shared by all columns)

	async function toggleReplies(feed, p) {
		if (feed.openThread === p.id) {
			feed.openThread = '';
			return;
		}
		feed.openThread = p.id;
		feed.replyDraft = '';
		try {
			replies = { ...replies, [p.id]: await api.listReplies(p.id) };
		} catch (err) {
			flash(err.message);
		}
	}

	async function sendReply(feed, p) {
		const body = feed.replyDraft.trim();
		if (!body || !requireSignIn() || !(await ensureProfile())) return;
		feed.replyDraft = '';
		try {
			const created = await api.reply(p.id, body);
			replies = { ...replies, [p.id]: [...(replies[p.id] ?? []), created] };
			const parent = findPost(p.id);
			if (parent) replacePost({ ...parent, comments: parent.comments + 1 });
		} catch (err) {
			feed.replyDraft = body;
			flash(err.message);
		}
	}

	// ---- profile -------------------------------------------------------------------
	// A member posts under their forum handle. The server assigns one from their email the
	// first time we ask (ENG-708); they rename it in Settings.
	let profile = $state(null);

	$effect(() => {
		if (ctx.auth.userId && !profile) ensureProfile();
	});

	async function ensureProfile() {
		if (profile) return true;
		try {
			profile = await api.ensureProfile();
			return true;
		} catch (err) {
			flash(err.message);
			return false;
		}
	}

	// ---- composer ------------------------------------------------------------------
	// One composer, at the top of the first column (rule 01: one Blue action per screen).
	let inlineDraft = $state('');
	let composerOpen = $state(false);
	let composerMode = $state('new');
	let composerBody = $state('');
	let composerSentiment = $state('');
	let editing = $state(null);
	let composerBusy = $state(false);
	let composerError = $state('');

	let composerFor = $state('');
	const composerCategory = $derived(
		composerFor ||
			(visibleFeeds[0]?.category && visibleFeeds[0].category !== 'all'
				? visibleFeeds[0].category
				: 'single-family')
	);

	function startFirstPost(feed) {
		composerFor = feed.category === 'all' ? '' : feed.category;
		openComposer();
	}

	let listings = $state([]);
	$effect(() => {
		listListings().then((list) => (listings = list));
	});
	const listingsById = $derived(Object.fromEntries(listings.map((l) => [l.id, l])));

	// Canvas N5: Calculation, Poll and Property chips under the field. No Photo chip until there
	// is somewhere to store media (same rule as the sheet's tools).
	const attachTools = [
		{ id: 'calc', label: 'Calculation', icon: 'calculator' },
		{ id: 'poll', label: 'Poll', icon: 'poll' },
		{ id: 'listing', label: 'Property', icon: 'home' }
	];
	let attached = $state([]);
	let composerTools = $state([]);

	function openComposer() {
		if (!requireSignIn()) {
			attached = [];
			return;
		}
		composerTools = [...attached];
		attached = [];
		composerMode = 'new';
		composerBody = inlineDraft;
		composerSentiment = '';
		composerError = '';
		editing = null;
		composerOpen = true;
	}

	// Typing in the feed's composer opens the full sheet, carrying the first keystrokes.
	$effect(() => {
		if (inlineDraft && !composerOpen) openComposer();
	});

	// Picking an attach chip opens the sheet with that tool already added.
	$effect(() => {
		if (attached.length && !composerOpen) openComposer();
	});

	function openEditor(p) {
		composerMode = 'edit';
		composerBody = p.body;
		composerSentiment = p.sentiment;
		composerError = '';
		editing = p;
		composerOpen = true;
	}

	async function submitComposer(draft) {
		composerBusy = true;
		composerError = '';
		try {
			if (composerMode === 'edit') {
				replacePost(
					await api.editPost(editing.id, { body: draft.body, sentiment: draft.sentiment })
				);
			} else {
				if (!(await ensureProfile())) throw new Error('Couldn’t load your profile. Try again.');
				const created = await api.createPost(api.toCreateRequest(draft, listingsById));
				for (const f of feeds) {
					if (f.category === 'all' || f.category === created.category) {
						f.posts = [created, ...f.posts];
					}
				}
				inlineDraft = '';
			}
			composerOpen = false;
		} catch (err) {
			composerError = err.message;
		} finally {
			composerBusy = false;
		}
	}

	function cancelComposer() {
		inlineDraft = '';
	}

	const composerListings = $derived(
		listings.map((l) => ({
			id: l.id,
			title: l.title,
			specs: l.specs,
			price: l.price,
			originalPrice: l.originalPrice,
			caption: l.monthlyDelta ? `About ${l.monthlyDelta} after every bill.` : ''
		}))
	);

	// ---- rendering helpers ---------------------------------------------------------
	const cardProps = (feed, p) => ({
		avatarSrc: p.avatarSrc,
		handle: p.handle,
		handleHref: profileHref(p.handle),
		time: api.relativeTime(p.createdAt),
		edited: p.edited,
		cityLabel: p.cityLabel,
		sentiment: p.sentiment,
		sentimentLabel: p.sentimentLabel,
		body: p.body,
		likes: p.likes,
		comments: p.comments,
		reposts: p.reposts,
		shares: p.shares,
		liked: p.myReaction === 'like',
		reposted: p.reposted,
		mine: p.mine,
		onlike: () => toggleLike(p),
		onreply: () => toggleReplies(feed, p),
		onrepost: () => toggleRepost(p),
		onshare: () => sharePost(p),
		onedit: () => openEditor(p),
		ondelete: () => removePost(p)
	});
</script>

<svelte:head><title>Forums · RealTalk</title></svelte:head>

{#snippet embedFor(p)}
	<div class="forums__embed">
		{#if p.poll}
			<PostPoll
				options={p.poll.options}
				myVote={p.poll.myVote}
				closed={p.poll.closed}
				endsLabel={api.endsLabel(p.poll.endsAt)}
				onvote={(id) => castVote(p, id)}
				onunvote={() => takeBackVote(p)}
			/>
		{/if}
		{#if p.embed?.kind === 'property'}
			<PropertyCard {...p.embed.property} cityLabel={p.cityLabel} />
		{:else if p.embed?.kind === 'calculation'}
			<CalcBars {...calcBars(p.embed.calculation)} />
		{/if}
	</div>
{/snippet}

{#snippet feedPosts(feed, first)}
	{#if feed.loading && !feed.posts.length}
		<div class="forums__skeleton">
			<Skeleton kind="post" count={4} label="Loading posts" />
		</div>
	{:else if feed.error}
		<div class="forums__empty">
			<p>{feed.error}</p>
			<Button variant="outline" size="compact" onclick={() => loadFeed(feed)}>Try again</Button>
		</div>
	{:else}
		{#each feed.posts as p, i (p.id)}
			{@const open = feed.openThread === p.id}
			<div id={first ? `post-${p.id}` : undefined} class="forums__item">
				{#if p.poll || p.embed}
					<PostCard
						{...cardProps(feed, p)}
						threadBottom={open}
						divider={!open && i < feed.posts.length - 1}
					>
						{#snippet embed()}{@render embedFor(p)}{/snippet}
					</PostCard>
				{:else}
					<PostCard
						{...cardProps(feed, p)}
						threadBottom={open}
						divider={!open && i < feed.posts.length - 1}
					/>
				{/if}

				{#if open}
					{#each replies[p.id] ?? [] as r (r.id)}
						<PostCard {...cardProps(feed, r)} threadTop threadBottom divider={false} />
					{/each}
					<div class="forums__reply">
						<PostComposer
							avatarSrc={ctx.user?.imageUrl ?? ''}
							placeholder="Reply to {p.handle}…"
							bind:value={feed.replyDraft}
							onpost={() => sendReply(feed, p)}
						/>
					</div>
				{/if}
			</div>
		{:else}
			{@const forum = forumCategories.find((c) => c.id === feed.category)}
			<EmptyState
				image={forum?.icon ?? ''}
				title="Be the first to post"
				note={feed.category === 'all'
					? 'Every deal starts with a question. Ask yours and get answers from people who own rentals.'
					: `Nobody has started a ${forum?.label.toLowerCase() ?? ''} thread yet. Your question could help the next investor.`}
			>
				{#snippet action()}
					<Button variant="primary" onclick={() => startFirstPost(feed)}>
						Write the first post
					</Button>
				{/snippet}
			</EmptyState>
		{/each}
	{/if}
{/snippet}

<main
	class="forums"
	class:forums--framed={framed}
	class:forums--multi={multi}
	style:--forums-count={visibleFeeds.length}
>
	{#if multi}
		<SectionHead title="Forums" level={1} />
	{/if}

	<div class="forums__columns" class:forums__columns--addable={canAddFeed}>
		{#each visibleFeeds as feed, index (feed.key)}
			<FeedColumn
				{framed}
				title={multi ? labelFor(feed.category) : ''}
				onclose={multi && visibleFeeds.length > 1 ? () => closeFeed(feed) : undefined}
			>
				{#snippet tabs()}
					<CategoryTabs
						size={multi ? 'strip' : 'bar'}
						label={multi ? `${labelFor(feed.category)} — pick a forum` : 'Categories'}
						active={feed.category}
						onchange={(id) => setCategory(feed, id)}
					/>
				{/snippet}

				{#if index === 0}
					<PostComposer
						avatarSrc={ctx.user?.imageUrl ?? ''}
						attachments={attachTools}
						bind:attached
						bind:value={inlineDraft}
						onpost={() => {
							composerFor = '';
							openComposer();
						}}
					/>
					{#if notice}<p class="forums__notice" role="status">{notice}</p>{/if}
				{/if}

				{@render feedPosts(feed, index === 0)}
			</FeedColumn>
		{/each}
		{#if canAddFeed}
			<div class="forums__add">
				<Button
					variant="ghost-quiet"
					size="compact"
					shape="circle"
					onclick={addFeed}
					aria-label="Add another feed"
					title="Add another feed"
				>
					<Icon name="columns-plus-right" size={24} />
				</Button>
			</div>
		{/if}
	</div>
</main>

<ThreadComposer
	bind:open={composerOpen}
	mode={composerMode}
	avatarSrc={ctx.user?.imageUrl ?? ''}
	handle={profile?.handle ?? ''}
	category={composerCategory}
	body={composerBody}
	sentiment={composerSentiment}
	listings={composerListings}
	tools={composerTools}
	busy={composerBusy}
	error={composerError}
	onsubmit={submitComposer}
	oncancel={cancelComposer}
/>

<style>
	.forums {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: 38.75rem;
		margin: 0 auto;
		padding: 0 0 3rem;
		font-family: var(--rt-font-family);
	}
	.forums--framed {
		padding: 1rem 1rem 3rem;
	}
	.forums--multi {
		width: 100%;
		max-width: none;
		box-sizing: border-box;
		padding: 1.5rem 2rem 3rem;
	}

	.forums__columns {
		display: flex;
		flex-direction: column;
	}
	.forums--multi .forums__columns {
		display: grid;
		grid-template-columns: repeat(var(--forums-count), minmax(0, 1fr));
		gap: 1rem;
	}
	.forums--multi .forums__columns--addable {
		grid-template-columns: repeat(var(--forums-count), minmax(0, 1fr)) auto;
	}
	.forums__add {
		position: sticky;
		top: 1rem;
		padding-top: 0.25rem;
	}

	.forums__embed {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.forums__notice {
		margin: 0;
		padding: 0.75rem 1.5rem;
		border-bottom: 1px solid var(--rt-line);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.forums__empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.75rem;
		margin: 0;
		padding: 3rem 1.5rem;
		text-align: center;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.forums__empty p {
		margin: 0;
	}
	.forums__skeleton {
		padding: 1.5rem;
	}
</style>
