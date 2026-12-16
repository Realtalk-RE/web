<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { signInHref } from '#lib/auth';
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SettingsList from '#lib/components/SettingsList/SettingsList.svelte';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import * as forum from '#lib/forums/api.js';

	const ctx = useClerkContext();
	const viewport = viewportVariant();

	const displayName = $derived(
		[ctx.user?.firstName, ctx.user?.lastName].filter(Boolean).join(' ') ||
			ctx.user?.primaryEmailAddress?.emailAddress ||
			'there'
	);
	const email = $derived(ctx.user?.primaryEmailAddress?.emailAddress ?? '');

	let handle = $state('');
	$effect(() => {
		if (!ctx.auth.userId || handle) return;
		forum.ensureProfile().then(
			(p) => (handle = p.handle),
			() => {}
		);
	});

	$effect(() => {
		if (ctx.auth.userId && viewport.variant === 'desktop') {
			goto('/me/profile', { replace: true });
		}
	});

	async function signOut() {
		await ctx.clerk?.signOut();
		goto('/');
	}

	const open = (id) => () => goto(`/me/settings/${id}`);

	const groups = [
		{
			label: 'You',
			items: [
				{ id: 'profile', icon: 'account', label: 'Profile', onclick: () => goto('/me/profile') },
				{
					id: 'doors',
					icon: 'briefcase',
					label: 'Deal funnel',
					onclick: () => goto('/portfolio')
				},
				{ id: 'account', icon: 'key', label: 'Account', onclick: open('account') },
				{ id: 'billing', icon: 'billing', label: 'Plan and billing', onclick: open('billing') }
			]
		},
		{
			label: 'Activity',
			items: [
				{ id: 'wishlist', icon: 'heart', label: 'Wishlist', onclick: () => goto('/wishlist') },
				{ id: 'notify', icon: 'bell', label: 'Notifications', onclick: open('notify') }
			]
		},
		{ items: [{ id: 'signout', icon: 'sign-out', label: 'Sign out', onclick: signOut }] }
	];
</script>

<svelte:head><title>Your profile · RealTalk</title></svelte:head>

<main class="me">
	{#if !ctx.isLoaded}
		<Skeleton kind="post" count={2} label="Loading your profile" />
	{:else if !ctx.auth.userId}
		<Card plainOnPhone>
			<h1 class="me__title">You're signed out</h1>
			<p class="me__body">Sign in to see your account.</p>
			<Button variant="primary" onclick={() => goto(signInHref())}>Sign in</Button>
		</Card>
	{:else}
		<SettingsList
			title="Settings"
			profile={{
				name: displayName,
				handle: handle ? `@${handle}` : email,
				avatarSrc: forum.myAvatar(ctx.user),
				onclick: () => goto('/me/profile')
			}}
			{groups}
		/>
	{/if}
</main>

<style>
	.me {
		margin: 0 auto;
		padding: var(--rt-space-7) var(--rt-space-4);
	}

	@media (max-width: 767px) {
		.me {
			max-width: var(--rt-width-narrow);
			padding: var(--rt-space-6) var(--rt-gutter);
		}
	}
	.me__status {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}
	.me__title {
		margin: 0 0 var(--rt-space-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.me__body {
		margin: 0 0 var(--rt-space-5);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}
</style>
