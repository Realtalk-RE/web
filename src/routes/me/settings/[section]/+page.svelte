<script>
	import { signInHref } from '#lib/auth';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { hasOpenPlan, hasPlusAccess, loadPlan } from '#lib/membership/billing.js';
	import { getToken, useClerkContext } from 'svelte-clerk';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import * as forum from '#lib/forums/api.js';
	import {
		feedback,
		hapticsOn,
		setHapticsOn,
		soundsMuted,
		setSoundsMuted
	} from '#lib/feedback/index.js';
	import { charactersOn, setCharactersOn } from '#lib/characters/director.js';
	import SettingsList from '#lib/components/SettingsList/SettingsList.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { setTheme, theme } from '#lib/theme.svelte.js';
	import { sectionIds } from './sections.js';

	const ctx = useClerkContext();
	const viewport = viewportVariant();
	const selectedId = $derived(page.params.section);

	let billing = $state({ status: 'loading', plan: null });
	let portalError = $state('');
	let opening = $state(false);

	async function loadBilling() {
		billing = { status: 'loading', plan: null };
		try {
			billing = { status: 'loaded', plan: await loadPlan() };
		} catch {
			billing = { status: 'failed', plan: null };
		}
	}

	const billedUserId = $derived(ctx.auth.userId);

	$effect(() => {
		if (billedUserId) loadBilling();
	});

	async function openPortal() {
		if (opening) return;
		opening = true;
		portalError = '';
		try {
			const token = await getToken();
			const res = await fetch('/api/v1/billing-portal-sessions', {
				method: 'POST',
				headers: { Authorization: `Bearer ${token}` }
			});
			if (!res.ok) throw new Error();
			window.location.assign((await res.json()).url);
		} catch {
			portalError = 'We couldn’t open billing. Try again.';
			opening = false;
		}
	}

	const date = (iso) =>
		iso
			? new Date(iso).toLocaleDateString('en-US', {
					month: 'short',
					day: 'numeric',
					year: 'numeric'
				})
			: '';
	const price = (plan) =>
		plan?.unit_amount == null
			? ''
			: `$${(plan.unit_amount / 100).toLocaleString('en-US', { maximumFractionDigits: 2 })}/${plan.interval === 'year' ? 'yr' : 'mo'}`;

	const PLAN_SUMMARY = 'One flat price. No per-door fees, no add-ons.';

	const STATUS_CHIPS = {
		active: 'Current plan',
		trialing: 'Current plan',
		past_due: 'Payment due',
		unpaid: 'Payment due',
		paused: 'Paused',
		incomplete: 'Payment not finished'
	};

	const isEnding = (plan) => Boolean(plan.cancel_at_period_end || plan.cancel_at);
	const endDate = (plan) => date(plan.cancel_at || plan.current_period_end);

	function periodLine(plan) {
		if (!hasPlusAccess(plan)) return 'Your subscription needs attention.';
		if (isEnding(plan)) {
			return endDate(plan) ? `Ends ${endDate(plan)}` : 'Ends when the paid period ends';
		}
		return plan.current_period_end ? `Renews ${date(plan.current_period_end)}` : PLAN_SUMMARY;
	}

	function accessLine(plan) {
		if (!hasPlusAccess(plan)) return '';
		const end = date(plan.current_period_end);
		return end ? `You keep access until ${end}.` : 'You keep access until the period ends.';
	}

	function planRows(plan) {
		const rows = [
			{
				id: 'plan',
				kind: 'link',
				icon: 'star',
				label: 'RealTalk Plus',
				value: hasPlusAccess(plan) ? price(plan) : 'Update billing',
				sub: periodLine(plan),
				chip: STATUS_CHIPS[plan.status] ?? '',
				onclick: openPortal
			},
			{
				id: 'payment',
				kind: 'link',
				icon: 'billing',
				label: 'Payment method',
				onclick: openPortal
			},
			{ id: 'receipts', kind: 'link', icon: 'receipt', label: 'Receipts', onclick: openPortal }
		];
		if (isEnding(plan)) return rows;
		return [
			...rows,
			{
				id: 'cancel',
				kind: 'link',
				icon: 'x',
				label: 'Cancel plan',
				danger: true,
				sub: accessLine(plan),
				onclick: openPortal
			}
		];
	}

	function billingRows({ status, plan }) {
		if (status === 'loading') {
			return [{ id: 'plan', kind: 'link', icon: 'star', label: 'RealTalk Plus', loading: true }];
		}
		if (status === 'failed') {
			return [
				{
					id: 'retry',
					kind: 'link',
					icon: 'billing',
					label: 'Try again',
					sub: 'We couldn’t load your plan.',
					onclick: loadBilling
				}
			];
		}
		if (hasOpenPlan(plan)) return planRows(plan);
		return [
			{
				id: 'plan',
				kind: 'link',
				icon: 'star',
				label: 'RealTalk Plus',
				value: 'Join',
				sub: PLAN_SUMMARY,
				onclick: () => openPlans()
			}
		];
	}

	let soundsOn = $state(!soundsMuted());
	let vibrationOn = $state(hapticsOn());
	let davidShown = $state(charactersOn());

	function setSounds(on) {
		soundsOn = on;
		setSoundsMuted(!on);
		if (on) feedback('success');
	}

	function setVibration(on) {
		vibrationOn = on;
		setHapticsOn(on);
		if (on) feedback('select');
	}

	function setDavidShown(on) {
		davidShown = on;
		setCharactersOn(on);
	}

	let saving = $state(false);
	let notifyError = $state('');
	let emails = $state({ article_emails: false, reminder_emails: false });

	$effect(() => {
		if (!ctx.auth.userId) return;
		(async () => {
			try {
				const token = await getToken();
				const res = await fetch('/api/v1/me/notification-preferences', {
					headers: { Authorization: `Bearer ${token}` }
				});
				if (!res.ok) throw new Error();
				const { article_emails, reminder_emails } = await res.json();
				emails = {
					article_emails: article_emails === true,
					reminder_emails: reminder_emails === true
				};
			} catch {
				notifyError = 'We couldn’t load your notification settings. Try again soon.';
			}
		})();
	});

	async function setEmails(name, on) {
		if (!ctx.user || saving) return;
		saving = true;
		notifyError = '';
		emails[name] = on;
		try {
			const token = await getToken();
			const res = await fetch('/api/v1/me/notification-preferences', {
				method: 'PUT',
				headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
				body: JSON.stringify({ [name]: on })
			});
			if (!res.ok) throw new Error();
		} catch {
			emails[name] = !on;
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
	let profileFailed = $state(false);

	$effect(() => {
		if (!ctx.auth.userId || profile) return;
		forum.ensureProfile().then(
			(p) => (profile = p),
			() => (profileFailed = true)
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
					loading: !profile && !profileFailed,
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
					loading: !ctx.isLoaded,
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
					id: 'dark-mode',
					kind: 'toggle',
					icon: 'sliders',
					label: 'Dark mode',
					sub: 'Saved in this browser',
					checked: theme.name === 'dark',
					onchange: (on) => setTheme(on ? 'dark' : 'light')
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
			note: portalError || 'We never renew for more than you agreed to.',
			rows: billingRows(billing)
		},
		notify: {
			label: 'Notifications and sounds',
			icon: 'bell',
			note: notifyError,
			rows: [
				{
					id: 'article-emails',
					kind: 'toggle',
					icon: 'mail',
					label: 'Article emails',
					sub: 'Each new RealTalk article, the day it’s published',
					checked: emails.article_emails,
					onchange: (on) => setEmails('article_emails', on)
				},
				{
					id: 'reminder-emails',
					kind: 'toggle',
					icon: 'bell',
					label: 'Reminder emails',
					sub: 'When a follow-up you set on a home comes due',
					checked: emails.reminder_emails,
					onchange: (on) => setEmails('reminder_emails', on)
				},
				{
					id: 'sounds',
					kind: 'toggle',
					icon: 'mute',
					label: 'Sounds',
					sub: 'A short sound when you save, post, vote or finish a lesson',
					checked: soundsOn,
					onchange: setSounds
				},
				{
					id: 'vibration',
					kind: 'toggle',
					icon: 'sliders',
					label: 'Vibration',
					sub: 'A light tap on your phone when you press buttons',
					checked: vibrationOn,
					onchange: setVibration
				},
				{
					id: 'show-david',
					kind: 'toggle',
					icon: 'account',
					label: 'Show David',
					sub: 'David reacts to your answers in lessons',
					checked: davidShown,
					onchange: setDavidShown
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
	{#if ctx.isLoaded && !ctx.auth.userId}
		<Card>
			<h1 class="settings__title">You’re signed out</h1>
			<p class="settings__body">Sign in to change your settings.</p>
			<Button variant="primary" onclick={() => goto(signInHref())}>Sign in</Button>
		</Card>
	{:else}
		<div inert={!ctx.isLoaded} aria-busy={!ctx.isLoaded}>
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
		</div>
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
		padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-8);
		box-sizing: border-box;
	}
	.settings__title {
		margin: 0 0 var(--rt-space-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.settings__body {
		margin: 0 0 var(--rt-space-5);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	@media (min-width: 768px) {
		.settings {
			padding-inline: 4rem;
		}
	}
</style>
