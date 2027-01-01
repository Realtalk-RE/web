<script>
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { signInHref } from '#lib/auth';
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import ProfileHeader from '#lib/components/ProfileHeader/ProfileHeader.svelte';
	import ProfileTabs, { profileTabIcons } from '#lib/components/ProfileHeader/ProfileTabs.svelte';
	import TownView from '#lib/portfolio/TownView.svelte';
	import ReportButton from '#lib/forums/ReportButton.svelte';
	import { me } from '#lib/forums/me.svelte.js';
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import ReceiptPrinter from '#lib/components/ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorReceipt from '#lib/components/Calculator/CalculatorReceipt.svelte';
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import PostManager from '#lib/forums/PostManager.svelte';
	import SocialLinks from '#lib/forums/SocialLinks.svelte';
	import FollowList from '#lib/forums/FollowList.svelte';
	import * as api from '#lib/forums/api.js';
	import { withFounder } from '#lib/people/founder.js';
	import { calcReceipt, profileHref, propertyEmbed } from '#lib/forums/embeds.js';
	import ProfileRail from '#lib/ProfileRail.svelte';
	import { MESSAGING } from '#lib/messages/messages.svelte.js';
	import { messagesHref } from '#lib/messages/model.js';
	import AboutMe from '#lib/profile/AboutMe.svelte';
	import ProfessionFrame from '#lib/profile/ProfessionFrame.svelte';
	import { readAbout } from '#lib/profile/about.js';
	import StoryCircles from '#lib/home/StoryCircles.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
	import { listPublicDoors } from '#lib/portfolio/api.js';
	import { publicDoorRow } from '#lib/portfolio/holdings.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';

	const ctx = useClerkContext();
	const wide = viewportVariant(1024);
	const signedIn = $derived(!!ctx.auth?.userId);
	const handle = $derived(page.params.handle);
	const about = $derived(
		profile && signedIn && me.handle === profile.handle
			? readAbout(ctx.auth.userId)
			: profile?.about
	);

	const LOADING_POSTS = 3;

	let status = $state('loading');
	let profile = $state(null);
	let posts = $state([]);
	let storyPosts = $state([]);
	let notice = $state('');
	let tab = $state('posts');
	let tabLoading = $state(false);
	let mine = $state(false);
	let listOpen = $state(false);
	let listKind = $state('followers');
	let doors = $state([]);
	const profileTabs = [
		...api.PROFILE_TABS,
		{ id: 'town', label: 'Town', icon: profileTabIcons.doors }
	];

	async function load(h) {
		status = 'loading';
		tab = 'posts';
		doors = [];
		try {
			const result = await api.getPublicProfile(h);
			if (!result) {
				status = 'missing';
				return;
			}
			profile = withFounder(result.profile);
			posts = result.posts;
			storyPosts = result.posts;
			mine = result.posts.some((p) => p.mine);
			status = 'ready';
		} catch {
			status = 'error';
		}
	}

	$effect(() => {
		const h = handle;
		if (!ctx.isLoaded) return;
		void signedIn;
		load(h);
	});

	function showList(kind) {
		listKind = kind;
		listOpen = true;
	}

	async function refreshCounts() {
		const result = await api.getPublicProfile(profile.handle).catch(() => null);
		if (result) {
			profile = {
				...profile,
				followers: result.profile.followers,
				following: result.profile.following,
				isFollowing: result.profile.isFollowing
			};
		}
	}

	async function toggleFollow() {
		if (!signedIn) return goto(signInHref());
		const next = !profile.isFollowing;
		const before = profile;
		profile = {
			...profile,
			isFollowing: next,
			followers: Math.max(0, profile.followers + (next ? 1 : -1))
		};
		try {
			const result = await api.setFollow(profile.handle, next);
			profile = { ...profile, isFollowing: result.following, followers: result.followers };
		} catch {
			profile = before;
		}
	}

	async function selectTab(id) {
		if (id === tab) return;
		tab = id;
		if (id === 'town') {
			posts = [];
			return;
		}
		if (id === 'doors') {
			posts = [];
			tabLoading = true;
			try {
				const found = await listPublicDoors(handle);
				if (tab === id) doors = found.map(publicDoorRow);
			} catch (err) {
				if (tab === id) doors = [];
				flash(err instanceof Error ? err.message : 'Could not load this tab.');
			} finally {
				if (tab === id) tabLoading = false;
			}
			return;
		}
		tabLoading = true;
		try {
			const result = await api.getPublicProfile(handle, { tab: id });
			if (tab === id) posts = result?.posts ?? [];
		} catch (err) {
			if (tab === id) posts = [];
			flash(err instanceof Error ? err.message : 'Could not load this tab.');
		} finally {
			if (tab === id) tabLoading = false;
		}
	}

	const emptyTabs = {
		posts: {
			icon: 'chat',
			title: 'No posts yet',
			note: (h) => `When @${h} posts, it shows up here.`
		},
		replies: {
			icon: 'reply',
			title: 'No replies yet',
			note: (h) => `When @${h} replies, it shows up here.`
		},
		articles: {
			icon: 'today',
			title: 'No takes on stories yet',
			note: (h) => `When @${h} weighs in on a story, it shows up here.`
		},
		doors: { icon: 'home', title: 'No public doors', note: (h) => `@${h} hasn’t shared any.` }
	};

	function flash(message) {
		notice = message;
		setTimeout(() => notice === message && (notice = ''), 4000);
	}

	const replacePost = (fresh) => (posts = posts.map((p) => (p.id === fresh.id ? fresh : p)));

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
		if (!signedIn) return goto(signInHref());
		replacePost(api.withVote(p, optionId));
		try {
			await api.vote(p.poll.id, optionId);
		} catch (err) {
			replacePost(p);
			flash(err.message);
		}
	}

	async function takeBackVote(p) {
		if (!signedIn) return goto(signInHref());
		replacePost(api.withVote(p, ''));
		try {
			await api.unvote(p.poll.id);
		} catch (err) {
			replacePost(p);
			flash(err.message);
		}
	}

	let manager = $state();

	function dropPost(p) {
		posts = posts.filter((x) => x.id !== p.id);
		if (profile && tab === 'posts') profile = { ...profile, posts: Math.max(0, profile.posts - 1) };
	}

	const cardProps = (p, i) => ({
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
		divider: i < posts.length - 1,
		onlike: () => toggleLike(p),
		onreply: () => goto(`/forums/${p.id}`),
		onrepost: () => toggleRepost(p),
		onshare: () => sharePost(p),
		onedit: () => manager.edit(p),
		ondelete: () => manager.remove(p)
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
	</div>
{/snippet}

<main class="profile">
	{#if status === 'missing'}
		<EmptyState
			fill
			icon="account"
			title="No one goes by @{handle}"
			note="They may have changed their handle."
		></EmptyState>
	{:else if status === 'error'}
		<EmptyState
			fill
			icon="refresh"
			title="This profile didn’t load"
			note="Nothing was lost. Try again in a moment."
		>
			{#snippet action()}
				<Button onclick={() => load(handle)}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else}
		{#if mine && status === 'ready'}
			<div class="profile__own">
				<Button variant="ghost" size="compact" onclick={() => goto('/me/profile')}>
					This is you · Edit your profile
				</Button>
			</div>
		{/if}
		<div class="profile__layout">
			<div class="profile__page">
				{#if status === 'loading'}
					<SkeletonGroup label="Loading profile">
						<ProfileHeader loading handle="@{handle}" actions messageable={false} />
						{#if me.handle !== handle}
							<div class="profile__report">
								<ReportButton kind="profile" id={handle} label="Report profile" />
							</div>
						{/if}
						<div class="profile__tabs"><ProfileTabs tabs={profileTabs} active={tab} /></div>
						<div class="profile__feed">
							<FeedColumn title="">
								{#each { length: LOADING_POSTS }, i (i)}
									<PostCard loading shares={0} views={0} divider={i < LOADING_POSTS - 1} />
								{/each}
							</FeedColumn>
						</div>
					</SkeletonGroup>
				{:else}
					<ProfessionFrame profession={about.profession}>
						<ProfileHeader
							avatarSrc={profile.avatarSrc}
							name={profile.displayName || profile.handle}
							handle="@{profile.handle}"
							bio={profile.bio}
							meta={[
								...(profile.location ? [{ icon: 'pin', label: profile.location }] : []),
								{ icon: 'calendar', label: api.joinedLabel(profile.joinedAt) },
								{ icon: 'chat', label: postsLabel(profile.posts) }
							]}
							followers={profile.followers}
							following={profile.following}
							isFollowing={profile.isFollowing}
							actions
							followable={!mine}
							messageable={MESSAGING && !mine}
							onmessage={() => goto(messagesHref(profile.handle))}
							onfollow={toggleFollow}
							onfollowers={() => showList('followers')}
							onfollowing={() => showList('following')}
						/>
					</ProfessionFrame>
					<FollowList
						bind:open={listOpen}
						handle={profile.handle}
						kind={listKind}
						{signedIn}
						onchange={refreshCounts}
					/>
					<SocialLinks {profile} />
					<AboutMe {about} />
					<StoryCircles posts={storyPosts} only={profile.handle} />
					{#if me.handle !== profile.handle}
						<div class="profile__report">
							<ReportButton
								kind="profile"
								id={profile.handle}
								label="Report profile"
								ondone={flash}
							/>
						</div>
					{/if}
					<div class="profile__tabs">
						<ProfileTabs tabs={profileTabs} active={tab} onchange={selectTab} />
					</div>
					<div class="profile__feed">
						<FeedColumn title="">
							{#if tabLoading}
								<SkeletonGroup label="Loading {tab}" count={tab === 'doors' ? 1 : LOADING_POSTS}>
									{#snippet children(i)}
										{#if tab === 'doors'}
											<PortfolioList loading addLabel="" />
										{:else}
											<PostCard loading shares={0} views={0} divider={i < LOADING_POSTS - 1} />
										{/if}
									{/snippet}
								</SkeletonGroup>
							{:else if tab === 'town'}
								<TownView {handle} />
							{:else if tab === 'doors' && doors.length}
								<PortfolioList properties={doors} addLabel="" />
							{:else}
								{#each posts as p, i (p.id)}
									{#if p.poll || p.embed}
										<PostCard {...cardProps(p, i)}>
											{#snippet embed()}{@render embedFor(p)}{/snippet}
										</PostCard>
									{:else}
										<PostCard {...cardProps(p, i)} />
									{/if}
								{:else}
									{@const empty = emptyTabs[tab]}
									<EmptyState
										icon={empty.icon}
										title={empty.title}
										note={empty.note(profile.handle)}
									></EmptyState>
								{/each}
							{/if}
						</FeedColumn>
					</div>
				{/if}
			</div>
			{#if wide.variant === 'desktop'}
				<div class="profile__rail"><ProfileRail exclude={handle} /></div>
			{/if}
		</div>
	{/if}

	{#if notice}<p class="profile__notice" role="status">{notice}</p>{/if}
</main>

<PostManager bind:this={manager} onupdated={replacePost} ondeleted={dropPost} />

<style>
	.profile__page :global(.rt-profile-header) {
		--rt-profile-avatar: 11rem;
	}
	@media (max-width: 767px) {
		.profile__page :global(.rt-profile-header) {
			--rt-profile-avatar: 7rem;
		}
	}
	.profile {
		padding: 0 0 var(--rt-space-8);
	}
	.profile__feed {
		--rt-container-inset: var(--rt-gutter);
	}
	.profile__own {
		padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-2);
	}
	.profile__embed {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.profile__notice {
		position: fixed;
		left: 50%;
		bottom: 8rem;
		transform: translateX(-50%);
		margin: 0;
		padding: var(--rt-space-4) var(--rt-gutter);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		box-shadow: var(--rt-shadow-lift);
	}
	.profile__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.profile__rail {
		padding-top: var(--rt-space-4);
	}
	@media (min-width: 768px) {
		.profile__page {
			border-inline: 1px solid var(--rt-line);
		}
	}
	@media (min-width: 1024px) {
		.profile__layout {
			grid-template-columns: minmax(0, 1fr) 22rem;
			gap: var(--rt-space-6);
			padding: 0 var(--rt-gutter);
		}
	}
	.profile__report {
		display: flex;
		justify-content: flex-end;
	}
</style>
