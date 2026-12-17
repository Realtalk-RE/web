<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import { featureOn } from '#lib/features.js';

	let { source = 'footer' } = $props();

	let email = $state('');
	let busy = $state(false);
	let done = $state(false);
	let error = $state('');

	const valid = $derived(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));

	async function submit(event) {
		event.preventDefault();
		busy = true;
		error = '';
		try {
			const res = await fetch('/api/v1/newsletter/subscribe', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email: email.trim(), list: 'seeing-greene', source })
			});
			if (!res.ok) throw new Error();
			done = true;
		} catch {
			error = 'We couldn’t sign you up. Try again.';
		} finally {
			busy = false;
		}
	}
</script>

{#if featureOn('newsletter')}
	<section class="signup" aria-label="Seeing Greene newsletter">
		<h2 class="signup__title">Get Seeing Greene every week</h2>
		<p class="signup__note">
			David’s free email: the real estate news that matters, this week’s rates and one thing to do.
		</p>
		{#if done}
			<p class="signup__note">You’re in. Watch your inbox.</p>
		{:else}
			<form class="signup__form" onsubmit={submit}>
				<Input label="Email" inputmode="email" bind:value={email} {error} />
				<Button variant="primary" type="submit" disabled={busy || !valid}>Sign up free</Button>
			</form>
			<p class="signup__fine">
				Or get it by text: <a href="/behind-the-shine">Behind the Shine</a>. Unsubscribe any time.
			</p>
		{/if}
	</section>
{/if}

<style>
	.signup {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-6) var(--rt-frame-inset);
		border-top: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.signup__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.signup__note,
	.signup__fine {
		margin: 0;
		max-width: var(--rt-width-read);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.signup__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.signup__fine a {
		color: var(--rt-blue-text);
	}
	.signup__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		max-width: var(--rt-width-narrow);
	}
</style>
