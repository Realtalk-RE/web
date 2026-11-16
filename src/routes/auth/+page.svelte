<script>
	import { useClerkContext } from 'svelte-clerk';
	import {
		continueWith as startOAuth,
		errorMessage,
		finalize,
		sendCode as requestCode,
		verifyCode as submitCode
	} from '#lib/auth';
	import Card from '#lib/components/Card/Card.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';

	const ctx = useClerkContext();

	let identifierType = $state('email'); // 'email' | 'phone'
	let identifier = $state('');
	let code = $state('');
	let error = $state('');
	let step = $state('form'); // 'form' | 'code'
	let pendingResource = $state('signIn'); // which resource the code belongs to

	async function sendCode(e) {
		e.preventDefault();
		error = '';
		try {
			pendingResource = await requestCode(ctx.clerk, { identifier, identifierType });
			step = 'code';
		} catch (err) {
			error = errorMessage(err);
		}
	}

	async function verifyCode(e) {
		e.preventDefault();
		error = '';
		try {
			const attempt = await submitCode(ctx.clerk, { pendingResource, identifierType, code });
			if (attempt.status === 'complete') {
				await finalize(ctx.clerk, attempt.createdSessionId);
			} else {
				error = `Additional steps required (${attempt.status}).`;
			}
		} catch (err) {
			error = errorMessage(err);
		}
	}

	function continueWith(oauthStrategy) {
		startOAuth(ctx.clerk, oauthStrategy);
	}
</script>

<svelte:head><title>Sign in · RealTalk</title></svelte:head>

<main class="auth">
	<Card>
		<h1 class="auth__title">Let's get you signed in</h1>

		{#if error}
			<p class="auth__error">{error}</p>
		{/if}

		<div class="auth__oauth">
			<Button variant="tertiary" onclick={() => continueWith('oauth_google')}>
				Continue with Google
			</Button>
			<Button variant="tertiary" onclick={() => continueWith('oauth_apple')}>
				Continue with Apple
			</Button>
		</div>

		<p class="auth__divider">or</p>

		{#if step === 'form'}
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
					bind:value={identifier}
				/>
				<Button variant="primary" type="submit">Send code</Button>
			</form>
		{:else}
			<form class="auth__form" onsubmit={verifyCode}>
				<Input label="Enter the code we sent you" bind:value={code} />
				<Button variant="primary" type="submit">Verify code</Button>
				<Button variant="tertiary" type="button" onclick={() => (step = 'form')}>Start over</Button>
			</form>
		{/if}
	</Card>
</main>

<style>
	.auth {
		max-width: 28rem;
		margin: 0 auto;
		padding: 2rem 1rem;
	}
	.auth__title {
		margin: 0 0 1.25rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
	}
	.auth__error {
		margin: 0 0 1rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-error);
	}
	.auth__oauth {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.auth__divider {
		margin: 1.25rem 0;
		text-align: center;
		font-size: var(--rt-meta-size);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.auth__form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
</style>
