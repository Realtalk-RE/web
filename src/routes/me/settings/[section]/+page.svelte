<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { signInHref } from '#lib/auth';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { getToken, useClerkContext } from 'svelte-clerk';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import * as forum from '#lib/forums/api.js';
	import SettingsList from '#lib/components/SettingsList/SettingsList.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { sectionIds } from './sections.js';

	const ctx = useClerkContext();
	const viewport = viewportVariant();
	const selectedId = $derived(page.params.section);

	let billing = $state({ loading: true, plan: null, error: '' });
	let opening = $state(false);

	$effect(() => {
		if (!ctx.auth.userId) return;
		(async () => {
			try {
				const token = await getToken();
				const res = await fetch('/api/v1/me/billing', {
					headers: { Authorization: `Bearer ${token}` }
				});
				if (!res.ok) throw new Error();
				billing = { loading: false, plan: (await res.json()).plan, error: '' };
			} catch {
				billing = {
					loading: false,
					plan: null,
					error: 'We couldn’t load your plan. Try again soon.'
				};
			}
		})();
	});

	async function openPortal() {
		if (opening) return;
		opening = true;
		try {
			const token = await getToken();
			const res = await fetch('/api/v1/billing-portal-sessions', {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` }
			});
			if (!res.ok) throw new Error();
			window.location.assign((await res.json()).url);
		} catch {
			billing = { ...billing, error: 'We couldn’t open billing. Try again soon.' };
			opening = false;
		}
	}

	const date = (iso) =>
		iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
	const price = (plan) =>
		plan?.unit_amount == null
			? ''
			: `$${(plan.unit_amount / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })}/${plan.interval === 'year' ? 'yr' : 'mo'}`;
	const live = (plan) => ['active', 'trialing', 'past_due'].includes(plan?.status);

	let saving = $state(false);
	let notifyError = $state('');
	let articleEmails = $state(false);

	$effect(() => {
		if (!ctx.auth.userId) return;
		(async () => {
			try {
				const token = await getToken();
				const res = await fetch('/api/v1/me/notification-preferences', {
					headers: { Authorization: `Bearer ${token}` }
				});
				if (!res.ok) throw new Error();
				articleEmails = (await res.json()).article_emails === true;
			} catch {
				notifyError = 'We couldn’t load your notification settings. Try again soon.';
			}
		})();
	});

	async function setArticleEmails(on) {
		if (!ctx.user || saving) return;
		saving = true;
		notifyError = '';
		articleEmails = on;
		try {
			const token = await getToken();
			const res = await fetch('/api/v1/me/notification-preferences', {
				method: 'PUT',
				headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
				body: JSON.stringify({ article_emails: on })
			});
			if (!res.ok) throw new Error();
		} catch {
			articleEmails = !on;
			notifyError = 'We couldn’t save that. Try again.';
		} finally {
			saving = false;
		}
	}

	const email = $derived(ctx.user?.primaryEmailAddress?.emailAddress ?? '');
	const emailVerified = $derived(
		ctx.user?.primaryEmailAddress?.verification?.status === 'verified'
	);
	const openProfile = () => ctx.clerk?.openUserProfile();

	let profile = $state(null);

	$effect(() => {
		if (!ctx.auth.userId || profile) return;
		forum.ensureProfile().then(
			(p) => (profile = p),
			() => {}
		);
	});

	let deleteOpen = $state(false);
	let deleteError = $state('');

	async function deleteAccount() {
		deleteError = '';
		try {
			await ctx.user?.delete();
		} catch (err) {
			deleteError = err?.errors?.[0]?.message ?? 'We couldn’t delete your account. Try again.';
			return false;
		}
		goto('/');
	}

	async function signOut() {
		await ctx.clerk?.signOut();
		goto('/');
	}

	const sections = $derived({
		account: {
			label: 'Account',
			icon: 'account',
			sub: 'Handle, email, sign-in, delete account',
			rows: [
				{
					id: 'handle',
					kind: 'link',
					icon: 'account',
					label: 'Handle',
					value: profile ? `@${profile.handle}` : '',
					sub: 'Change it on your profile, with your name, bio and photo',
					onclick: () => goto('/me/profile')
				},
				{
					id: 'email',
					kind: 'link',
					icon: 'mail',
					label: 'Email',
					value: emailVerified ? 'Verified' : 'Not verified',
					sub: email,
					onclick: openProfile
				},
				{
					id: 'two-step',
					kind: 'link',
					icon: 'shield',
					label: 'Two-step sign-in',
					sub: 'A code each time you sign in on a new device',
					onclick: openProfile
				},
				{
					id: 'sign-out',
					kind: 'link',
					icon: 'sign-out',
					label: 'Sign out',
					danger: true,
					onclick: signOut
				},
				{
					id: 'delete-account',
					kind: 'link',
					icon: 'trash',
					label: 'Delete my account',
					sub: 'Permanently closes your RealTalk account',
					danger: true,
					onclick: () => (deleteOpen = true)
				}
			]
		},
		billing: {
			label: 'Plan and billing',
			icon: 'billing',
			note: billing.error || 'We never renew for more than you agreed to.',
			rows: billing.loading
				? [{ id: 'plan', kind: 'link', icon: 'star', label: 'RealTalk Plus', value: '' }]
				: live(billing.plan)
					? [
							{
								id: 'plan',
								kind: 'link',
								icon: 'star',
								label: 'RealTalk Plus',
								value: price(billing.plan),
								sub: billing.plan.current_period_end
									? `Renews ${date(billing.plan.current_period_end)}`
									: 'One flat price. No per-door fees, no add-ons.',
								chip: billing.plan.status === 'past_due' ? 'Payment due' : 'Current plan',
								onclick: openPortal
							},
							{
								id: 'payment',
								kind: 'link',
								icon: 'billing',
								label: 'Payment method',
								onclick: openPortal
							},
							{
								id: 'receipts',
								kind: 'link',
								icon: 'receipt',
								label: 'Receipts',
								onclick: openPortal
							},
							{
								id: 'cancel',
								kind: 'link',
								icon: 'x',
								label: 'Cancel plan',
								danger: true,
								sub: billing.plan.current_period_end
									? `One click. You keep access until ${date(billing.plan.current_period_end)}.`
									: 'One click. You keep access until the period ends.',
								onclick: openPortal
							}
						]
					: [
							{
								id: 'plan',
								kind: 'link',
								icon: 'star',
								label: 'RealTalk Plus',
								value: 'Join',
								sub: 'One flat price. No per-door fees, no add-ons.',
								onclick: () => openPlans()
							}
						]
		},
		notify: {
			label: 'Notifications',
			icon: 'bell',
			note: notifyError,
			rows: [
				{
					id: 'article-emails',
					kind: 'toggle',
					icon: 'mail',
					label: 'Article emails',
					sub: 'Each new RealTalk article, the day it’s published',
					checked: articleEmails,
					onchange: setArticleEmails
				}
			]
		}
	});

	const navGroups = $derived([
		{
			items: [
				{
					id: 'profile',
					icon: 'account',
					label: 'Profile',
					sub: 'Name, handle, bio, photo',
					onclick: () => goto('/me/profile')
				}
			]
		},
		{
			items: sectionIds.map((id) => ({
				id,
				icon: sections[id].icon,
				label: sections[id].label,
				sub: sections[id].sub,
				onclick: () => goto(`/me/settings/${id}`)
			}))
		}
	]);
</script>

<svelte:head><title>{sections[selectedId]?.label ?? 'Settings'} · RealTalk</title></svelte:head>

<main class="settings">
	{#if !ctx.isLoaded}
		<Skeleton kind="text" count={3} label="Loading settings" />
	{:else if !ctx.auth.userId}
		<Card>
			<h1 class="settings__title">You’re signed out</h1>
			<p class="settings__body">Sign in to change your settings.</p>
			<Button variant="primary" onclick={() => goto(signInHref())}>Sign in</Button>
		</Card>
	{:else}
		{#if viewport.variant === 'desktop'}
			<SettingsList
				variant="desktop"
				groups={navGroups}
				{selectedId}
				section={sections[selectedId]}
			/>
		{:else}
			<SettingsList section={sections[selectedId]} onback={() => goto('/me')} />
		{/if}
	{/if}
</main>

<ConfirmDialog
	bind:open={deleteOpen}
	title="Delete your account?"
	message="This permanently closes your RealTalk account and signs you out. It can’t be undone."
	confirmLabel="Delete my account"
	pendingLabel="Deleting…"
	error={deleteError}
	onconfirm={deleteAccount}
/>

<style>
	.settings {
		max-width: 100rem;
		margin: 0 auto;
		padding: 2rem 2rem 4rem;
		box-sizing: border-box;
	}
	@media (max-width: 767px) {
		.settings {
			max-width: 28rem;
			padding: 2rem 1rem;
		}
	}
	.settings__title {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.settings__body {
		margin: 0 0 1.25rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
</style>
