<script>
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import AvatarPicker from '#lib/components/AvatarPicker/AvatarPicker.svelte';
	import {
		DEFAULT_AVATAR_COMBINATIONS,
		defaultAvatarIndexFromSrc,
		defaultAvatarToken
	} from '#lib/components/Avatar/defaultAvatar.js';
	import EditSheet from '#lib/components/EditSheet/EditSheet.svelte';
	import ProfileHeader from '#lib/components/ProfileHeader/ProfileHeader.svelte';
	import ProfileTabs from '#lib/components/ProfileHeader/ProfileTabs.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import NotificationRow from '#lib/components/NotificationRow/NotificationRow.svelte';
	import { notify, toasts, clearActivity, removeActivity } from '#lib/toast/toast.svelte.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import * as forum from '#lib/forums/api.js';
	import PostManager from '#lib/forums/PostManager.svelte';
	import SocialLinks from '#lib/forums/SocialLinks.svelte';
	import { SOCIAL_NETWORKS, normaliseSocialLink, socialLinkProblem } from '#lib/forums/socials.js';
	import { profileHref } from '#lib/forums/embeds.js';
	import { inferHomeMarket } from '#lib/intent.js';
	import AboutMe from '#lib/profile/AboutMe.svelte';
	import AboutSheet from '#lib/profile/AboutSheet.svelte';
	import ForYouList from '#lib/profile/ForYouList.svelte';
	import NearYou from '#lib/profile/NearYou.svelte';
	import ProfessionFrame from '#lib/profile/ProfessionFrame.svelte';
	import Updates from '#lib/profile/Updates.svelte';
	import { emptyAbout, readAbout, saveAbout } from '#lib/profile/about.js';
	import { listPortfolio } from '#lib/portfolio/api.js';
	import NewPost from '#lib/forums/NewPost.svelte';
	import PostComposer from '#lib/components/PostCard/PostComposer.svelte';
	import StoryCircles from '#lib/home/StoryCircles.svelte';
	import { addLive, live, watchLive } from '#lib/live/live.svelte.js';
	import ProfileDeals from '#lib/vault/ProfileDeals.svelte';
	import WorkWindows from '#lib/vault/WorkWindows.svelte';
	import WatchRail from '#lib/vault/WatchRail.svelte';
	import { reminders } from '#lib/vault/reminders.svelte.js';
	import { listDeals, onDealChange } from '#lib/vault/deals.js';
	import MyDoors from '#lib/portfolio/MyDoors.svelte';
	import { onMount, tick, untrack } from 'svelte';

	let { data } = $props();

	const profileTabs = [
		...forum.PROFILE_TABS.map((t) => (t.id === 'doors' ? { ...t, label: 'My doors' } : t)),
		{ id: 'activity', label: 'Activity' }
	];

	const ctx = useClerkContext();
	const wide = viewportVariant(1024);
	const viewport = viewportVariant();
	const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

	const LOADING_POSTS = 3;
	const OWN_TABS = ['activity', 'doors'];
	const openSettings = () => goto('/me/settings/account');

	let promptedSignIn = false;
	let status = $state('loading');
	let profile = $state(null);
	let joinedAt = $state('');
	let postCount = $state(0);
	let posts = $state([]);
	const askedTab = $derived(
		profileTabs.some((t) => t.id === page.url.searchParams.get('tab'))
			? page.url.searchParams.get('tab')
			: 'posts'
	);
	let tab = $state(untrack(() => askedTab));
	const signedOut = $derived(ctx.isLoaded && !ctx.auth.userId);
	const waiting = $derived(status === 'loading' || !profile);
	let tabLoading = $state(false);
	let doorCount = $state(0);
	let deals = $state([]);
	let propertyCount = $state(0);
	let about = $state(emptyAbout());
	let aboutSheet = $state();
	const COVER = '/design/covers/desert-skyline.svg';

	onMount(() => {
		deals = listDeals();
		return onDealChange(() => (deals = listDeals()));
	});

	const stats = $derived([
		{ label: postCount === 1 ? 'Post' : 'Posts', value: postCount },
		{ label: doorCount === 1 ? 'Door' : 'Doors', value: doorCount },
		{ label: deals.length === 1 ? 'Deal' : 'Deals', value: deals.length }
	]);

	let sheet = $state('');
	let saving = $state(false);
	let sheetError = $state('');
	let draft = $state({
		displayName: '',
		handle: '',
		bio: '',
		instagram: '',
		linkedin: '',
		x: '',
		youtube: '',
		website: ''
	});
	let photoFile = $state(null);
	let photoPreview = $state('');
	let photoPicker = $state(null);
	let chosenAvatar = $state(null);
	let avatarOptions = $state([]);

	const clerkName = $derived([ctx.user?.firstName, ctx.user?.lastName].filter(Boolean).join(' '));
	const avatarSrc = $derived(profile?.avatar_url || forum.myAvatar(ctx.user));
	const shownName = $derived(profile?.display_name || clerkName || profile?.handle || '');

	function countDoors(properties) {
		propertyCount = properties.length;
		doorCount = properties.reduce((total, p) => total + p.units, 0);
	}

	$effect(() => {
		if (status !== 'ready' || page.url.hash !== '#notifications') return;
		tick().then(() => document.getElementById('notifications')?.scrollIntoView());
	});

	function keepAbout(next) {
		about = saveAbout(ctx.auth.userId, next);
		record('Profile saved.', 'account');
	}

	async function load() {
		status = 'loading';
		try {
			profile = await forum.ensureProfile();
			about = readAbout(ctx.auth.userId);
			const mine = await forum.getPublicProfile(profile.handle);
			joinedAt = mine?.profile.joinedAt ?? '';
			postCount = mine?.profile.posts ?? 0;
			posts = OWN_TABS.includes(tab) ? [] : (mine?.posts ?? []);
			status = 'ready';
			listPortfolio()
				.then(({ properties }) => countDoors(properties))
				.catch(() => {});
		} catch {
			status = 'error';
		}
	}

	$effect(() => {
		if (ctx.isLoaded && ctx.auth.userId && !profile) load();
	});

	$effect(() => {
		if (!ctx.isLoaded || ctx.auth.userId || promptedSignIn) return;
		if (viewport.variant !== 'mobile' || tab === 'doors') return;
		promptedSignIn = true;
		goto(signInHref());
	});

	$effect(() => {
		const id = askedTab;
		untrack(() => profile && selectTab(id));
	});

	let tabsRow = $state();

	$effect(() => {
		tab;
		const strip = tabsRow?.querySelector('[role="tablist"]');
		const picked = strip?.querySelector('[aria-selected="true"]');
		if (!picked) return;
		const box = picked.getBoundingClientRect();
		const view = strip.getBoundingClientRect();
		if (box.left >= view.left && box.right <= view.right) return;
		strip.scrollLeft += box.left - view.left - (view.width - box.width) / 2;
	});

	const pickTab = (id) =>
		goto(id === 'posts' ? '/me/profile' : `/me/profile?tab=${id}`, {
			replace: true,
			reset: false
		});

	async function selectTab(id) {
		if (id === tab) return;
		tab = id;
		if (OWN_TABS.includes(id)) {
			tabLoading = false;
			posts = [];
			return;
		}
		tabLoading = true;
		try {
			const result = await forum.getPublicProfile(profile.handle, { tab: id });
			if (tab === id) posts = result?.posts ?? [];
		} catch (err) {
			if (tab === id) posts = [];
			flash(err instanceof Error ? err.message : 'We couldn’t load this tab.');
		} finally {
			if (tab === id) tabLoading = false;
		}
	}

	const emptyTabs = {
		posts: {
			icon: 'chat',
			title: 'Your posts land here',
			note: 'Share a deal, a number or a question.',
			action: 'Write your first post',
			run: () => newPost.start()
		},
		replies: {
			icon: 'reply',
			title: 'Your replies land here',
			note: 'Got a number that disagrees? Say so with a source.',
			action: 'Find a post',
			href: '/'
		},
		articles: {
			icon: 'today',
			title: 'Your takes on stories land here',
			note: 'Say what a story means for you.',
			action: 'Read the news',
			href: '/'
		}
	};

	const flash = (message) => notify(message, { record: false });
	const record = (message, icon) => notify(message, { icon });

	const activityLabel = (at) => forum.relativeTime(new Date(at).toISOString());

	const meta = $derived(
		[
			(profile?.location || inferHomeMarket()?.place) && {
				icon: 'pin',
				label: profile?.location || inferHomeMarket()?.place
			},
			joinedAt && { icon: 'calendar', label: forum.joinedLabel(joinedAt) }
		].filter(Boolean)
	);

	function openDetails() {
		draft = {
			displayName: profile.display_name || clerkName,
			handle: profile.handle,
			bio: profile.bio,
			...Object.fromEntries(SOCIAL_NETWORKS.map(({ id }) => [id, profile[id] ?? '']))
		};
		sheetError = '';
		sheet = 'details';
	}

	const AVATAR_OPTION_COUNT = 18;

	function shuffleAvatarOptions() {
		const picked = new Set();
		const current = defaultAvatarIndexFromSrc(profile?.avatar_url);
		if (current !== null) picked.add(current);
		while (picked.size < AVATAR_OPTION_COUNT) {
			picked.add(Math.floor(Math.random() * DEFAULT_AVATAR_COMBINATIONS));
		}
		avatarOptions = [...picked];
	}

	function chooseAvatar(index) {
		chosenAvatar = index;
		photoFile = null;
		if (photoPreview) URL.revokeObjectURL(photoPreview);
		photoPreview = '';
		sheetError = '';
	}

	function openPhoto() {
		photoFile = null;
		photoPreview = '';
		chosenAvatar = null;
		shuffleAvatarOptions();
		sheetError = '';
		sheet = 'photo';
	}

	function closeSheet() {
		if (saving) return;
		sheet = '';
		if (photoPreview) URL.revokeObjectURL(photoPreview);
		photoPreview = '';
	}

	function tooLong(field, label) {
		const limit = forum.PROFILE_LIMITS[field];
		return [...draft[field].trim()].length > limit
			? `${label} can be ${limit} characters at most.`
			: '';
	}

	async function saveDetails() {
		const handle = draft.handle.trim().replace(/^@/, '').toLowerCase();
		const socials = Object.fromEntries(
			SOCIAL_NETWORKS.map(({ id }) => [id, normaliseSocialLink(draft[id])])
		);
		sheetError =
			(!forum.HANDLE_PATTERN.test(handle) &&
				'Handles use 2–30 lowercase letters, numbers or underscores.') ||
			tooLong('displayName', 'Your name') ||
			tooLong('bio', 'Your bio') ||
			SOCIAL_NETWORKS.map(({ id }) => socialLinkProblem(id, socials[id])).find(Boolean) ||
			'';
		if (sheetError) return;
		saving = true;
		try {
			profile = await forum.saveProfile({
				handle,
				avatarUrl: profile.avatar_url,
				displayName: draft.displayName.trim(),
				bio: draft.bio.trim(),
				location: inferHomeMarket()?.place ?? profile.location,
				...socials
			});
			sheet = '';
			record('Profile saved.', 'account');
		} catch (err) {
			sheetError = err.status === 409 ? `@${handle} is taken. Try another.` : err.message;
		} finally {
			saving = false;
		}
	}

	function pickPhoto(event) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (!file) return;
		if (!file.type.startsWith('image/')) {
			sheetError = 'Pick a photo: JPG, PNG or WebP.';
			return;
		}
		if (file.size > MAX_PHOTO_BYTES) {
			sheetError = 'That photo is over 10 MB. Pick a smaller one.';
			return;
		}
		if (photoPreview) URL.revokeObjectURL(photoPreview);
		sheetError = '';
		photoFile = file;
		chosenAvatar = null;
		photoPreview = URL.createObjectURL(file);
	}

	async function savePhoto() {
		if (!photoFile && chosenAvatar === null) {
			sheetError = 'Choose a photo or an avatar first.';
			return;
		}
		saving = true;
		try {
			let avatarUrl;
			if (chosenAvatar !== null) {
				avatarUrl = defaultAvatarToken(chosenAvatar);
			} else {
				await ctx.user.setProfileImage({ file: photoFile });
				await ctx.user.reload();
				avatarUrl = ctx.user.imageUrl;
			}
			profile = await forum.saveProfile({ handle: profile.handle, avatarUrl });
			saving = false;
			closeSheet();
			record('Profile picture updated.', 'photo');
		} catch (err) {
			sheetError =
				err instanceof Error && err.message ? err.message : 'We couldn’t save that photo.';
			saving = false;
		}
	}

	async function shareProfile() {
		const url = `${window.location.origin}${profileHref(profile.handle)}`;
		try {
			if (navigator.share) await navigator.share({ title: `${shownName} on RealTalk`, url });
			else {
				await navigator.clipboard.writeText(url);
				record('Profile link copied.', 'link');
			}
		} catch {
			return;
		}
	}

	let manager = $state();
	let newPost = $state();
	let attached = $state([]);

	const attachTools = [
		{ id: 'calc', label: 'Calculation', icon: 'calculator' },
		{ id: 'poll', label: 'Poll', icon: 'poll' },
		{ id: 'listing', label: 'Property', icon: 'home' }
	];

	$effect(() => {
		if (!attached.length || !newPost) return;
		const tools = [...attached];
		attached = [];
		newPost.start({ tools });
	});

	$effect(() => watchLive());

	function addPosted(created) {
		addLive(created);
		postCount += 1;
		if (tab === 'posts') posts = [created, ...posts];
		notify('Posted.', { icon: 'check', href: `/forums/${created.id}`, actionLabel: 'View' });
	}

	function showEdited(fresh) {
		posts = posts.map((p) => (p.id === fresh.id ? fresh : p));
		flash('Changes saved.');
	}

	function dropPost(target) {
		posts = posts.filter((p) => p.id !== target.id);
		if (tab === 'posts') postCount = Math.max(0, postCount - 1);
		flash(`Your ${forum.postKind(target)} was deleted.`);
	}

	const cardProps = (p, i) => ({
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
		divider: i < posts.length - 1,
		mine: p.mine,
		onreply: () => goto(`/forums/${p.id}`),
		onedit: () => manager.edit(p),
		ondelete: () => manager.remove(p)
	});
