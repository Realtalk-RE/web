<script>
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { signInHref } from '#lib/auth';
	import { goto } from '$app/navigation';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import SignInPrompt from '#lib/forums/SignInPrompt.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import * as forum from '#lib/forums/api.js';
	import { profileHref } from '#lib/forums/embeds.js';
	import { useClerkContext } from 'svelte-clerk';

	let {
		threadKey,
		href,
		list,
		publish,
		placeholder,
		emptyTitle,
		emptyText,
		label = 'Discussion'
	} = $props();

	const PAGE = 20;
	const NOTICE_MS = 4000;
	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let tab = $state('top');
	let takes = $state([]);
	let hasMore = $state(false);
	let repliesStatus = $state('idle');
	let loadingMore = $state(false);
	let draft = $state('');
	let posting = $state(false);
	let notice = $state('');
	let openThread = $state('');
	let threadReplies = $state({});
	let threadDraft = $state('');

	function flash(message) {
		notice = message;
		setTimeout(() => notice === message && (notice = ''), NOTICE_MS);
	}

	let loadKey = '';
	async function loadReplies(threadId, sort) {
		const key = `${threadId}|${sort}`;
		loadKey = key;
		repliesStatus = 'loading';
		openThread = '';
		try {
			const result = await list({ sort, limit: PAGE });
			if (loadKey !== key) return;
			takes = result.replies;
			hasMore = result.hasMore;
			repliesStatus = 'ready';
		} catch {
			if (loadKey !== key) return;
			repliesStatus = 'error';
		}
	}

	$effect(() => {
		if (!ctx.isLoaded) return;
		void signedIn;
		loadReplies(threadKey, tab);
	});

	async function showMore() {
		const key = loadKey;
		loadingMore = true;
		try {
			const result = await list({ sort: tab, limit: PAGE, offset: takes.length });
			if (loadKey !== key) return;
			const seen = new Set(takes.map((t) => t.id));
			takes = [...takes, ...result.replies.filter((t) => !seen.has(t.id))];
			hasMore = result.hasMore;
		} catch (err) {
			flash(err.message);
		} finally {
			loadingMore = false;
		}
	}

	async function requireMember() {
		if (!signedIn) {
			goto(signInHref());
			return false;
		}
		try {
			await forum.ensureProfile();
			return true;
		} catch (err) {
			flash(err.message);
			return false;
		}
	}

	async function postTake() {
		const body = draft.trim();
		if (!body || posting || !(await requireMember())) return;
		posting = true;
		draft = '';
		try {
			const created = await publish(body);
			takes = [created, ...takes];
		} catch (err) {
			draft = body;
			flash(err.message);
		} finally {
			posting = false;
		}
	}

	const replacePost = (fresh) => {
		takes = takes.map((t) => (t.id === fresh.id ? fresh : t));
		threadReplies = Object.fromEntries(
			Object.entries(threadReplies).map(([id, list]) => [
				id,
				list.map((r) => (r.id === fresh.id ? fresh : r))
			])
		);
	};

	async function interact(post, optimistic, call) {
		if (!signedIn) return goto(signInHref());
		replacePost(optimistic);
		try {
			const fresh = await call();
			if (fresh) replacePost(fresh);
		} catch (err) {
			replacePost(post);
			flash(err.message);
		}
	}

	const toggleLike = (p) => {
		const kind = p.myReaction === 'like' ? '' : 'like';
		interact(p, forum.withReaction(p, kind), () => forum.setReaction(p.id, kind));
	};
	const toggleRepost = (p) =>
		interact(p, forum.withRepost(p, !p.reposted), () => forum.setRepost(p.id, !p.reposted));

	async function sharePost(p) {
		const url = `${window.location.origin}${href}#post-${p.id}`;
		try {
			if (navigator.share) await navigator.share({ title: `${p.handle} on RealTalk`, url });
			else {
				await navigator.clipboard.writeText(url);
				flash('Link copied.');
			}
		} catch {
			return;
		}
		if (signedIn) interact(p, { ...p, shares: p.shares + 1 }, () => forum.share(p.id));
	}

	async function toggleThread(p) {
		if (openThread === p.id) {
			openThread = '';
			return;
		}
		openThread = p.id;
		threadDraft = '';
		try {
			threadReplies = { ...threadReplies, [p.id]: await forum.listReplies(p.id) };
		} catch (err) {
			flash(err.message);
		}
	}

	async function sendReply(p) {
		const body = threadDraft.trim();
		if (!body || !(await requireMember())) return;
		threadDraft = '';
		try {
			const created = await forum.reply(p.id, body);
			threadReplies = { ...threadReplies, [p.id]: [...(threadReplies[p.id] ?? []), created] };
			const parent = takes.find((t) => t.id === p.id);
			if (parent) replacePost({ ...parent, comments: parent.comments + 1 });
		} catch (err) {
			threadDraft = body;
			flash(err.message);
		}
	}

	let deleteTarget = $state(null);
	let deleteOpen = $state(false);
	let deleteError = $state('');

	function askDelete(p) {
		deleteTarget = p;
		deleteError = '';
		deleteOpen = true;
	}

	async function confirmDelete() {
		const target = deleteTarget;
		deleteError = '';
		try {
			await forum.deletePost(target.id);
		} catch (err) {
			deleteError = err.message;
			return false;
		}
		if (openThread === target.id) openThread = '';
		takes = takes
			.filter((t) => t.id !== target.id)
			.map((t) => (t.id === target.parentId ? { ...t, comments: Math.max(0, t.comments - 1) } : t));
		threadReplies = Object.fromEntries(
			Object.entries(threadReplies).map(([id, list]) => [
				id,
				list.filter((r) => r.id !== target.id)
			])
		);
	}

	const cardProps = (p) => ({
		avatarSrc: p.avatarSrc,
		handle: p.handle,
		handleHref: profileHref(p.handle),
		time: forum.relativeTime(p.createdAt),
		edited: p.edited,
		sentiment: p.sentiment,
		sentimentLabel: p.sentimentLabel,
		body: p.body,
		likes: p.likes,
		comments: p.comments,
		reposts: p.reposts,
		shares: p.shares,
		views: p.views,
		onview: () => forum.recordView(p.id),
		liked: p.myReaction === 'like',
		reposted: p.reposted,
		mine: p.mine,
		onlike: () => toggleLike(p),
		onrepost: () => toggleRepost(p),
		onshare: () => sharePost(p),
		ondelete: () => askDelete(p)
	});

	const LOADING_TAKES = 3;
