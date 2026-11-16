<script>
	import { useClerkContext } from 'svelte-clerk';
	import {
		continueWith as startOAuth,
		errorMessage,
		finalize,
		sendCode as requestCode,
		verifyCode as submitCode
	} from '#lib/auth';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Logo from '#lib/components/Logo/Logo.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';

	const ctx = useClerkContext();

	let identifierType = $state('email');
	let identifier = $state('');
	let code = $state('');
	let error = $state('');
	let step = $state('form');
	let pendingResource = $state('signIn');
	let busy = $state(false);

	const identifierReady = $derived(identifier.trim().length > 0);
	const codeReady = $derived(code.trim().length > 0);

	async function sendCode(event) {
		event.preventDefault();
		error = '';
		busy = true;
		try {
			pendingResource = await requestCode(ctx.clerk, { identifier, identifierType });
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
			const attempt = await submitCode(ctx.clerk, { pendingResource, identifierType, code });
			if (attempt.status === 'complete') {
				await finalize(ctx.clerk, attempt.createdSessionId);
			} else {
				error = `Additional steps required (${attempt.status}).`;
			}
		} catch (err) {
			error = errorMessage(err);
		} finally {
			busy = false;
		}
	}

	function startOver() {
		step = 'form';
		code = '';
		error = '';
	}

	function continueWith(oauthStrategy) {
		startOAuth(ctx.clerk, oauthStrategy);
	}
</script>

<svelte:head><title>Sign in · RealTalk</title></svelte:head>

<div class="auth">
	<header class="auth__top">
		<a href="/" aria-label="RealTalk home" class="auth__brand">
			<Logo kind="lockup" tone="ink" size={24} />
		</a>
	</header>

	<main class="auth__main">
		<div class="auth__panel">
			{#if step === 'form'}
				<div class="auth__intro">
					<h1 class="auth__title">Welcome back</h1>
					<p class="auth__lede">Your deals and doors are where you left them.</p>
				</div>

				<div class="auth__oauth">
					<Button variant="outline" size="large" shape="squircle" onclick={() => continueWith('oauth_apple')}>
						Continue with Apple
					</Button>
					<Button variant="outline" size="large" shape="squircle" onclick={() => continueWith('oauth_google')}>
						Continue with Google
					</Button>
				</div>

				<p class="auth__divider" aria-hidden="true"><span>or</span></p>

				<form class="auth__form" onsubmit={sendCode}>
					<SegmentedControl
						options={[
							{ id: 'email', label: 'Email' },
							{ id: 'phone', label: 'Phone' }
						]}
						active={identifierType}
						onchange={(id) => (identifierType = id)}
					/>
					<Input
						label={identifierType === 'email' ? 'Email' : 'Phone number'}
						placeholder={identifierType === 'email' ? 'you@example.com' : '+1 555 555 5555'}
						inputmode={identifierType === 'email' ? 'email' : 'tel'}
						bind:value={identifier}
						{error}
					/>
					<Button variant="primary" size="large" type="submit" disabled={!identifierReady || busy}>
						Continue
					</Button>
				</form>
			{:else}
				<span class="auth__badge"><Icon name="chevron-right" size={28} /></span>
				<div class="auth__intro">
					<h1 class="auth__title">Check your email</h1>
					<p class="auth__lede">We sent a code to <b>{identifier}</b>.</p>
				</div>

				<form class="auth__form" onsubmit={verifyCode}>
					<Input label="6-digit code" inputmode="numeric" bind:value={code} {error} />
					<Button variant="primary" size="large" type="submit" disabled={!codeReady || busy}>
						Sign in
					</Button>
					<Button variant="link" type="button" onclick={startOver}>Start over</Button>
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
		height: 4rem;
		padding: 0 1.25rem;
		max-width: 26rem;
		width: 100%;
		margin: 0 auto;
		box-sizing: border-box;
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
		align-items: flex-start;
		justify-content: center;
		padding: 2rem 1.25rem 3rem;
		box-sizing: border-box;
	}
	.auth__panel {
		width: 100%;
		max-width: 26rem;
		display: flex;
		flex-direction: column;
		gap: 1rem;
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
		gap: 0.375rem;
		margin-bottom: 0.75rem;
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
	.auth__oauth {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.auth__oauth :global(.rt-button) {
		width: 100%;
	}
	.auth__divider {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin: 0.5rem 0;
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
		gap: 1rem;
	}
	.auth__form :global(.rt-button) {
		width: 100%;
	}
</style>
