<script>
	import { useClerkContext } from 'svelte-clerk';
	import { createAuthFlow } from '#lib/authFlow.svelte.js';
	import AuthProviders from '#lib/AuthProviders.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Logo from '#lib/components/Logo/Logo.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';

	const ctx = useClerkContext();
	const flow = createAuthFlow({ clerk: () => ctx.clerk });

	const emailReady = $derived(flow.email.trim().length > 0);
	const codeReady = $derived(flow.code.trim().length > 0);
</script>

<svelte:head><title>Sign in · RealTalk</title></svelte:head>

<div class="auth">
	<header class="auth__top">
		<a href="/" aria-label="RealTalk home" class="auth__brand">
			<Logo kind="lockup" tone="blue" size={28} />
		</a>
	</header>

	<main class="auth__main">
		<div class="auth__panel">
			{#if flow.step === 'form'}
				<div class="auth__intro">
					<h1 class="auth__title">Welcome back</h1>
					<p class="auth__lede">Your deals and doors are where you left them.</p>
				</div>

				<AuthProviders onprovider={flow.continueWith} />

				<form class="auth__form" onsubmit={flow.sendCode}>
					<Input
						label="Email"
						placeholder="you@example.com"
						inputmode="email"
						bind:value={flow.email}
						error={flow.error}
					/>
					<Button variant="primary" size="large" type="submit" disabled={!emailReady || flow.busy}>
						Continue
					</Button>
				</form>
			{:else}
				<span class="auth__badge"><Icon name="chevron-right" size={28} /></span>
				<div class="auth__intro">
					<h1 class="auth__title">Check your email</h1>
					<p class="auth__lede">We sent a code to <b>{flow.email}</b>.</p>
				</div>

				<form class="auth__form" onsubmit={flow.verifyCode}>
					<Input
						label="6-digit code"
						inputmode="numeric"
						bind:value={flow.code}
						error={flow.error}
					/>
					<Button variant="primary" size="large" type="submit" disabled={!codeReady || flow.busy}>
						Sign in
					</Button>
					<Button variant="link" type="button" onclick={flow.startOver}>Start over</Button>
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
		padding: 1.25rem 2rem;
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
	.auth__form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.auth__form :global(.rt-button) {
		width: 100%;
	}
	@media (max-width: 767px) {
		.auth__top,
		.auth__main {
			padding-inline: 1rem;
		}
	}
</style>