</script>

<svelte:head><title>{tab === 'doors' ? 'My doors' : 'Your profile'} · RealTalk</title></svelte:head>

{#snippet myDoors()}
	<div class="me-profile__doors">
		<MyDoors />
		<ProfileDeals {deals} />
	</div>
{/snippet}

{#snippet forYou()}
	<ForYouList {about} handle={profile?.handle ?? ''} guides={data.guides} />
{/snippet}

{#snippet nearYou(row)}
	{#if profile}
		<NearYou
			{row}
			{about}
			location={profile.location ?? ''}
			guess={inferHomeMarket()?.place ?? ''}
			handle={profile.handle}
			onlocated={(label) => (profile = { ...profile, location: label })}
		/>
	{/if}
{/snippet}

{#snippet addPost()}
	<div class="me-profile__compose">
		<PostComposer
			{avatarSrc}
			avatarSeed={profile?.handle ?? ''}
			placeholder="Add a post"
			attachments={attachTools}
			bind:attached
			onpost={() => newPost.start()}
			onopen={() => newPost.start()}
		/>
	</div>
{/snippet}

<main class="me-profile">
	{#if signedOut && tab !== 'doors'}
		<EmptyState fill icon="account" title="Your profile lives here" note="Sign in to see it.">
			{#snippet action()}
				<Button onclick={() => goto(signInHref())}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else if status === 'error' && tab !== 'doors'}
		<EmptyState
			fill
			icon="refresh"
			title="Your profile didn’t load"
			note="Nothing was lost. Try again in a moment."
		>
			{#snippet action()}
				<Button onclick={load}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else}
		<div class="me-profile__layout" class:me-profile__layout--doors={tab === 'doors'}>
			<div class="me-profile__page">
				{#if signedOut}
					<div class="me-profile__guest">
						<SectionHead title="My doors" level={1} size="display">
							{#snippet action()}
								<Button size="compact" onclick={() => goto(signInHref())}>Sign in</Button>
							{/snippet}
						</SectionHead>
						<p class="me-profile__soft">
							Your doors live in your profile. Sign in to keep them with your account.
						</p>
					</div>
				{:else if status === 'error'}
					<div class="me-profile__guest">
						<SectionHead title="My doors" level={1} size="display">
							{#snippet action()}
								<Button size="compact" onclick={load}>Try again</Button>
							{/snippet}
						</SectionHead>
						<p class="me-profile__soft">
							The rest of your profile didn’t load. You can still use My doors.
						</p>
					</div>
				{:else if waiting}
					<SkeletonGroup label="Loading your profile">
						<ProfileHeader
							loading
							cover={COVER}
							{stats}
							actions={false}
							onedit={openDetails}
							onsettings={openSettings}
							onreminders={() => {}}
						/>
						<div class="me-profile__tabs" bind:this={tabsRow}>
							<ProfileTabs tabs={profileTabs} active={tab} />
						</div>
					</SkeletonGroup>
				{:else}
					<ProfessionFrame cover profession={about.profession}>
						<ProfileHeader
							{avatarSrc}
							name={shownName}
							handle="@{profile.handle}"
							bio={profile.bio}
							{meta}
							{stats}
							cover={COVER}
							reminders={reminders.due.length}
							onreminders={() => goto('/me/notifications')}
							actions={false}
							onedit={openDetails}
							onshare={shareProfile}
							onsettings={openSettings}
							onphoto={openPhoto}
						/>
					</ProfessionFrame>
					<SocialLinks {profile} />
					<AboutMe mine {about} onedit={() => aboutSheet.start()} />
					{#if wide.variant !== 'desktop'}
						<div class="me-profile__updates"><Updates /></div>
						<div class="me-profile__updates">{@render nearYou(true)}</div>
					{/if}
					<StoryCircles posts={live.posts} pending={!live.loaded} onadd={() => newPost.start()} />
					<div class="me-profile__tabs" bind:this={tabsRow}>
						<ProfileTabs tabs={profileTabs} active={tab} onchange={pickTab} />
					</div>
				{/if}
				{#if tab === 'doors'}
					{@render myDoors()}
				{:else if waiting}
					{#if tab === 'posts'}{@render addPost()}{/if}
					{#if tab !== 'activity'}
						<SkeletonGroup label="Loading your posts">
							<div class="me-profile__feed">
								<FeedColumn title="">
									{#each { length: LOADING_POSTS }, i (i)}
										<PostCard loading shares={0} views={0} divider={i < LOADING_POSTS - 1} />
									{/each}
								</FeedColumn>
							</div>
						</SkeletonGroup>
					{/if}
				{:else}
					{#if tab === 'posts'}
						<div class="me-profile__post">{@render addPost()}</div>
						<div class="me-profile__work"><WorkWindows /></div>
						<div class="me-profile__work"><WatchRail closable={false} /></div>
						{#if wide.variant !== 'desktop'}
							<div class="me-profile__work">{@render forYou()}</div>
						{/if}
					{/if}
					<div class="me-profile__feed">
						<FeedColumn title="">
							{#if tab === 'activity'}
								{#each toasts.history as entry (entry.id)}
									<NotificationRow
										icon={entry.icon}
										message={entry.message}
										time={activityLabel(entry.at)}
										href={entry.href}
										onremove={() => removeActivity(entry.id)}
									/>
								{:else}
									<EmptyState
										icon="bell"
										title="Nothing yet"
										note="Follows, saves and other things you do show up here."
									>
										{#snippet action()}
											<Button onclick={() => goto('/map')}>Explore markets</Button>
										{/snippet}
									</EmptyState>
								{/each}
								{#if toasts.history.length}
									<div class="me-profile__activity-foot">
										<Button variant="ghost" size="compact" onclick={clearActivity}
											>Clear activity</Button
										>
									</div>
								{/if}
							{:else if tabLoading}
								<SkeletonGroup label="Loading {tab}" count={LOADING_POSTS}>
									{#snippet children(i)}
										<PostCard loading shares={0} views={0} divider={i < LOADING_POSTS - 1} />
									{/snippet}
								</SkeletonGroup>
							{:else}
								{#each posts as p, i (p.id)}
									<PostCard {...cardProps(p, i)} />
								{:else}
									{@const empty = emptyTabs[tab]}
									<EmptyState icon={empty.icon} title={empty.title} note={empty.note}>
										{#snippet action()}
											<Button onclick={empty.run ?? (() => goto(empty.href))}>{empty.action}</Button
											>
										{/snippet}
									</EmptyState>
								{/each}
							{/if}
						</FeedColumn>
					</div>
				{/if}
			</div>
			{#if wide.variant === 'desktop'}
				<div class="me-profile__rail">
					{#if signedOut}<WatchRail closable={false} />{:else}
						{#if !waiting}<Updates card />{/if}
						{@render forYou()}
						{@render nearYou(false)}
					{/if}
				</div>
			{/if}
		</div>
	{/if}
</main>

<AboutSheet
	bind:this={aboutSheet}
	{about}
	properties={propertyCount}
	variant={viewport.variant}
	onsave={keepAbout}
/>
<NewPost bind:this={newPost} onposted={addPosted} />
<PostManager bind:this={manager} onupdated={showEdited} ondeleted={dropPost} />

<EditSheet
	open={sheet === 'details'}
	title="Edit profile"
	variant={viewport.variant}
	{saving}
	error={sheetError}
	onclose={closeSheet}
	onsave={saveDetails}
>
	<Input label="Name" bind:value={draft.displayName} />
	<Input label="Handle" bind:value={draft.handle} />
	<Input kind="multiline" rows={3} label="Bio" bind:value={draft.bio} />
	<span class="me-profile__count">{[...draft.bio].length}/{forum.PROFILE_LIMITS.bio}</span>
	{#each SOCIAL_NETWORKS as network (network.id)}
		<Input
			label={network.label}
			placeholder={network.placeholder}
			type="url"
			inputmode="url"
			bind:value={draft[network.id]}
		/>
	{/each}
</EditSheet>

<EditSheet
	open={sheet === 'photo'}
	title="Profile photo"
	variant={viewport.variant}
	{saving}
	error={sheetError}
	saveLabel="Save"
	onclose={closeSheet}
	onsave={savePhoto}
>
	<div class="me-profile__photo">
		<Avatar
			src={photoPreview || (chosenAvatar !== null ? defaultAvatarToken(chosenAvatar) : avatarSrc)}
			seed={profile?.handle ?? ''}
			alt={shownName}
			size={112}
		/>
		<input
			class="me-profile__file"
			type="file"
			accept="image/jpeg,image/png,image/webp"
			bind:this={photoPicker}
			onchange={pickPhoto}
		/>
		<Button variant="outline" size="compact" onclick={() => photoPicker?.click()}>
			{photoFile ? 'Choose another' : 'Choose a photo'}
		</Button>
		<span class="me-profile__soft me-profile__meta">JPG, PNG or WebP, up to 10 MB.</span>
		<AvatarPicker
			options={avatarOptions}
			selected={chosenAvatar}
			onselect={chooseAvatar}
			onshuffle={shuffleAvatarOptions}
			label="Or pick an avatar"
		/>
	</div>
</EditSheet>

<style>
	.me-profile__page :global(.rt-profile-header) {
		--rt-profile-avatar: 11rem;
	}
	@media (max-width: 767px) {
		.me-profile__page :global(.rt-profile-header) {
			--rt-profile-avatar: 7rem;
		}
	}
	.me-profile {
		padding: 0 0 var(--rt-space-8);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.me-profile__soft {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.me-profile__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.me-profile__updates {
		padding: var(--rt-space-5) var(--rt-gutter) 0;
	}
	.me-profile__work {
		padding: var(--rt-space-4) var(--rt-gutter) 0;
	}
	.me-profile__post {
		padding-top: var(--rt-space-4);
	}
	.me-profile__compose,
	.me-profile__feed {
		--rt-container-inset: var(--rt-gutter);
	}
	.me-profile__doors {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: var(--rt-space-4) var(--rt-gutter) 0;
	}
	.me-profile__guest {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4) var(--rt-gutter) 0;
	}
	.me-profile__count {
		align-self: flex-end;
		margin-top: -0.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.me-profile__photo {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-4);
		padding: var(--rt-space-2) 0;
		text-align: center;
	}
	.me-profile__file {
		display: none;
	}
	.me-profile__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.me-profile__rail {
		align-self: start;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding-top: var(--rt-space-4);
	}
	@media (min-width: 768px) {
		.me-profile__page {
			border-inline: 1px solid var(--rt-line);
		}
	}
	@media (min-width: 1024px) {
		.me-profile__layout {
			max-width: var(--rt-width-wide);
			margin-inline: auto;
			grid-template-columns: minmax(0, 1fr) 22rem;
			gap: var(--rt-space-6);
			padding: 0 var(--rt-gutter);
		}
	}
	.me-profile__layout--doors {
		max-width: none;
	}
	.me-profile__activity-foot {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-5) 0;
	}
</style>
