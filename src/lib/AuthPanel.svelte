<script>
	import { useClerkContext } from 'svelte-clerk';
	import { page } from '$app/state';
	import {
		continueWith as startOAuth,
		errorMessage,
		finalize,
		sendCode as requestCode,
		verifyCode as submitCode,
		afterOnboardingPath,
		signedInPath
	} from '#lib/auth';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Logo from '#lib/components/Logo/Logo.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ProviderMark from '#lib/components/ProviderMark/ProviderMark.svelte';
	import { goto } from '$app/navigation';
	import OnboardingFlow from '#lib/onboarding/OnboardingFlow.svelte';
	import { lockForAuth } from '#lib/authLock.svelte.js';

	let { sheet = false, locked = false } = $props();

	$effect(() => {
		if (!sheet) return;
		return lockForAuth(locked);
	});

	const ctx = useClerkContext();

	let email = $state('');
	let code = $state('');
	let error = $state('');
	let step = $state('form');
	let pendingResource = $state('signIn');
	let busy = $state(false);
	let stage = $state('auth');
	const onboarding = $derived(stage === 'onboarding');
	const next = $derived(page.state.next || (page.url.searchParams.get('next') ?? ''));

	const emailReady = $derived(email.trim().length > 0);
	const codeReady = $derived(code.trim().length > 0);

	async function sendCode(event) {
		event.preventDefault();
		error = '';
		busy = true;
		try {
			pendingResource = await requestCode(ctx.clerk, email.trim());
			step = 'code';
		} catch (err) {
			error = errorMessage(err);
		} finally {
			busy = false;
		}
	}

	async function verifyCode(event) {
		event.preventDefault();
		error = '';
		busy = true;
		try {
			const attempt = await submitCode(ctx.clerk, { pendingResource, code });
			if (attempt.status === 'complete' && pendingResource === 'signUp') {
				await ctx.clerk.setActive({ session: attempt.createdSessionId });
				morphToOnboarding();
			} else if (attempt.status === 'complete') {
				await finalize(ctx.clerk, attempt.createdSessionId, signedInPath(next, localStorage));
			} else {
				error = `Additional steps required (${attempt.status}).`;
			}
		} catch (err) {
			error = errorMessage(err);
		} finally {
			busy = false;
		}
	}

	function morphToOnboarding() {
		const enter = () => (stage = 'onboarding');
		if (document.startViewTransition) document.startViewTransition(enter);
		else enter();
	}

	function finishOnboarding(href) {
		goto(afterOnboardingPath(href, localStorage));
	}

	function skipOnboarding() {
		goto(afterOnboardingPath(next, localStorage));
	}

	function startOver() {
		step = 'form';
		code = '';
		error = '';
	}

	function close() {
		if (locked || onboarding) return;
		if (history.length > 1) history.back();
		else goto('/');
	}

	function closeOnEscape(event) {
		if (event.key === 'Escape') close();
	}

	function continueWith(oauthStrategy) {
		startOAuth(ctx.clerk, oauthStrategy, next);
	}
</script>

<svelte:head><title>Sign in · RealTalk</title></svelte:head>
<svelte:window onkeydown={closeOnEscape} />

<div
	class="auth"
	class:auth--sheet={sheet}
	class:auth--locked={locked}
	class:auth--onboarding={onboarding}
