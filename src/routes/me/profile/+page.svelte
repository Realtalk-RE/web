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
	import ProfileRail from '#lib/ProfileRail.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
	import { listPublicDoors } from '#lib/portfolio/api.js';
	import { publicDoorRow } from '#lib/portfolio/holdings.js';
	import ReminderList from '#lib/vault/ReminderList.svelte';
	import ProfileDeals from '#lib/vault/ProfileDeals.svelte';
	import WatchRail from '#lib/vault/WatchRail.svelte';
	import { reminders } from '#lib/vault/reminders.svelte.js';
	import { listDeals, onDealChange } from '#lib/vault/deals.js';
	import { onMount } from 'svelte';

	const ctx = useClerkContext();
	const wide = viewportVariant(1024);
	const viewport = viewportVariant();
	const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

	const LOADING_POSTS = 3;
	const openSettings = () => goto('/me/settings/account');

	let promptedSignIn = false;
	let status = $state('loading');
	let profile = $state(null);
	let joinedAt = $state('');
	let postCount = $state(0);
	let posts = $state([]);
	let tab = $state(page.url.searchParams.get('tab') === 'activity' ? 'activity' : 'posts');
	let tabLoading = $state(false);
	let doors = $state([]);
	let deals = $state([]);
	let remindersOpen = $state(false);
	const COVER = '/design/covers/desert-skyline.svg';

	onMount(() => {
		deals = listDeals();
		return onDealChange(() => (deals = listDeals()));
	});

	const stats = $derived([
		{ label: postCount === 1 ? 'Post' : 'Posts', value: postCount },
		{ label: doors.length === 1 ? 'Door' : 'Doors', value: doors.length },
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

	async function load() {
		status = 'loading';
		try {
			profile = await forum.ensureProfile();
			const mine = await forum.getPublicProfile(profile.handle);
			joinedAt = mine?.profile.joinedAt ?? '';
			postCount = mine?.profile.posts ?? 0;
			posts = tab === 'activity' ? [] : (mine?.posts ?? []);
			status = 'ready';
			listPublicDoors(profile.handle)
				.then((found) => (doors = found.map(publicDoorRow)))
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
		if (viewport.variant !== 'mobile') return;
		promptedSignIn = true;
		goto(signInHref());
	});

	async function selectTab(id) {
		if (id === tab) return;
		tab = id;
		if (id === 'activity') {
			posts = [];
			return;
		}
		if (id === 'doors') {
			posts = [];
			tabLoading = true;
			try {
				const found = await listPublicDoors(profile.handle);
				if (tab === id) doors = found.map(publicDoorRow);
			} catch (err) {
				if (tab === id) doors = [];
				flash(err instanceof Error ? err.message : 'We couldn’t load this tab.');
			} finally {
				if (tab === id) tabLoading = false;
			}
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
			href: '/'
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
		},
		doors: {
			icon: 'home',
			title: 'No public doors yet',
			note: 'Switch a door to Public in My doors and it shows here.',
			action: 'Open My doors',
			href: '/portfolio'
		}
	};

	const flash = (message) => notify(message, { record: false });
	const record = (message, icon) => notify(message, { icon });

	const profileTabs = [...forum.PROFILE_TABS, { id: 'activity', label: 'Activity' }];

	const activityLabel = (at) => forum.relativeTime(new Date(at).toISOString());

	const meta = $derived(
		[
			(profile?.location || inferHomeMarket()?.place) && {
				icon: 'pin',
				label: profile?.location || inferHomeMarket().place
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

<svelte:head><title>Your profile · RealTalk</title></svelte:head>

<main class="me-profile">
	{#if ctx.isLoaded && !ctx.auth.userId}
		<EmptyState fill icon="account" title="Your profile lives here" note="Sign in to see it.">
			{#snippet action()}
				<Button onclick={() => goto(signInHref())}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else if status === 'error'}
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
		<div class="me-profile__layout">
			<div class="me-profile__page">
				{#if status === 'loading' || !profile}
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
						<div class="me-profile__tabs"><ProfileTabs tabs={profileTabs} active={tab} /></div>
						{#if tab !== 'activity'}
							<div class="me-profile__feed">
								<FeedColumn title="">
									{#each { length: LOADING_POSTS }, i (i)}
										<PostCard loading shares={0} views={0} divider={i < LOADING_POSTS - 1} />
									{/each}
								</FeedColumn>
							</div>
						{/if}
					</SkeletonGroup>
				{:else}
					<ProfileHeader
						{avatarSrc}
						name={shownName}
						handle="@{profile.handle}"
						bio={profile.bio}
						{meta}
						{stats}
						cover={COVER}
						reminders={reminders.due.length}
						onreminders={() => (remindersOpen = !remindersOpen)}
						actions={false}
						onedit={openDetails}
						onshare={shareProfile}
						onsettings={openSettings}
						onphoto={openPhoto}
					/>
					<SocialLinks {profile} />
					{#if remindersOpen}
						<div class="me-profile__reminders" id="reminders">
							<ReminderList heading="Your reminders" limit={20} hideWhenEmpty={false} />
						</div>
					{/if}
					<div class="me-profile__tabs">
						<ProfileTabs tabs={profileTabs} active={tab} onchange={selectTab} />
					</div>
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
								<SkeletonGroup label="Loading {tab}" count={tab === 'doors' ? 1 : LOADING_POSTS}>
									{#snippet children(i)}
										{#if tab === 'doors'}
											<PortfolioList loading addLabel="" />
										{:else}
											<PostCard loading shares={0} views={0} divider={i < LOADING_POSTS - 1} />
										{/if}
									{/snippet}
								</SkeletonGroup>
							{:else if tab === 'doors' && (doors.length || deals.length)}
								<ProfileDeals {deals} />
								{#if doors.length}<PortfolioList properties={doors} addLabel="" />{/if}
							{:else}
								{#each posts as p, i (p.id)}
									<PostCard {...cardProps(p, i)} />
								{:else}
									{@const empty = emptyTabs[tab]}
									<EmptyState icon={empty.icon} title={empty.title} note={empty.note}>
										{#snippet action()}
											<Button onclick={() => goto(empty.href)}>{empty.action}</Button>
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
					<WatchRail closable={false} />
					<ProfileRail exclude={profile?.handle ?? ''} />
				</div>
			{/if}
		</div>
	{/if}
</main>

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
	.me-profile__reminders {
		padding: var(--rt-space-4) var(--rt-gutter) 0;
	}
	.me-profile__feed {
		--rt-container-inset: var(--rt-gutter);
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
	.me-profile__activity-foot {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-5) 0;
	}
</style>