</script>

<section class="discussion" id="discussion" aria-label={label}>
	<div class="discussion__tabs">
		<TopicRail
			variant="tabs"
			{label}
			topics={[
				{ id: 'top', label: 'Top' },
				{ id: 'latest', label: 'Latest' }
			]}
			active={tab}
			onchange={(id) => (tab = id)}
		/>
	</div>
	{#if ctx.isLoaded && !signedIn}
		<SignInPrompt />
	{:else}
		<PostComposer
			avatarSrc={forum.myAvatar(ctx.user)}
			avatarSeed={forum.myAvatarSeed(ctx.user)}
			{placeholder}
			bind:value={draft}
			onpost={postTake}
		/>
	{/if}

	{#if repliesStatus === 'loading' && !takes.length}
		<SkeletonGroup label="Loading the discussion" count={LOADING_TAKES}>
			{#snippet children(i)}
				<PostCard loading shares={0} views={0} divider={i < LOADING_TAKES - 1} />
			{/snippet}
		</SkeletonGroup>
	{:else if repliesStatus === 'error'}
		<EmptyState
			icon="refresh"
			title="Replies didn’t load"
			note="Nothing was lost. Try again in a moment."
		>
			{#snippet action()}
				<Button onclick={() => loadReplies(threadKey, tab)}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else}
		{#each takes as p, i (p.id)}
			{@const open = openThread === p.id}
			<div id="post-{p.id}">
				<PostCard
					{...cardProps(p)}
					threadBottom={open}
					divider={!open && (i < takes.length - 1 || hasMore)}
					onreply={() => toggleThread(p)}
				/>
				{#if open}
					{#each threadReplies[p.id] ?? [] as r (r.id)}
						<PostCard
							{...cardProps(r)}
							threadTop
							threadBottom
							divider={false}
							onreply={() => toggleThread(p)}
						/>
					{/each}
					{#if ctx.isLoaded && !signedIn}
						<SignInPrompt text="Sign in to reply to {p.handle}." />
					{:else}
						<PostComposer
							avatarSrc={forum.myAvatar(ctx.user)}
							avatarSeed={forum.myAvatarSeed(ctx.user)}
							placeholder="Reply to {p.handle}…"
							bind:value={threadDraft}
							onpost={() => sendReply(p)}
						/>
					{/if}
				{/if}
			</div>
		{:else}
			<EmptyState icon="chat" title={emptyTitle} note={emptyText} />
		{/each}

		{#if hasMore}
			<div class="discussion__more">
				<Button variant="tertiary" size="compact" disabled={loadingMore} onclick={showMore}
					>Show more replies</Button
				>
			</div>
		{/if}
	{/if}
	<p class="discussion__notice" role="status">{notice}</p>
</section>

<ConfirmDialog
	bind:open={deleteOpen}
	title="Delete this comment?"
	message="Replies to it go too. This can’t be undone."
	confirmLabel="Delete"
	pendingLabel="Deleting…"
	error={deleteError}
	onconfirm={confirmDelete}
/>

<style>
	.discussion__tabs {
		border-bottom: 1px solid var(--rt-line);
	}

	.discussion__more {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-4);
	}

	.discussion__notice {
		margin: 0;
		padding: 0 var(--rt-space-6) var(--rt-space-5);
		color: var(--rt-ink-2);
	}
	.discussion__notice:empty {
		display: none;
	}
</style>
