<script>
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import EditSheet from '#lib/components/EditSheet/EditSheet.svelte';
	import ProfileHeader from '#lib/components/ProfileHeader/ProfileHeader.svelte';
	import ProfileTabs from '#lib/components/ProfileHeader/ProfileTabs.svelte';
	import FeedColumn from '#lib/components/FeedColumn/FeedColumn.svelte';
	import PostCard from '#lib/components/PostCard/PostCard.svelte';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import * as forum from '#lib/forums/api.js';
	import { profileHref } from '#lib/forums/embeds.js';
	import ProfileRail from '#lib/ProfileRail.svelte';

	const ctx = useClerkContext();
	const wide = viewportVariant(1024);
	const viewport = viewportVariant();
	const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

	let status = $state('loading');
	let loadError = $state('');
	let profile = $state(null);
	let joinedAt = $state('');
	let postCount = $state(0);
	let posts = $state([]);
	let notice = $state('');

	let sheet = $state('');
	let saving = $state(false);
	let sheetError = $state('');
	let draft = $state({ displayName: '', handle: '', bio: '', location: '' });
	let photoFile = $state(null);
	let photoPreview = $state('');
	let photoPicker = $state(null);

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
			posts = mine?.posts ?? [];
			status = 'ready';
		} catch (err) {
			loadError = err instanceof Error ? err.message : 'We couldn’t load your profile.';
			status = 'error';
		}
	}

	$effect(() => {
		if (ctx.isLoaded && ctx.auth.userId && !profile) load();
	});

	function flash(message) {
		notice = message;
		setTimeout(() => notice === message && (notice = ''), 4000);
	}

	const postsLabel = (n) => `${n.toLocaleString('en-US')} ${n === 1 ? 'post' : 'posts'}`;

	const meta = $derived(
		[
			profile?.location && { icon: 'pin', label: profile.location },
			joinedAt && { icon: 'calendar', label: forum.joinedLabel(joinedAt) },
			{ icon: 'chat', label: postsLabel(postCount) }
		].filter(Boolean)
	);

	function openDetails() {
		draft = {
			displayName: profile.display_name || clerkName,
			handle: profile.handle,
			bio: profile.bio,
			location: profile.location
		};
		sheetError = '';
		sheet = 'details';
	}

	function openPhoto() {
		photoFile = null;
		photoPreview = '';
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
		sheetError =
			(!forum.HANDLE_PATTERN.test(handle) &&
				'Handles use 2–30 lowercase letters, numbers or underscores.') ||
			tooLong('displayName', 'Your name') ||
			tooLong('bio', 'Your bio') ||
			tooLong('location', 'Your location');
		if (sheetError) return;
		saving = true;
		try {
			profile = await forum.saveProfile({
				handle,
				avatarUrl: profile.avatar_url,
				displayName: draft.displayName.trim(),
				bio: draft.bio.trim(),
				location: draft.location.trim()
			});
			sheet = '';
			flash('Profile saved.');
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
		photoPreview = URL.createObjectURL(file);
	}

	async function savePhoto() {
		if (!photoFile) {
			sheetError = 'Choose a photo first.';
			return;
		}
		saving = true;
		try {
			await ctx.user.setProfileImage({ file: photoFile });
			await ctx.user.reload();
			profile = await forum.saveProfile({ handle: profile.handle, avatarUrl: ctx.user.imageUrl });
			saving = false;
			closeSheet();
			flash('Photo updated.');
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
				flash('Link copied.');
			}
		} catch {
			return;
		}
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
		liked: p.myReaction === 'like',
		reposted: p.reposted,
		divider: i < posts.length - 1,
		onreply: () => goto(`/forums#post-${p.id}`)
	});
</script>

<svelte:head><title>Your profile · RealTalk</title></svelte:head>

<main class="me-profile">
	{#if !ctx.isLoaded || (ctx.auth.userId && status === 'loading')}
		<Skeleton kind="post" count={3} label="Loading your profile" />
	{:else if !ctx.auth.userId}
		<Card>
			<h1 class="me-profile__title">You’re signed out</h1>
			<p class="me-profile__soft">Sign in to see your profile.</p>
			<Button variant="primary" onclick={() => goto('/auth')}>Sign in</Button>
		</Card>
	{:else if status === 'error'}
		<Card>
			<p class="me-profile__soft">{loadError}</p>
			<Button variant="outline" onclick={load}>Try again</Button>
		</Card>
	{:else if profile}
		<div class="me-profile__back">
			<Button variant="ghost" size="compact" onclick={() => goto('/me')}>Settings</Button>
		</div>
		<div class="me-profile__layout">
			<div class="me-profile__page">
				<ProfileHeader
					{avatarSrc}
					name={shownName}
					handle="@{profile.handle}"
					bio={profile.bio}
					{meta}
					actions={false}
					onedit={openDetails}
					onshare={shareProfile}
					onphoto={openPhoto}
				/>
				<div class="me-profile__tabs">
					<ProfileTabs tabs={[{ id: 'posts', label: 'Posts' }]} active="posts" />
				</div>
				<FeedColumn title="">
					{#each posts as p, i (p.id)}
						<PostCard {...cardProps(p, i)} />
					{:else}
						<div class="me-profile__empty">
							<p class="me-profile__soft">You haven’t posted yet.</p>
							<Button variant="outline" size="compact" onclick={() => goto('/forums')}>
								Write your first post
							</Button>
						</div>
					{/each}
				</FeedColumn>
			</div>
			{#if wide.variant === 'desktop'}
				<div class="me-profile__rail"><ProfileRail exclude={profile.handle} /></div>
			{/if}
		</div>
	{/if}

	{#if notice}<p class="me-profile__notice" role="status">{notice}</p>{/if}
</main>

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
	<Input label="Location" placeholder="Mesa, AZ" bind:value={draft.location} />
</EditSheet>

<EditSheet
	open={sheet === 'photo'}
	title="Profile photo"
	variant={viewport.variant}
	{saving}
	error={sheetError}
	saveLabel="Save photo"
	onclose={closeSheet}
	onsave={savePhoto}
>
	<div class="me-profile__photo">
		<Avatar src={photoPreview || avatarSrc} alt={shownName} size={112} />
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
	</div>
</EditSheet>

<style>
	.me-profile {
		max-width: 100rem;
		margin: 0 auto;
		padding: 0 0 4rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.me-profile__back {
		padding: 1rem 1.5rem 0.5rem;
	}
	.me-profile__title {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.me-profile__soft {
		margin: 0 0 1rem;
		color: var(--rt-ink-2);
	}
	.me-profile__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.me-profile__tabs {
		margin-top: 1rem;
	}
	.me-profile__empty {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		padding: 2rem;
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
		gap: 1rem;
		padding: 0.5rem 0;
		text-align: center;
	}
	.me-profile__file {
		display: none;
	}
	.me-profile__notice {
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
		z-index: 80;
	}
	@media (max-width: 767px) {
		.me-profile__back {
			padding: 0.5rem 0.5rem 0.25rem;
		}
	}
	.me-profile__layout {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
	.me-profile__rail {
		padding-top: 1rem;
	}
	@media (min-width: 1024px) {
		.me-profile__layout {
			grid-template-columns: minmax(0, 1fr) 22rem;
			gap: 2rem;
			padding-right: 2rem;
			align-items: start;
		}
	}
</style>
