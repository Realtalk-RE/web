<script>
	import { useClerkContext } from 'svelte-clerk';
	import EditSheet from '#lib/components/EditSheet/EditSheet.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import AuthProviders from '#lib/AuthProviders.svelte';
	import { createAuthFlow } from '#lib/authFlow.svelte.js';
	import { authSheet, closeAuth } from '#lib/authSheet.svelte.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';

	const ctx = useClerkContext();
	const viewport = viewportVariant();
	const flow = createAuthFlow({
		clerk: () => ctx.clerk,
		next: () => authSheet.next,
		ondone: closeAuth
	});

	const verifying = $derived(flow.step === 'code');

	$effect(() => {
		if (!authSheet.open) flow.reset();
	});

	$effect(() => {
		if (authSheet.open && ctx.auth?.userId) closeAuth();
	});
</script>

<EditSheet
	open={authSheet.open}
	title={verifying ? 'Check your email' : 'Sign in to RealTalk'}
	variant={viewport.variant}
	saving={flow.busy}
	error={flow.error}
	saveLabel={verifying ? 'Sign in' : 'Continue'}
	onclose={closeAuth}
	onsave={verifying ? flow.verifyCode : flow.sendCode}
>
	{#if verifying}
		<p class="auth-sheet__note">We sent a code to <b>{flow.email}</b>.</p>
		<Input label="6-digit code" inputmode="numeric" bind:value={flow.code} />
		<Button variant="link" onclick={flow.startOver}>Start over</Button>
	{:else}
		<p class="auth-sheet__note">Your deals and doors are where you left them.</p>
		<AuthProviders onprovider={flow.continueWith} />
		<Input label="Email" placeholder="you@example.com" inputmode="email" bind:value={flow.email} />
	{/if}
</EditSheet>

<style>
	.auth-sheet__note {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.auth-sheet__note b {
		font-weight: 600;
		color: var(--rt-ink);
	}
</style>
