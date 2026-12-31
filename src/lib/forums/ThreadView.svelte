<script>
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import { signInHref } from '#lib/auth';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import { savedPost } from '#lib/forums/savedPost.js';
	import { loadSaved } from '#lib/home/saved.svelte.js';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import SignInPrompt from '#lib/forums/SignInPrompt.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import BeforeAfterPost from '#lib/forums/BeforeAfterPost.svelte';
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { calcReceipt, profileHref, propertyEmbed } from '#lib/forums/embeds.js';
	import Verdict from '#lib/forums/Verdict.svelte';
	import ReportButton from '#lib/forums/ReportButton.svelte';
	import { COUNTER_PROMPT, isVerdict } from '#lib/calculators/reviewDeal.js';
	import * as api from '#lib/forums/api.js';
	import { threadTitle } from '#lib/seo/thread.js';
	import { forumContext } from '#lib/forums/wall.js';
	import { tick, untrack } from 'svelte';
	import { AI_DRAFT, AI_MENTION, asksAi, isAi, withAiMention } from '#lib/forums/realtalkAi.js';
	import {
		addedTo,
		answerSample,
		isThinking,
		replyToSample,
		threadOf
	} from '#lib/forums/sampleThreads.svelte.js';

	let {
		id,
		seed = null,
		seedReplies = [],
		askAi = false,
		onopen,
		onback,
		onchange,
		ondeleted
	} = $props();

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let post = $state(untrack(() => (seed?.id === id ? seed : null)));
	let replies = $state(untrack(() => (seed?.id === id ? seedReplies : [])));
	let loading = $state(untrack(() => seed?.id !== id));
	let repliesLoading = $state(false);
	let error = $state('');
	let notFound = $state(false);
	let draft = $state(untrack(() => (askAi ? AI_DRAFT : '')));
	let profile = $state(null);

	const shownReplies = $derived(
		post?.mock ? threadOf(post).map((r) => changedReplies[r.id] ?? r) : replies
	);
	let changedReplies = $state({});
	const newReplies = $derived(post?.mock ? addedTo(post).length : 0);

	let run = 0;

	async function load(id) {
		const mine = (run += 1);
		const known = seed?.id === id ? seed : null;
		error = '';
		notFound = false;
		if (post?.id !== id) {
			post = known;
			replies = [];
		}
		loading = !post;
		if (known?.mock) return;
		repliesLoading = !replies.length;
		try {
			const [fresh, thread] = await Promise.all([api.getPost(id), api.listReplies(id)]);
			if (mine !== run) return;
			post = fresh;
			replies = thread;
			onchange?.(fresh);
		} catch (err) {
			if (mine !== run) return;
			if (err.status === 404) notFound = true;
			else error = err.message;
		} finally {
			if (mine === run) {
				loading = false;
				repliesLoading = false;
			}
		}
	}

	$effect(loadSaved);

	$effect(() => {
		void signedIn;
		const wanted = id;
		untrack(() => load(wanted));
	});

	$effect(() => {
		if (signedIn && !profile)
			api
				.ensureProfile()
				.then((p) => (profile = p))
				.catch(() => {});
	});

	function replace(next) {
		if (post?.id === next.id) {
			post = next;
			onchange?.(next);
		} else if (next.mock) changedReplies[next.id] = next;
		replies = replies.map((r) => (r.id === next.id ? next : r));
	}

	function requireSignIn() {
		if (signedIn) return true;
		goto(signInHref());
		return false;
	}

	async function interact(target, optimistic, call) {
		if (!requireSignIn()) return;
		replace(optimistic);
		if (target.mock) return;
		try {
			await call();
		} catch (err) {
			replace(target);
			notify(err.message, { record: false });
		}
	}

	const toggleLike = (p) => {
		const kind = p.myReaction === 'like' ? '' : 'like';
		interact(p, api.withReaction(p, kind), () => api.setReaction(p.id, kind));
	};
	const toggleRepost = (p) =>
		interact(p, api.withRepost(p, !p.reposted), () => api.setRepost(p.id, !p.reposted));

	async function sharePost(p) {
		if (p.mock) {
			notify('This is a sample post, so there is no link to share.', { record: false });
			return;
		}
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
		if (signedIn) interact(p, { ...p, shares: p.shares + 1 }, () => api.share(p.id));
	}

	async function castVote(p, optionId) {
		if (!requireSignIn()) return;
		replace(api.withVote(p, optionId));
		try {
			await api.vote(p.poll.id, optionId);
		} catch (err) {
			replace(p);
			notify(err.message, { record: false });
		}
	}

	async function takeBackVote(p) {
		replace(api.withVote(p, ''));
		try {
			await api.unvote(p.poll.id);
		} catch (err) {
			replace(p);
			notify(err.message, { record: false });
		}
	}

	let countering = $state(false);

	function startCounter() {
		if (!signedIn) return;
		countering = true;
		focusReply();
	}

	function focusReply() {
		const box = document.getElementById('reply');
		box?.scrollIntoView({ block: 'center', behavior: 'smooth' });
		box?.querySelector('input')?.focus({ preventScroll: true });
	}

	async function askAiHere() {
		draft = withAiMention(draft);
		await tick();
		focusReply();
	}

	$effect(() => {
		if (askAi) tick().then(focusReply);
	});

	async function sendSampleReply(body) {
		draft = '';
		replyToSample(post, {
			body,
			handle: profile?.handle || 'You',
			avatarSrc: profile?.avatar_url || api.myAvatar(ctx.user)
		});
		replace({ ...post, comments: post.comments + 1 });
		if (!asksAi(body)) return;
		const asked = post.id;
		await answerSample(post);
		if (post?.id === asked) replace({ ...post, comments: post.comments + 1 });
	}

	function open(p) {
		if (onopen) onopen(p);
		else goto(`/forums/${p.id}`);
	}

	async function sendReply() {
		const body = draft.trim();
		if (!body || body === AI_MENTION) return;
		if (post.mock) return sendSampleReply(body);
		if (!requireSignIn()) return;
		draft = '';
		try {
			const created = await api.reply(post.id, body);
			replies = [created, ...replies];
			replace({ ...post, comments: post.comments + 1 });
		} catch (err) {
			draft = body;
			notify(err.message, { record: false });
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
			await api.deletePost(target.id);
		} catch (err) {
			deleteError = err.message;
			return false;
		}
		if (post?.id === target.id) {
			ondeleted?.(target.id);
			onback?.();
			return;
		}
		replies = replies.filter((r) => r.id !== target.id);
		if (post) replace({ ...post, comments: Math.max(0, post.comments - 1) });
	}

	const mentionHref = (name) =>
		name === AI_MENTION.slice(1).toLowerCase() ? undefined : `/profile/${name}`;

	const cardProps = (p) => ({
		avatarSrc: p.avatarSrc,
		handle: p.handle,
		handleHref: p.mock ? undefined : profileHref(p.handle),
		time: api.relativeTime(p.createdAt),
		edited: p.edited,
		sentiment: p.sentiment,
		sentimentLabel: p.sentimentLabel,
		body: p.body,
		likes: p.likes,
		comments: p.comments,
		reposts: p.reposts,
		shares: p.shares,
		views: p.views,
		onview: p.mock ? undefined : () => api.recordView(p.id),
		liked: p.myReaction === 'like',
		reposted: p.reposted,
		...savedPost(p),
		mine: p.mine,
		onlike: () => toggleLike(p),
		onrepost: () => toggleRepost(p),
		onshare: () => sharePost(p),
		onai: askAiHere,
		mentionHref,
		ondelete: () => askDelete(p)
	});

	const focalProps = (p) => ({
		...cardProps(p),
		focal: true,
		context: forumContext(p),
		stamp: api.fullTime(p.createdAt),
		onreply: focusReply
	});

	const replyProps = (p) => ({
		...cardProps(p),
		context: isAi(p) ? { icon: 'sparkle', label: 'Sample answer' } : undefined,
		href: p.mock ? undefined : `/forums/${p.id}`,
		onopen: () => open(p),
		onreply: () => open(p)
	});

	const LOADING_REPLIES = 3;
