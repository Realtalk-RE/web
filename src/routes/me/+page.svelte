<script>
	/**
	 * You — board 13's mobile screen: your profile card over the Settings sections, each row
	 * opening its own screen at /me/settings/<section>. Desktop has no list screen in board
	 * 13 (the split card shows the nav itself), so it goes straight to /me/settings/account.
	 */
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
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

	// The forum handle the server assigned from the member's email (ENG-708).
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
			goto('/me/settings/account', { replaceState: true });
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
				{ id: 'account', icon: 'account', label: 'Account', onclick: open('account') },
				{ id: 'billing', icon: 'billing', label: 'Plan and billing', onclick: open('billing') }
			]
		},
		{
			label: 'Activity',
			items: [{ id: 'notify', icon: 'bell', label: 'Notifications', onclick: open('notify') }]
		},
		{ items: [{ id: 'signout', icon: 'sign-out', label: 'Sign out', onclick: signOut }] }
	];
</script>

<svelte:head><title>Your profile · RealTalk</title></svelte:head>

<main class="me">
	{#if !ctx.isLoaded}
		<Skeleton kind="post" count={2} label="Loading your profile" />
	{:else if !ctx.auth.userId}
		<Card>
			<h1 class="me__title">You're signed out</h1>
			<p class="me__body">Sign in to see your account.</p>
			<Button variant="primary" onclick={() => goto('/auth')}>Sign in</Button>
		</Card>
	{:else}
		<SettingsList
			title="Settings"
			profile={{
				name: displayName,
				handle: handle ? `@${handle}` : email,
				avatarSrc: ctx.user?.imageUrl ?? ''
			}}
			{groups}
		/>
	{/if}
</main>

<style>
	.me {
		max-width: 80rem;
		margin: 0 auto;
		padding: 3rem 1rem;
	}

	@media (max-width: 767px) {
		.me {
			max-width: 28rem;
			padding: 2rem 1rem;
		}
	}
	.me__status {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}
	.me__title {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.me__body {
		margin: 0 0 1.25rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}
</style>
