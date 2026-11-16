<script>
	/**
	 * Settings — canvas board 13 "Settings · desktop and mobile". Desktop: the split card, the
	 * section nav on the left and the open section on the right. Mobile: the section's own
	 * screen with Back to /me (the list of sections, board 13's mobile screen).
	 *
	 * Only rows that do something real (rule 06: subtract first):
	 * - Account opens Clerk's own account screens; no custom auth logic here. Its Handle row
	 *   renames the member's forum handle (PUT /api/v1/me/profile; the server keeps it unique).
	 * - Plan and billing reads GET /api/v1/me/billing and sends card, receipts and cancel to
	 *   Stripe's customer portal (POST /api/v1/billing-portal-sessions).
	 * - Notifications keeps the article-email opt-in on the Clerk user (unsafeMetadata), the
	 *   one email RealTalk sends (ENG-700 reads it before each broadcast).
	 */
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { getToken, useClerkContext } from 'svelte-clerk';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import * as forum from '#lib/forums/api.js';
	import SettingsList from '#lib/components/SettingsList/SettingsList.svelte';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { sectionIds } from './sections.js';

	const ctx = useClerkContext();
	const viewport = viewportVariant();
	const selectedId = $derived(page.params.section);

	// Billing ----------------------------------------------------------------------------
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

	// Notifications ----------------------------------------------------------------------
	let saving = $state(false);
	const articleEmails = $derived(ctx.user?.unsafeMetadata?.articleEmails !== false);

	async function setArticleEmails(on) {
		if (!ctx.user || saving) return;
		saving = true;
		try {
			await ctx.user.update({
				unsafeMetadata: { ...ctx.user.unsafeMetadata, articleEmails: on }
			});
		} finally {
			saving = false;
		}
	}

	// Account ----------------------------------------------------------------------------
	const email = $derived(ctx.user?.primaryEmailAddress?.emailAddress ?? '');
	const emailVerified = $derived(
		ctx.user?.primaryEmailAddress?.verification?.status === 'verified'
	);
	const openProfile = () => ctx.clerk?.openUserProfile();

	// Handle -----------------------------------------------------------------------------
	// Assigned from the member's email on first visit (ENG-708); they can rename it here.
	let profile = $state(null);
	let handleDraft = $state('');
	let editingHandle = $state(false);
	let handleError = $state('');
	let savingHandle = $state(false);

	$effect(() => {
		if (!ctx.auth.userId || profile) return;
		forum.ensureProfile().then(
			(p) => (profile = p),
			() => (handleError = 'We couldn’t load your handle. Try again soon.')
		);
	});

	function editHandle() {
		handleDraft = profile?.handle ?? '';
		handleError = '';
		editingHandle = true;
	}

	async function saveHandle() {
		const next = handleDraft.trim().replace(/^@/, '').toLowerCase();
		if (next === profile?.handle) {
			editingHandle = false;
			return;
		}
		if (!forum.HANDLE_PATTERN.test(next)) {
			handleError = 'Use 2–30 lowercase letters, numbers or underscores.';
			return;
		}
		savingHandle = true;
		try {
			profile = await forum.changeHandle(next, profile?.avatar_url ?? '');
			editingHandle = false;
		} catch (err) {
			handleError = err.status === 409 ? `@${next} is taken. Try another.` : err.message;
		} finally {
			savingHandle = false;
		}
	}

	async function signOut() {
		await ctx.clerk?.signOut();
		goto('/');
	}

	// Sections (board 13's labels and icons) ---------------------------------------------
	const sections = $derived({
		account: {
			label: 'Account',
			icon: 'account',
			sub: 'Handle, email, password, sign-in',
			rows: [
				{
					id: 'handle',
					kind: 'link',
					icon: 'account',
					label: 'Handle',
					value: profile ? `@${profile.handle}` : '',
					sub: 'How you show up in the forums. Only you can have it.',
					onclick: editHandle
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
				{ id: 'password', kind: 'link', icon: 'key', label: 'Password', onclick: openProfile },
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
								onclick: () => goto('/membership')
							}
						]
		},
		notify: {
			label: 'Notifications',
			icon: 'bell',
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
			<Button variant="primary" onclick={() => goto('/auth')}>Sign in</Button>
		</Card>
	{:else}
		{#if editingHandle}
			<div class="settings__editor">
				<Card>
					<form
						class="settings__handle"
						onsubmit={(event) => {
							event.preventDefault();
							saveHandle();
						}}
					>
						<h2 class="settings__title">Change your handle</h2>
						<Input label="Handle" bind:value={handleDraft} error={handleError} />
						<div class="settings__actions">
							<Button variant="ghost" size="compact" onclick={() => (editingHandle = false)}>
								Cancel
							</Button>
							<Button variant="primary" size="compact" type="submit" disabled={savingHandle}>
								{savingHandle ? 'Saving…' : 'Save'}
							</Button>
						</div>
					</form>
				</Card>
			</div>
		{/if}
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

<style>
	.settings {
		max-width: 80rem;
		margin: 0 auto;
		padding: 3rem 1rem;
	}
	@media (max-width: 767px) {
		.settings {
			max-width: 28rem;
			padding: 2rem 1rem;
		}
	}
	.settings__status {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.settings__title {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.settings__editor {
		max-width: 32rem;
		margin: 0 auto 1.5rem;
	}
	.settings__handle {
		display: grid;
		gap: 1rem;
	}
	.settings__handle .settings__title {
		margin: 0;
	}
	.settings__actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
	}
	.settings__body {
		margin: 0 0 1.25rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
</style>