</script>

<svelte:head>
	<title>{post ? threadTitle(post) : 'Thread'} · RealTalk</title>
</svelte:head>

{#snippet thinking()}
	{#if post.mock && isThinking(post.id)}
		<SkeletonGroup label="RealTalk AI is answering" count={1}>
			<PostCard loading shares={0} />
		</SkeletonGroup>
	{/if}
{/snippet}

{#snippet reportFor(p)}
	{#if !p.mine}
		<div class="thread__report">
			<ReportButton
				kind={p.parentId ? 'reply' : 'post'}
				id={p.id}
				ondone={(m) => notify(m, { record: false })}
			/>
		</div>
	{/if}
{/snippet}

{#snippet embedFor(p)}
	{@const verdict = isVerdict(p.poll)}
	<div class="thread__embed">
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
			<PropertyCard {...propertyEmbed(p)} />
		{:else if p.embed?.kind === 'before_after'}
			<BeforeAfterPost photos={p.embed.photos} />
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
				oncounter={startCounter}
			/>
		{/if}
	</div>
{/snippet}

{#snippet loadingReplies()}
	<SkeletonGroup label="Loading replies" count={LOADING_REPLIES}>
		<PostCard loading shares={0} views={0} />
	</SkeletonGroup>
{/snippet}

{#if loading}
	<SkeletonGroup label="Loading post" count={1}>
		<PostCard loading focal shares={0} />
	</SkeletonGroup>
	{@render loadingReplies()}
{:else if notFound}
	<EmptyState
		fill
		icon="chat"
		title="This post isn’t here"
		note="It may have been deleted by its author."
	>
		{#snippet action()}
			<Button variant="outline" onclick={onback}>Back to the feed</Button>
		{/snippet}
	</EmptyState>
{:else if error}
	<EmptyState
		fill
		icon="refresh"
		title="This thread didn’t load"
		note="Nothing was lost. Try again in a moment."
	>
		{#snippet action()}
			<Button onclick={() => load(id)}>Try again</Button>
		{/snippet}
	</EmptyState>
{:else if post}
	{#if post.parentId && !post.mock}
		<a class="thread__parent" href={resolve(`/forums/${post.parentId}`)}>View the full thread</a>
	{/if}
	{#if post.poll || post.embed}
		<PostCard {...focalProps(post)}>
			{#snippet embed()}{@render embedFor(post)}{/snippet}
		</PostCard>
	{:else}
		<PostCard {...focalProps(post)} />
	{/if}
	{#if !post.mock}{@render reportFor(post)}{/if}
	{#if !post.mock || !post.parentId}
		<div id="reply" class="thread__reply">
			{#if ctx.isLoaded && !signedIn && !post.mock}
				<SignInPrompt text="Sign in to reply to {post.handle}." />
			{:else}
				<PostComposer
					avatarSrc={profile?.avatar_url || api.myAvatar(ctx.user)}
					avatarSeed={profile?.handle || api.myAvatarSeed(ctx.user)}
					placeholder={countering ? COUNTER_PROMPT : 'Post your reply'}
					inputLabel="Reply to {post.handle}"
					postLabel="Reply"
					bind:value={draft}
					onpost={sendReply}
				/>
			{/if}
		</div>
		{#if post.mock}
			<p class="thread__note">
				Sample post with sample replies. Anything you add stays on your screen until you reload.
			</p>
		{:else if asksAi(draft)}
			<p class="thread__note">
				RealTalk AI can’t answer on member posts yet. Your reply will still post.
			</p>
		{/if}
		{#if repliesLoading}
			{@render loadingReplies()}
		{/if}
		{#each shownReplies as r, index (r.id)}
			{#if index === newReplies}{@render thinking()}{/if}
			<div id="post-{r.id}">
				{#if r.poll || r.embed}
					<PostCard {...replyProps(r)}>
						{#snippet embed()}{@render embedFor(r)}{/snippet}
					</PostCard>
				{:else}
					<PostCard {...replyProps(r)} />
				{/if}
				{#if !r.mock}{@render reportFor(r)}{/if}
			</div>
		{/each}
		{#if newReplies === shownReplies.length}{@render thinking()}{/if}
	{/if}
{/if}

<ConfirmDialog
	bind:open={deleteOpen}
	title={deleteTarget?.parentId ? 'Delete this reply?' : 'Delete this post?'}
	message="Replies to it go too. This can’t be undone."
	confirmLabel="Delete"
	pendingLabel="Deleting…"
	error={deleteError}
	onconfirm={confirmDelete}
/>

<style>
	.thread__parent {
		display: inline-block;
		padding-block: var(--rt-space-2) 0;
		padding-inline: var(--rt-container-inset, var(--rt-space-4));
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	.thread__embed {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		max-width: 25rem;
	}
	.thread__report {
		display: flex;
		justify-content: flex-end;
		padding: 0 var(--rt-gutter);
	}
	.thread__note {
		margin: 0;
		padding-block: var(--rt-space-4);
		padding-inline: var(--rt-container-inset, var(--rt-space-4));
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
