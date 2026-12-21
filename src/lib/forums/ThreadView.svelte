<script>
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import { signInHref } from '#lib/auth';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import SignInPrompt from '#lib/forums/SignInPrompt.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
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

	let { id, onopen, onback, title = $bindable('Thread') } = $props();

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let post = $state(null);
	let replies = $state([]);
	let loading = $state(true);
	let error = $state('');
	let notFound = $state(false);
	let draft = $state('');
	let profile = $state(null);

	async function load(id) {
		loading = true;
		error = '';
		notFound = false;
		post = null;
		replies = [];
		try {
			post = await api.getPost(id);
			replies = await api.listReplies(id);
		} catch (err) {
			if (err.status === 404) notFound = true;
			else error = err.message;
		} finally {
			loading = false;
		}
	}

	$effect(() => {
		const known = signedIn;
		void known;
		load(id);
	});

	$effect(() => {
		title = post?.parentId ? 'Reply' : 'Thread';
	});

	$effect(() => {
		if (signedIn && !profile)
			api
				.ensureProfile()
				.then((p) => (profile = p))
				.catch(() => {});
	});

	function replace(next) {
		if (post?.id === next.id) post = next;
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
		const input = document.querySelector('#reply input');
		input?.scrollIntoView({ block: 'center', behavior: 'smooth' });
		input?.focus({ preventScroll: true });
	}

	async function sendReply() {
		const body = draft.trim();
		if (!body || !requireSignIn()) return;
		draft = '';
		try {
			const created = await api.reply(post.id, body);
			replies = [...replies, created];
			post = { ...post, comments: post.comments + 1 };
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
			onback?.();
			return;
		}
		replies = replies.filter((r) => r.id !== target.id);
		if (post) post = { ...post, comments: Math.max(0, post.comments - 1) };
	}

	const cardProps = (p) => ({
		avatarSrc: p.avatarSrc,
		handle: p.handle,
		handleHref: profileHref(p.handle),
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
		onview: () => api.recordView(p.id),
		liked: p.myReaction === 'like',
		reposted: p.reposted,
		mine: p.mine,
		onlike: () => toggleLike(p),
		onreply: () => document.getElementById('reply')?.scrollIntoView({ block: 'center' }),
		onrepost: () => toggleRepost(p),
		onshare: () => sharePost(p),
		ondelete: () => askDelete(p)
	});

	const LOADING_POSTS = 3;
</script>

<svelte:head>
	<title>{post ? `${post.handle} on RealTalk` : 'Thread'} · RealTalk</title>
</svelte:head>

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

{#if loading}
	<SkeletonGroup label="Loading thread" count={LOADING_POSTS}>
		{#snippet children(i)}
			<PostCard
				loading
				shares={0}
				views={0}
				threadTop={i > 0}
				threadBottom={i < LOADING_POSTS - 1}
				divider={false}
			/>
		{/snippet}
	</SkeletonGroup>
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
	{#if post.parentId}
		{#if onopen}
			<button type="button" class="thread__parent" onclick={() => onopen(post.parentId)}>
				View the full thread
			</button>
		{:else}
			<a class="thread__parent" href={resolve(`/forums/${post.parentId}`)}>View the full thread</a>
		{/if}
	{/if}
	{#if post.poll || post.embed}
		<PostCard {...cardProps(post)} threadBottom={!!replies.length} divider={!replies.length}>
			{#snippet embed()}{@render embedFor(post)}{/snippet}
		</PostCard>
	{:else}
		<PostCard {...cardProps(post)} threadBottom={!!replies.length} divider={!replies.length} />
	{/if}
	{@render reportFor(post)}
	{#each replies as r, i (r.id)}
		<div id="post-{r.id}">
			{#if r.poll || r.embed}
				<PostCard {...cardProps(r)} threadTop threadBottom={i < replies.length - 1} divider={false}>
					{#snippet embed()}{@render embedFor(r)}{/snippet}
				</PostCard>
			{:else}
				<PostCard
					{...cardProps(r)}
					threadTop
					threadBottom={i < replies.length - 1}
					divider={false}
				/>
			{/if}
			{@render reportFor(r)}
		</div>
	{/each}
	<div id="reply" class="thread__reply">
		{#if ctx.isLoaded && !signedIn}
			<SignInPrompt text="Sign in to reply to {post.handle}." />
		{:else}
			<PostComposer
				avatarSrc={profile?.avatar_url || api.myAvatar(ctx.user)}
				avatarSeed={profile?.handle || api.myAvatarSeed(ctx.user)}
				placeholder={countering ? COUNTER_PROMPT : `Reply to ${post.handle}…`}
				bind:value={draft}
				onpost={sendReply}
			/>
		{/if}
	</div>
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
		padding: var(--rt-space-4) var(--rt-gutter) 0;
		border: 0;
		background: none;
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-blue-text);
		text-decoration: none;
		cursor: pointer;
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
	.thread__reply {
		border-top: 1px solid var(--rt-line);
	}
	@media (max-width: 767px) {
		.thread__reply :global(.rt-post-composer) {
			padding: var(--rt-space-5) var(--rt-gutter);
		}
	}
</style>
