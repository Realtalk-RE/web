<script>
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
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
	import { profileHref } from '#lib/forums/embeds.js';
	import { inferHomeMarket } from '#lib/intent.js';
	import ProfileRail from '#lib/ProfileRail.svelte';
	import { resizeBanner, MAX_BANNER_SOURCE_BYTES } from '#lib/forums/banner.js';

	const ctx = useClerkContext();
	const wide = viewportVariant(1024);
	const viewport = viewportVariant();
	const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

	let promptedSignIn = false;
	let status = $state('loading');
	let profile = $state(null);
	let joinedAt = $state('');
	let postCount = $state(0);
	let posts = $state([]);
	let tab = $state(page.url.searchParams.get('tab') === 'activity' ? 'activity' : 'posts');
	let tabLoading = $state(false);

	let sheet = $state('');
	let saving = $state(false);
	let sheetError = $state('');
	let draft = $state({ displayName: '', handle: '', bio: '' });
	let photoFile = $state(null);
	let photoPreview = $state('');
	let photoPicker = $state(null);
	let chosenAvatar = $state(null);
	let avatarOptions = $state([]);
	let bannerFile = $state(null);
	let bannerPreview = $state('');
	let bannerPicker = $state(null);

	const bannerSrc = $derived(profile?.banner_url ?? '');
	const clerkName = $derived([ctx.user?.firstName, ctx.user?.lastName].filter(Boolean).join(' '));
	const avatarSrc = $derived(profile?.avatar_url || ctx.user?.imageUrl || '');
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
		if (id === 'doors' || id === 'activity') {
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
			title: 'Your doors stay private',
			note: 'Only you see them until you choose to share.',
			action: 'Open My doors',
			href: '/portfolio'
		}
	};

	const flash = (message) => notify(message, { record: false });
	const record = (message, icon) => notify(message, { icon });

	const profileTabs = [...forum.PROFILE_TABS, { id: 'activity', label: 'Activity' }];

	const activityLabel = (at) => forum.relativeTime(new Date(at).toISOString());

	const postsLabel = (n) => `${n.toLocaleString('en-US')} ${n === 1 ? 'post' : 'posts'}`;

	const meta = $derived(
		[
			(profile?.location || inferHomeMarket()?.place) && {
				icon: 'pin',
				label: profile?.location || inferHomeMarket().place
			},
			joinedAt && { icon: 'calendar', label: forum.joinedLabel(joinedAt) },
			{ icon: 'chat', label: postsLabel(postCount) }
		].filter(Boolean)
	);

	function openDetails() {
		draft = {
			displayName: profile.display_name || clerkName,
			handle: profile.handle,
			bio: profile.bio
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

	function openBanner() {
		bannerFile = null;
		bannerPreview = '';
		sheetError = '';
		sheet = 'banner';
	}

	function closeSheet() {
		if (saving) return;
		sheet = '';
		if (photoPreview) URL.revokeObjectURL(photoPreview);
		if (bannerPreview) URL.revokeObjectURL(bannerPreview);
		photoPreview = '';
		bannerPreview = '';
	}

	async function pickBanner(event) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (!file) return;
		if (!file.type.startsWith('image/')) {
			sheetError = 'Pick an image: JPG, PNG or WebP.';
			return;
		}
		if (file.size > MAX_BANNER_SOURCE_BYTES) {
			sheetError = 'That image is over 15 MB. Pick a smaller one.';
			return;
		}
		try {
			const resized = await resizeBanner(file);
			if (bannerPreview) URL.revokeObjectURL(bannerPreview);
			bannerFile = resized;
			bannerPreview = URL.createObjectURL(resized);
			sheetError = '';
		} catch (err) {
			sheetError = err instanceof Error ? err.message : 'We couldn’t read that image.';
		}
	}

	async function saveBanner() {
		if (!bannerFile) {
			sheetError = 'Choose an image first.';
			return;
		}
		saving = true;
		try {
			profile = await forum.uploadBanner(bannerFile);
			saving = false;
			closeSheet();
			record('Banner updated.', 'photo');
		} catch (err) {
			sheetError = err instanceof Error ? err.message : 'We couldn’t save that banner.';
			saving = false;
		}
	}

	async function removeBanner() {
		saving = true;
		try {
			await forum.removeBanner();
			profile = { ...profile, banner_url: '' };
			saving = false;
			closeSheet();
			record('Banner removed.', 'trash');
		} catch (err) {
			sheetError = err instanceof Error ? err.message : 'We couldn’t remove that banner.';
			saving = false;
		}
	}

	function tooLong(field, label) {
		const limit = forum.PROFILE_LIMITS[field];
		return [...draft[field].trim()].length > limit
			? `${label} can be ${limit} characters at most.`
			: '';
	}

	async function saveDetails() {
		const handle = draft.handle.trim().replace(/^@/, '').toLowerCase();
		sheetError =
			(!forum.HANDLE_PATTERN.test(handle) &&
				'Handles use 2–30 lowercase letters, numbers or underscores.') ||
			tooLong('displayName', 'Your name') ||
			tooLong('bio', 'Your bio');
		if (sheetError) return;
		saving = true;
		try {
			profile = await forum.saveProfile({
				handle,
				avatarUrl: profile.avatar_url,
				displayName: draft.displayName.trim(),
				bio: draft.bio.trim(),
				location: inferHomeMarket()?.place ?? profile.location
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
		cityLabel: p.cityLabel,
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
	{#if !ctx.isLoaded || (ctx.auth.userId && status === 'loading')}
		<div class="me-profile__pending">
			<Skeleton kind="post" count={3} label="Loading your profile" />
		</div>
	{:else if !ctx.auth.userId}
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
	{:else if profile}
		<div class="me-profile__layout">
			<div class="me-profile__page">
				<ProfileHeader
					coverSrc={bannerSrc}
					onbanner={openBanner}
					{avatarSrc}
					name={shownName}
					handle="@{profile.handle}"
					bio={profile.bio}
					{meta}
					actions={false}
					onedit={openDetails}
					onshare={shareProfile}
					onsettings={() => goto('/me/settings/account')}
					onphoto={openPhoto}
				/>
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
							<Skeleton kind="post" count={2} label="Loading {tab}" />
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
			</div>
			{#if wide.variant === 'desktop'}
				<div class="me-profile__rail"><ProfileRail exclude={profile.handle} /></div>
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

<EditSheet
	open={sheet === 'banner'}
	title="Banner"
	variant={viewport.variant}
	{saving}
	error={sheetError}
	saveLabel="Save banner"
	onclose={closeSheet}
	onsave={saveBanner}
>
	<div class="me-profile__banner">
		{#if bannerPreview || bannerSrc}
			<img class="me-profile__banner-preview" src={bannerPreview || bannerSrc} alt="" />
		{:else}
			<div class="me-profile__banner-preview"></div>
		{/if}
		<input
			class="me-profile__file"
			type="file"
			accept="image/jpeg,image/png,image/webp"
			bind:this={bannerPicker}
			onchange={pickBanner}
		/>
		<Button variant="outline" size="compact" onclick={() => bannerPicker?.click()}>
			{bannerFile ? 'Choose another' : 'Choose an image'}
		</Button>
		{#if bannerSrc && !bannerFile}
			<Button variant="ghost" size="compact" onclick={removeBanner}>Remove banner</Button>
		{/if}
		<span class="me-profile__soft me-profile__meta">
			JPG, PNG or WebP. It is cropped to a 3:1 banner.
		</span>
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
	.me-profile__banner {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-4);
		padding: var(--rt-space-2) 0;
		text-align: center;
	}
	.me-profile__banner-preview {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 1;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		background: var(--rt-wash);
	}
	.me-profile__file {
		display: none;
	}
	.me-profile__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.me-profile__rail {
		padding-top: var(--rt-space-4);
	}
	@media (min-width: 768px) {
		.me-profile__page {
			border-inline: 1px solid var(--rt-line);
		}
	}
	@media (min-width: 1024px) {
		.me-profile__layout {
			grid-template-columns: minmax(0, 1fr) 22rem;
			gap: var(--rt-space-6);
			padding: 0 var(--rt-gutter);
		}
	}
	.me-profile__pending {
		max-width: var(--rt-width-wide);
		margin: 0 auto;
		padding: var(--rt-space-6);
	}
	@media (max-width: 767px) {
		.me-profile__pending {
			padding: var(--rt-space-4);
		}
	}
	.me-profile__activity-foot {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-5) 0;
	}
</style>
