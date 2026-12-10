<script>
	import { page } from '$app/state';
	import { signInHref } from '#lib/auth';
	import { resolve } from '$app/paths';
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { calcReceipt, profileHref } from '#lib/forums/embeds.js';
	import Verdict from '#lib/forums/Verdict.svelte';
	import ReportButton from '#lib/forums/ReportButton.svelte';
	import { COUNTER_PROMPT, isVerdict } from '#lib/calculators/reviewDeal.js';
	import * as api from '#lib/forums/api.js';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let post = $state(null);
	let replies = $state([]);
	let loading = $state(true);
	let error = $state('');
	let notFound = $state(false);
	let draft = $state('');
	let profile = $state(null);

	const all = $derived(post ? [post, ...replies] : []);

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
		const id = page.params.id;
		const known = signedIn;
		void known;
		load(id);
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

	const cardProps = (p) => ({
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
		onreply: () => document.getElementById('reply')?.scrollIntoView({ block: 'center' }),
		onrepost: () => toggleRepost(p),
		onshare: () => sharePost(p)
	});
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
			<PropertyCard {...p.embed.property} cityLabel={p.cityLabel} />
		{:else if p.embed?.kind === 'calculation'}
			<ReceiptPrinter animate={false} label="Shared calculation">
				<CalculatorReceipt {...calcReceipt(p.embed.calculation, p.createdAt)} />
			</ReceiptPrinter>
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

<main class="thread">
	<FeedColumn title={post?.parentId ? 'Reply' : 'Thread'} framed>
		<a class="thread__back" href={resolve('/forums')}>All forums</a>
		<p class="thread__rules">
			Keep it real: no street addresses, no tenant names, no pitching.
			<a href="/promise">Our promise</a>
		</p>
		{#if loading}
			<div class="thread__skeleton"><Skeleton kind="post" count={3} label="Loading thread" /></div>
		{:else if notFound}
			<EmptyState
				fill
				icon="chat"
				title="This post isn’t here"
				note="It may have been deleted by its author."
			>
				{#snippet action()}
					<Button variant="outline" onclick={() => goto(resolve('/forums'))}>Back to forums</Button>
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
					<Button onclick={() => load(page.params.id)}>Try again</Button>
				{/snippet}
			</EmptyState>
		{:else if post}
			{#if post.parentId}
				<a class="thread__parent" href={resolve(`/forums/${post.parentId}`)}>View the full thread</a
				>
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
						<PostCard
							{...cardProps(r)}
							threadTop
							threadBottom={i < replies.length - 1}
							divider={false}
						>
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
				<PostComposer
					avatarSrc={profile?.avatar_url || (ctx.user?.imageUrl ?? '')}
					avatarSeed={profile?.handle ?? ''}
					placeholder={countering ? COUNTER_PROMPT : `Reply to ${post.handle}…`}
					bind:value={draft}
					onpost={sendReply}
				/>
			</div>
		{/if}
	</FeedColumn>
</main>

<style>
	.thread {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-5) 0 var(--rt-space-8);
		background: var(--rt-screen);
		font-family: var(--rt-font-family);
	}
	.thread :global(.rt-feed) {
		width: min(100%, 40rem);
	}
	.thread__back,
	.thread__parent {
		display: inline-block;
		padding: var(--rt-space-4) var(--rt-gutter) 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	.thread__rules {
		margin: 0;
		padding: var(--rt-space-3) var(--rt-gutter) 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.thread__rules a {
		color: var(--rt-blue-text);
	}
	.thread__skeleton {
		padding: var(--rt-space-5);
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
		padding: var(--rt-space-4) var(--rt-gutter) 0;
		border-top: 1px solid var(--rt-line);
	}
</style>