>
	<header class="auth__top">
		<a href="/" aria-label="RealTalk home" class="auth__brand">
			<Logo kind="lockup" tone="blue" size={28} />
		</a>
	</header>

	<main class="auth__main">
		<button
			type="button"
			class="auth__scrim"
			aria-label={locked ? 'Sign in required' : 'Close'}
			tabindex="-1"
			onclick={close}
		></button>
		<div
			class="auth__panel"
			role="dialog"
			aria-label={onboarding ? 'Welcome' : 'Sign in'}
			aria-modal="true"
		>
			{#if !locked && !onboarding}
				<button type="button" class="auth__close" onclick={close} aria-label="Close">
					<Icon name="x" size={20} />
				</button>
			{/if}
			{#if sheet && !onboarding}
				<div class="auth__logo"><Logo kind="lockup" tone="paper" size={28} /></div>
			{/if}
			{#if onboarding}
				<div class="auth__onboarding">
					<OnboardingFlow onfinish={finishOnboarding} onskip={skipOnboarding} />
				</div>
			{:else if step === 'form'}
				<div class="auth__intro">
					<h1 class="auth__title">Welcome back</h1>
					<p class="auth__lede">Your deals and doors are where you left them.</p>
				</div>

				<div class="auth__oauth">
					<Button
						variant="outline"
						size="large"
						shape="squircle"
						onclick={() => continueWith('oauth_google')}
					>
						<ProviderMark provider="google" />
						Continue with Google
					</Button>
					<Button
						variant="outline"
						size="large"
						shape="squircle"
						onclick={() => continueWith('oauth_facebook')}
					>
						<ProviderMark provider="facebook" />
						Continue with Facebook
					</Button>
				</div>

				<p class="auth__divider" aria-hidden="true"><span>or</span></p>

				<form class="auth__form" onsubmit={sendCode}>
					<Input
						label="Email"
						placeholder="you@example.com"
						type="email"
						inputmode="email"
						autocomplete="email"
						bind:value={email}
						{error}
					/>
					<p class="auth__legal">
						Your email stays with Real Talk Real Estate. We never sell it or share it with agents,
						lenders or anyone else. Only the services that run the site for us, like sign-in and
						email, can see it.
					</p>
					<p class="auth__legal">
						By clicking Continue, you confirm you're 18 or older and agree to our
						<a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>. See
						<a href="/promise">Our promise</a> for how we use your data.
					</p>
					<Button variant="primary" size="large" type="submit" disabled={!emailReady || busy}>
						Continue
					</Button>
				</form>
			{:else}
				<span class="auth__badge"><Icon name="mail" size={28} /></span>
				<div class="auth__intro">
					<h1 class="auth__title">Check your email</h1>
					<p class="auth__lede">We sent a code to <b>{email}</b>.</p>
				</div>

				<form class="auth__form" onsubmit={verifyCode}>
					<Input
						label="6-digit code"
						inputmode="numeric"
						autocomplete="one-time-code"
						bind:value={code}
						{error}
					/>
					<Button variant="primary" size="large" type="submit" disabled={!codeReady || busy}>
						Sign in
					</Button>
					<Button variant="ghost" size="large" type="button" onclick={startOver}>Back</Button>
				</form>
			{/if}
		</div>
	</main>
</div>

<style>
	.auth {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
		background: var(--rt-screen);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
	}
	.auth__top {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 5.5rem;
		padding: var(--rt-space-5) var(--rt-space-6);
		width: 100%;
		margin: 0;
		box-sizing: border-box;
		background: var(--rt-screen);
		color: var(--rt-ink);
	}
	.auth__brand {
		color: var(--rt-ink);
		text-decoration: none;
	}
	.auth__brand:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.auth__main {
		flex: 1;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: var(--rt-space-6) var(--rt-space-5) var(--rt-space-7);
		box-sizing: border-box;
	}
	.auth__panel {
		width: 100%;
		max-width: var(--rt-width-narrow);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.auth__badge {
		width: 4rem;
		height: 4rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.auth__intro {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin-bottom: var(--rt-space-4);
	}
	.auth__title {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.auth__lede {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		color: var(--rt-ink-2);
	}
	.auth__lede b {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.auth__legal {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.auth__legal a {
		color: var(--rt-blue-text);
	}
	.auth__oauth {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.auth__oauth :global(.rt-button) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-2);
		width: 100%;
	}
	.auth__divider {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		margin: var(--rt-space-2) 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.auth__divider::before,
	.auth__divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--rt-line);
	}
	.auth__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.auth__form :global(.rt-button) {
		width: 100%;
	}
	.auth__scrim,
	.auth__close,
	.auth__logo {
		display: none;
	}
	@media (min-width: 768px) {
		.auth__top {
			display: none;
		}
		.auth {
			position: fixed;
			inset: 0;
			z-index: var(--rt-z-overlay);
			min-height: 0;
			background: none;
			pointer-events: none;
		}
		.auth__main {
			position: relative;
			min-height: 0;
			padding: var(--rt-space-6);
		}
		.auth__scrim {
			display: block;
			position: absolute;
			inset: 0;
			border: 0;
			padding: 0;
			background: none;
			cursor: default;
			pointer-events: auto;
		}
		.auth__panel {
			position: relative;
			box-sizing: border-box;
			max-width: var(--rt-width-narrow);
			max-height: 100%;
			overflow-y: auto;
			padding: var(--rt-space-7) var(--rt-space-6) var(--rt-space-6);
			background: var(--rt-paper);
			border-radius: var(--rt-radius-squircle-40);
			corner-shape: var(--rt-corner-shape);
			box-shadow: var(--rt-shadow-lift);
			pointer-events: auto;
			transform-origin: center;
			animation: auth-panel-in var(--rt-motion) var(--rt-motion-ease) both;
		}
		.auth__close {
			position: absolute;
			top: 1rem;
			right: 1rem;
			width: 2.75rem;
			height: 2.75rem;
			padding: 0;
			border: 0;
			border-radius: 50%;
			background: none;
			color: var(--rt-ink);
			display: flex;
			align-items: center;
			justify-content: center;
			cursor: pointer;
		}
		.auth__close:focus-visible {
			outline: var(--rt-focus-ring);
			outline-offset: var(--rt-focus-offset);
		}
	}
	@media (min-width: 768px) {
		.auth--locked .auth__scrim {
			background: color-mix(in srgb, var(--rt-ink) 48%, transparent);
			backdrop-filter: blur(8px);
			-webkit-backdrop-filter: blur(8px);
		}
		:global([data-theme='dark']) .auth--locked .auth__scrim {
			background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
		}
	}
	@keyframes auth-panel-in {
		from {
			opacity: 0;
			transform: scale(0.94);
		}
		to {
			opacity: 1;
			transform: scale(1);
		}
	}
	@media (min-width: 768px) and (prefers-reduced-motion: reduce) {
		.auth__panel {
			animation: none;
		}
	}
	@media (max-width: 767px) {
		.auth__top,
		.auth__main {
			padding-inline: 1rem;
		}
		.auth--sheet {
			position: fixed;
			inset: 0;
			z-index: var(--rt-z-overlay);
			min-height: 0;
			background: none;
			pointer-events: none;
		}
		.auth--sheet .auth__top {
			display: none;
		}
		.auth--sheet .auth__main {
			position: relative;
			align-items: flex-end;
			padding: 0;
		}
		.auth--sheet .auth__scrim {
			display: block;
			position: absolute;
			inset: 0;
			border: 0;
			padding: 0;
			background: color-mix(in srgb, var(--rt-ink) 48%, transparent);
			backdrop-filter: blur(8px);
			-webkit-backdrop-filter: blur(8px);
			cursor: default;
			pointer-events: auto;
			animation: auth-scrim-in var(--rt-motion) ease-out both;
		}
		:global([data-theme='dark']) .auth--sheet .auth__scrim {
			background: color-mix(in srgb, #000000 62%, transparent);
		}
		.auth--sheet .auth__panel {
			position: relative;
			box-sizing: border-box;
			max-width: none;
			max-height: calc(100dvh - 2.5rem);
			overflow-y: auto;
			overscroll-behavior: contain;
			padding: 1.5rem 1.5rem calc(2rem + env(safe-area-inset-bottom));
			background: var(--rt-paper);
			border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
			corner-shape: var(--rt-corner-shape);
			box-shadow: var(--rt-shadow-lift);
			pointer-events: auto;
			animation: auth-sheet-up var(--rt-motion-slow) var(--rt-motion-ease) both;
		}
		.auth--sheet .auth__logo {
			display: flex;
			align-items: center;
			min-height: 2.75rem;
			margin-bottom: var(--rt-space-4);
			color: var(--rt-ink);
		}
		.auth--sheet .auth__close {
			position: absolute;
			top: 1.5rem;
			right: var(--rt-space-3);
			width: 2.75rem;
			height: 2.75rem;
			padding: 0;
			border: 0;
			border-radius: 50%;
			background: none;
			color: var(--rt-ink);
			display: flex;
			align-items: center;
			justify-content: center;
			cursor: pointer;
		}
		.auth--sheet .auth__close:focus-visible {
			outline: var(--rt-focus-ring);
			outline-offset: var(--rt-focus-offset);
		}
	}
	@keyframes auth-sheet-up {
		from {
			transform: translateY(100%);
		}
		to {
			transform: translateY(0);
		}
	}
	@media (min-width: 768px) and (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .auth--locked .auth__scrim {
			background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
		}
	}
	@media (max-width: 767px) and (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .auth--sheet .auth__scrim {
			background: color-mix(in srgb, #000000 62%, transparent);
		}
	}
	@keyframes auth-scrim-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@media (max-width: 767px) and (prefers-reduced-motion: reduce) {
		.auth--sheet .auth__panel,
		.auth--sheet .auth__scrim {
			animation: none;
		}
	}
	.auth__panel {
		view-transition-name: auth-panel;
	}
	.auth__onboarding {
		display: flex;
		flex-direction: column;
		flex: 1;
		width: 100%;
		max-width: var(--rt-width-narrow);
		min-height: 0;
	}
	:global(::view-transition-group(auth-panel)) {
		animation-duration: var(--rt-motion-slow);
		animation-timing-function: var(--rt-motion-ease);
	}
	.auth--onboarding .auth__scrim {
		background: color-mix(in srgb, var(--rt-ink) 48%, transparent);
		backdrop-filter: blur(8px);
		-webkit-backdrop-filter: blur(8px);
	}
	@media (max-width: 1023px) {
		.auth--onboarding {
			min-height: 100dvh;
			background: var(--rt-screen);
			pointer-events: auto;
		}
		.auth--onboarding .auth__top,
		.auth--onboarding .auth__scrim {
			display: none;
		}
		.auth--onboarding .auth__main {
			position: relative;
			align-items: stretch;
			min-height: 0;
			padding: 0;
		}
		.auth--onboarding .auth__panel {
			align-items: center;
			max-width: none;
			max-height: none;
			height: 100%;
			overflow-y: auto;
			padding: var(--rt-space-5) var(--rt-gutter)
				calc(var(--rt-space-6) + env(safe-area-inset-bottom));
			border-radius: 0;
			box-shadow: none;
			background: var(--rt-screen);
			animation: none;
		}
	}
	@media (min-width: 1024px) {
		.auth--onboarding .auth__panel {
			max-width: calc(var(--rt-width-narrow) + var(--rt-space-8));
		}
	}
</style>
