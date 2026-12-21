<script>
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import Seo from '#lib/Seo.svelte';
	import { tick, untrack } from 'svelte';
	import { signInHref } from '#lib/auth';
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import {
		FORUMS,
		FORUM_GROUPS,
		forumById,
		forumOf,
		forumStats,
		serverCategory
	} from '#lib/forums/channels.js';
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import SponsoredSlot from '#lib/ads/SponsoredSlot.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import ThreadComposer from '#lib/components/ThreadComposer/ThreadComposer.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { calcReceipt, profileHref } from '#lib/forums/embeds.js';
	import Verdict from '#lib/forums/Verdict.svelte';
	import { COUNTER_PROMPT, isVerdict } from '#lib/calculators/reviewDeal.js';
	import {
		createListing,
		listListings,
		lookupProperty,
		uploadListingPhoto
	} from '#lib/listings/data.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import * as api from '#lib/forums/api.js';
	import { inferHomeMarket } from '#lib/intent.js';
	import { forumPostBody, getDeal, setForumPost } from '#lib/vault/deals.js';
	import { dealCalculation, withoutDeal } from '#lib/forums/dealEmbed.js';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	const tablet = viewportVariant(640);
	const framed = $derived(tablet.variant === 'desktop');
	const desktop = viewportVariant(1024);

	const forum = $derived(forumById(page.url.searchParams.get('forum') ?? ''));
	const DEFAULT_FEEDS = ['all'];
	let nextKey = 0;
	const newFeed = (category) => ({
		key: nextKey++,
		category,
		sort: 'latest',
		posts: [],
		loading: true,
		error: '',
		loadedFor: '',
		openThread: '',
		countering: '',
		replyDraft: '',
		draft: '',
		attached: []
	});

	let feeds = $state(DEFAULT_FEEDS.map(newFeed));
	let allPosts = $state([]);
	const stats = $derived(forumStats(allPosts));
	let postIn = $state(FORUMS[0].label);
	let notice = $state('');

	const PENDING_POST_KEY = 'rt-pending-post';
	function stashPendingPost(body) {
		try {
			sessionStorage.setItem(PENDING_POST_KEY, body);
		} catch {}
	}
	$effect(() => {
		if (!signedIn) return;
		try {
			const pending = sessionStorage.getItem(PENDING_POST_KEY);
			if (!pending) return;
			sessionStorage.removeItem(PENDING_POST_KEY);
			feeds[0].draft = pending;
		} catch {}
	});

	let linkedDeal = $state('');
	$effect(() => {
		const id = page.url.searchParams.get('deal');
		if (!signedIn || !id || untrack(() => linkedDeal)) return;
		const deal = getDeal(id);
		if (!deal || deal.forumPost) return;
		linkedDeal = id;
		untrack(() => (feeds[0].draft = forumPostBody(deal)));
	});

	const visibleFeeds = $derived(feeds.slice(0, 1));

	$effect(() => {
		const id = forum?.id ?? 'all';
		untrack(() => {
			if (feeds[0].category === id) return;
			feeds[0].category = id;
			feeds[0].openThread = '';
			feeds[0].posts = id === 'all' ? allPosts : allPosts.filter((p) => forumOf(p) === id);
		});
	});

	async function loadFeed(feed) {
		const tag = `${feed.category}|${signedIn}`;
		feed.loadedFor = tag;
		feed.loading = true;
		feed.error = '';
		try {
			const list = await api.listFeed({ limit: 100 });
			allPosts = list;
			if (feed.loadedFor === tag) {
				feed.posts =
					feed.category === 'all' ? list : list.filter((p) => forumOf(p) === feed.category);
			}
		} catch (err) {
			if (feed.loadedFor === tag) feed.error = err.message;
		} finally {
			if (feed.loadedFor === tag) feed.loading = false;
		}
	}

	$effect(() => {
		const tags = visibleFeeds.map((f) => `${f.category}|${signedIn}`);
		untrack(() =>
			visibleFeeds.forEach((f, i) => {
				if (f.loadedFor !== tags[i]) loadFeed(f);
			})
		);
	});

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
		goto(signInHref());
		return false;
	}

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
		const url = `${window.location.origin}/forums/${p.id}`;
		try {
			if (navigator.share) await navigator.share({ title: `${p.handle} on RealTalk`, url });
			else {
				await navigator.clipboard.writeText(url);
				flash('Link copied.');
			}
		} catch {
			return;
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

	let deleteTarget = $state(null);
	let deleteOpen = $state(false);
	let deleteError = $state('');

	function removePost(p) {
		deleteTarget = p;
		deleteError = '';
		deleteOpen = true;
	}

	async function confirmRemovePost() {
		const p = deleteTarget;
		deleteError = '';
		try {
			await api.deletePost(p.id);
		} catch (err) {
			deleteError = err.message;
			return false;
		}
		for (const f of feeds) f.posts = f.posts.filter((x) => x.id !== p.id);
		replies = Object.fromEntries(
			Object.entries(replies).map(([id, list]) => [id, list.filter((r) => r.id !== p.id)])
		);
		const parent = p.parentId && findPost(p.parentId);
		if (parent) replacePost({ ...parent, comments: Math.max(0, parent.comments - 1) });
	}

	let replies = $state({});

	async function toggleReplies(feed, p) {
		if (feed.openThread === p.id) {
			feed.openThread = '';
			return;
		}
		feed.openThread = p.id;
		feed.countering = '';
		feed.replyDraft = '';
		try {
			replies = { ...replies, [p.id]: await api.listReplies(p.id) };
		} catch (err) {
			flash(err.message);
		}
	}

	async function startCounter(feed, p) {
		if (!signedIn) return;
		if (feed.openThread !== p.id) await toggleReplies(feed, p);
		feed.countering = p.id;
		await tick();
		const input = document.querySelector(`[data-reply-for="${feed.key}-${p.id}"] input`);
		input?.scrollIntoView({ block: 'center', behavior: 'smooth' });
		input?.focus({ preventScroll: true });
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

	let composerOpen = $state(false);
	let composerMode = $state('new');
	let composerBody = $state('');
	let composerSentiment = $state('');
	let editing = $state(null);
	let composerBusy = $state(false);
	let composerError = $state('');
	let composerFeed = $state(null);

	const composerForum = $derived(
		forum?.id ?? FORUMS.find((f) => f.label === postIn)?.id ?? 'general'
	);

	let listings = $state([]);
	$effect(() => {
		listListings().then((list) => (listings = list));
	});
	const listingsById = $derived(Object.fromEntries(listings.map((l) => [l.id, l])));

	const attachTools = [
		{ id: 'calc', label: 'Calculation', icon: 'calculator' },
		{ id: 'poll', label: 'Poll', icon: 'poll' },
		{ id: 'listing', label: 'Property', icon: 'home' }
	];
	let composerTools = $state([]);

	function openComposer(feed) {
		const tools = [...feed.attached];
		const body = feed.draft;
		feed.attached = [];
		composerFeed = feed;
		composerTools = tools;
		composerMode = 'new';
		composerBody = body;
		composerSentiment = '';
		composerError = '';
		editing = null;
		composerOpen = true;
	}

	$effect(() => {
		const started = visibleFeeds.find((f) => f.draft || f.attached.length);
		if (started && !untrack(() => composerOpen)) untrack(() => openComposer(started));
	});

	function openEditor(p) {
		composerMode = 'edit';
		composerBody = p.body;
		composerSentiment = p.sentiment;
		composerError = '';
		editing = p;
		composerOpen = true;
	}

	async function postDeal(request, deal) {
		const full = dealCalculation(deal);
		const basic = dealCalculation({ ...deal, calc: null });
		const tries = [full, withoutDeal(full), withoutDeal(basic)];
		for (const [i, calculation] of tries.entries()) {
			try {
				return await api.createPost({ ...request, embed: { kind: 'calculation', calculation } });
			} catch (err) {
				if ((err.status !== 400 && err.status !== 422) || i === tries.length - 1) throw err;
			}
		}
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
				if (!signedIn) {
					stashPendingPost(draft.body);
					goto(signInHref());
					return;
				}
				if (!(await ensureProfile())) throw new Error('Couldn’t load your profile. Try again.');
				const request = {
					...api.toCreateRequest(draft, listingsById),
					category: serverCategory(composerForum, draft.category)
				};
				const deal = linkedDeal && !request.embed && !request.poll ? getDeal(linkedDeal) : null;
				const created = deal ? await postDeal(request, deal) : await api.createPost(request);
				allPosts = [created, ...allPosts];
				if (linkedDeal) {
					setForumPost(linkedDeal, created.id);
					linkedDeal = '';
					flash('Posted. When the feedback is in, mark it complete on your profile.');
				}
				for (const f of feeds) {
					if (f.category === 'all' || f.category === forumOf(created)) {
						f.posts = [created, ...f.posts];
					}
				}
				if (composerFeed) composerFeed.draft = '';
			}
			composerOpen = false;
		} catch (err) {
			composerError = err.message;
		} finally {
			composerBusy = false;
		}
	}

	function cancelComposer() {
		if (composerFeed) composerFeed.draft = '';
	}

	async function createComposerProperty(fields) {
		if (!(await ensureProfile())) throw new Error('Couldn’t load your profile. Try again.');
		const listing = await createListing(fields);
		listings = [listing, ...listings];
		return {
			id: listing.id,
			title: listing.title,
			specs: listing.specs,
			price: listing.price,
			rent: listing.rent,
			image: listing.image,
			imageAlt: listing.imageAlt
		};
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
		views: p.views,
		onview: () => api.recordView(p.id),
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

<Seo
	title="Forums"
	description="Post your deal, get feedback from investors who own rentals, and vote on whether you would buy it."
/>

{#snippet embedFor(p, feed)}
	{@const verdict = isVerdict(p.poll)}
	<div class="forums__embed">
		{#if p.poll && !verdict}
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
			{#if p.embed.calculation?.deal_address}
				<SharedDealCard calculation={p.embed.calculation} createdAt={p.createdAt} />
			{:else}
				<ReceiptPrinter animate={false} label="Shared calculation">
					<CalculatorReceipt {...calcReceipt(p.embed.calculation, p.createdAt)} />
				</ReceiptPrinter>
			{/if}
		{/if}
		{#if verdict}
			<Verdict
				poll={p.poll}
				onvote={(id) => castVote(p, id)}
				onunvote={() => takeBackVote(p)}
				oncounter={() => startCounter(feed, p)}
			/>
		{/if}
	</div>
{/snippet}

{#snippet feedPosts(feed, first)}
	{#if feed.loading && !feed.posts.length}
		<div class="forums__skeleton">
			<Skeleton kind="post" count={4} label="Loading posts" />
		</div>
	{:else if feed.error}
		<EmptyState
			icon="refresh"
			title="Posts didn’t load"
			note="Nothing was lost. Try again in a moment."
		>
			{#snippet action()}
				<Button onclick={() => loadFeed(feed)}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else}
		{@const sorted = api.sortPosts(feed.posts, feed.sort)}
		{#each sorted as p, i (p.id)}
			{@const open = feed.openThread === p.id}
			<div id={first ? `post-${p.id}` : undefined} class="forums__item">
				{#if p.poll || p.embed}
					<PostCard
						{...cardProps(feed, p)}
						threadBottom={open}
						divider={!open && i < sorted.length - 1}
					>
						{#snippet embed()}{@render embedFor(p, feed)}{/snippet}
					</PostCard>
				{:else}
					<PostCard
						{...cardProps(feed, p)}
						threadBottom={open}
						divider={!open && i < sorted.length - 1}
					/>
				{/if}

				{#if open}
					{#each replies[p.id] ?? [] as r (r.id)}
						<PostCard {...cardProps(feed, r)} threadTop threadBottom divider={false} />
					{/each}
					<a class="forums__open" href={resolve(`/forums/${p.id}`)}>Open full thread</a>
					<div class="forums__reply" data-reply-for="{feed.key}-{p.id}">
						<PostComposer
							avatarSrc={profile?.avatar_url || (ctx.user?.imageUrl ?? '')}
							avatarSeed={profile?.handle ?? ''}
							placeholder={feed.countering === p.id ? COUNTER_PROMPT : `Reply to ${p.handle}…`}
							bind:value={feed.replyDraft}
							onpost={() => sendReply(feed, p)}
						/>
					</div>
				{/if}
			</div>
			{#if i === 2}<SponsoredSlot topic="forums" />{/if}
		{:else}
			<EmptyState
				icon="chat"
				title="Be the first to post"
				note={feed.category === 'all'
					? 'Every deal starts with a question. Ask yours and get answers from people who own rentals.'
					: `Nobody has posted in ${forum?.label ?? 'this forum'} yet. Your question could help the next investor.`}
			>
				{#snippet action()}
					<Button variant="primary" onclick={() => openComposer(feed)}>Write the first post</Button>
				{/snippet}
			</EmptyState>
		{/each}
	{/if}
{/snippet}

<main
	class="forums"
	class:forums--framed={framed}
	class:forums--split={!forum && desktop.variant === 'desktop'}
>
	<header class="forums__head">
		{#if forum}
			<a class="forums__back" href={resolve('/forums')}>All forums</a>
			<SectionHead title={forum.label} level={1} size="display" />
			<p class="forums__intro">{forum.blurb}</p>
		{:else}
			<SectionHead title="Forums" level={1} size="display" />
			<p class="forums__intro">
				Ask questions, post your deals and learn from investors who own rentals.
			</p>
		{/if}
	</header>

	{#if !forum}
		<div class="forums__directory">
			{#each FORUM_GROUPS as group (group.id)}
				<section class="forums__group" aria-label={group.title}>
					<SectionHead level={2}>
						{#snippet heading()}
							<h2 class="forums__group-title">
								<Icon name={group.icon} size={22} />
								{group.title}
							</h2>
						{/snippet}
					</SectionHead>
					<div>
						{#each group.forums as f, i (f.id)}
							{@const stat = stats[f.id]}
							<ListRow
								href="/forums?forum={f.id}"
								title={f.label}
								sub={f.blurb}
								amount={stat.count ? `${stat.count} ${stat.count === 1 ? 'post' : 'posts'}` : ''}
								amountSub={stat.latest ? api.relativeTime(stat.latest) : ''}
								divider={i < group.forums.length - 1}
							>
								{#snippet leading()}
									<span class="forums__icon"><Icon name={f.icon} size={20} /></span>
								{/snippet}
							</ListRow>
						{/each}
					</div>
				</section>
			{/each}
		</div>
	{/if}

	<div class="forums__columns">
		{#each visibleFeeds as feed, index (feed.key)}
			<FeedColumn {framed} title={forum ? '' : 'Latest in every forum'}>
				{#snippet filter()}
					<SortMenu
						label="Sort posts"
						options={api.sortOptions}
						value={feed.sort}
						onchange={(id) => (feed.sort = id)}
					/>
				{/snippet}

				{#snippet pinned()}
					{#if !forum}
						<div class="forums__post-in">
							<Select label="Post in" options={FORUMS.map((f) => f.label)} bind:value={postIn} />
						</div>
					{/if}
					<PostComposer
						avatarSrc={profile?.avatar_url || (ctx.user?.imageUrl ?? '')}
						avatarSeed={profile?.handle ?? ''}
						placeholder={forum ? `Post in ${forum.label}` : 'Ask the forum or share a deal'}
						attachments={attachTools}
						bind:attached={feed.attached}
						bind:value={feed.draft}
						onpost={() => openComposer(feed)}
						onopen={() => openComposer(feed)}
					/>
				{/snippet}

				{#if index === 0 && notice}<p class="forums__notice" role="status">{notice}</p>{/if}

				{@render feedPosts(feed, index === 0)}
			</FeedColumn>
		{/each}
	</div>
</main>

<ThreadComposer
	bind:open={composerOpen}
	mode={composerMode}
	avatarSrc={profile?.avatar_url || (ctx.user?.imageUrl ?? '')}
	handle={profile?.handle ?? ''}
	category={composerForum}
	cityLabel={composerMode === 'new' ? (inferHomeMarket()?.code ?? '') : ''}
	body={composerBody}
	sentiment={composerSentiment}
	listings={composerListings}
	lookupProperty={signedIn ? lookupProperty : undefined}
	createProperty={signedIn ? createComposerProperty : undefined}
	uploadPropertyPhoto={signedIn ? uploadListingPhoto : undefined}
	tools={composerTools}
	busy={composerBusy}
	error={composerError}
	onsubmit={submitComposer}
	oncancel={cancelComposer}
/>

<ConfirmDialog
	bind:open={deleteOpen}
	title={deleteTarget?.parentId ? 'Delete this reply?' : 'Delete this post?'}
	message="Replies to it go too. This can’t be undone."
	confirmLabel="Delete"
	pendingLabel="Deleting…"
	error={deleteError}
	onconfirm={confirmRemovePost}
/>

<style>
	.forums {
		display: flex;
		flex-direction: column;
		max-width: 38.75rem;
		margin: 0 auto;
		padding: 0 0 var(--rt-space-7);
		font-family: var(--rt-font-family);
	}
	.forums--framed {
		padding: 0 0 var(--rt-space-7);
	}
	.forums__columns {
		display: flex;
		flex-direction: column;
	}

	.forums--split {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		align-items: start;
		gap: var(--rt-space-7);
		max-width: var(--rt-width-max);
	}
	.forums--split .forums__head {
		grid-column: 1 / -1;
	}

	.forums__head {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-4);
	}
	.forums__intro {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.forums__back {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	.forums__group-title {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.forums__icon {
		display: grid;
		place-items: center;
		width: var(--rt-space-7);
		height: var(--rt-space-7);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
		color: var(--rt-blue);
	}
	.forums__group {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4) var(--rt-gutter);
	}
	.forums__post-in {
		padding: var(--rt-space-3) var(--rt-gutter) 0;
	}

	.forums__embed {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}

	.forums__notice {
		margin: 0;
		padding: var(--rt-space-4) var(--rt-gutter);
		border-bottom: 1px solid var(--rt-line);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.forums__skeleton {
		padding: var(--rt-space-5);
	}
	.forums__open {
		display: inline-block;
		padding: var(--rt-space-2) var(--rt-gutter);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-blue-text);
		text-decoration: none;
	}
</style>
