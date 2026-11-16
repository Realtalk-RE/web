<script>
	/**
	 * Someone's profile — canvas artboard 09, opened by tapping a post's author (site map:
	 * "Another user's profile", separate from your own /me). ProfileHeader over ProfileTabs,
	 * then their posts as PostCards in a FeedColumn. Live against GET /api/v1/profiles/{handle}.
	 * Follow / Message stay hidden until there's a social graph behind them — no buttons that
	 * do nothing. Likes and reposts work here like in the forums; Reply opens the thread there.
	 */
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import ProfileHeader from '#lib/components/ProfileHeader/ProfileHeader.svelte';
	import ProfileTabs from '#lib/components/ProfileHeader/ProfileTabs.svelte';
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import CalcBars from '#lib/components/CalcBars/CalcBars.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import * as api from '#lib/forums/api.js';
	import { calcBars, profileHref } from '#lib/forums/embeds.js';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);
	const handle = $derived(page.params.handle);

	let status = $state('loading'); // 'loading' | 'ready' | 'missing' | 'error'
	let error = $state('');
	let profile = $state(null);
	let posts = $state([]);
	let notice = $state('');

	async function load(h) {
		status = 'loading';
		try {
			const result = await api.getPublicProfile(h);
			if (!result) {
				status = 'missing';
				return;
			}
			profile = result.profile;
			posts = result.posts;
			status = 'ready';
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not load this profile.';
			status = 'error';
		}
	}

	// Reload when the handle changes, and once Clerk knows who's looking (so likes show as yours).
	$effect(() => {
		const h = handle;
		if (!ctx.isLoaded) return;
		void signedIn;
		load(h);
	});

	const mine = $derived(posts.some((p) => p.mine));

	function flash(message) {
		notice = message;
		setTimeout(() => notice === message && (notice = ''), 4000);
	}

	const replacePost = (fresh) => (posts = posts.map((p) => (p.id === fresh.id ? fresh : p)));

	async function interact(post, optimistic, call) {
		if (!signedIn) return goto('/auth');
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
			return;
		}
		if (signedIn) interact(p, { ...p, shares: p.shares + 1 }, () => api.share(p.id));
	}

	async function castVote(p, optionId) {
		if (!signedIn) return goto('/auth');
		replacePost(api.withVote(p, optionId));
		try {
			await api.vote(p.poll.id, optionId);
		} catch (err) {
			replacePost(p);
			flash(err.message);
		}
	}

	async function takeBackVote(p) {
		if (!signedIn) return goto('/auth');
		replacePost(api.withVote(p, ''));
		try {
			await api.unvote(p.poll.id);
		} catch (err) {
			replacePost(p);
			flash(err.message);
		}
	}

	const cardProps = (p, i) => ({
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
		divider: i < posts.length - 1,
		onlike: () => toggleLike(p),
		onreply: () => goto(`/forums#post-${p.id}`),
		onrepost: () => toggleRepost(p),
		onshare: () => sharePost(p)
	});

	const postsLabel = (n) => `${n.toLocaleString('en-US')} ${n === 1 ? 'post' : 'posts'}`;
</script>

<svelte:head>
	<title>{profile ? `@${profile.handle}` : handle} · RealTalk</title>
</svelte:head>

{#snippet embedFor(p)}
	<div class="profile__embed">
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

<main class="profile">
	{#if status === 'loading'}
		<Skeleton kind="post" count={3} label="Loading profile" />
	{:else if status === 'missing'}
		<div class="profile__status">
			<h1 class="profile__title">No one goes by @{handle}</h1>
			<p>They may have changed their handle.</p>
			<div>
				<Button variant="outline" onclick={() => goto('/forums')}>Back to the forums</Button>
			</div>
		</div>
	{:else if status === 'error'}
		<div class="profile__status">
			<p>{error}</p>
			<div><Button variant="outline" onclick={() => load(handle)}>Try again</Button></div>
		</div>
	{:else if profile}
		<ProfileHeader
			avatarSrc={profile.avatarSrc}
			name={profile.handle}
			handle="@{profile.handle}"
			meta={[
				{ icon: 'calendar', label: api.joinedLabel(profile.joinedAt) },
				{ icon: 'chat', label: postsLabel(profile.posts) }
			]}
			actions={false}
		/>
		{#if mine}
			<div class="profile__own">
				<Button variant="outline" size="compact" onclick={() => goto('/me')}>
					This is you · Settings
				</Button>
			</div>
		{/if}
		<ProfileTabs tabs={[{ id: 'posts', label: 'Posts' }]} active="posts" />

		<FeedColumn title="">
			{#each posts as p, i (p.id)}
				{#if p.poll || p.embed}
					<PostCard {...cardProps(p, i)}>
						{#snippet embed()}{@render embedFor(p)}{/snippet}
					</PostCard>
				{:else}
					<PostCard {...cardProps(p, i)} />
				{/if}
			{:else}
				<p class="profile__empty">@{profile.handle} hasn't posted yet.</p>
			{/each}
		</FeedColumn>
	{/if}

	{#if notice}<p class="profile__notice" role="status">{notice}</p>{/if}
</main>

<style>
	.profile {
		max-width: 40rem;
		margin: 0 auto;
		padding-bottom: 2rem;
	}
	.profile__status {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 3rem 1.25rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.profile__status p {
		margin: 0;
	}
	.profile__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.profile__own {
		padding: 1rem 2rem 0;
	}
	.profile__embed {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.profile__empty {
		margin: 0;
		padding: 2rem 1.5rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.profile__notice {
		position: fixed;
		left: 50%;
		bottom: 8rem;
		transform: translateX(-50%);
		margin: 0;
		padding: 0.75rem 1.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		box-shadow: var(--rt-shadow-lift);
	}
</style>
