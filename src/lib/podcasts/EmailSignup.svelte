<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';

	let email = $state('');
	let busy = $state(false);
	let done = $state(false);
	let error = $state('');

	async function submit(event) {
		event.preventDefault();
		busy = true;
		error = '';
		try {
			const res = await fetch('/newsletter/subscribe', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email: email.trim() })
			});
			const data = await res.json().catch(() => ({}));
			if (res.ok) done = true;
			else error = data.error ?? 'We couldn’t sign you up. Try again.';
		} catch {
			error = 'We couldn’t sign you up. Try again.';
		} finally {
			busy = false;
		}
	}
</script>

{#if done}
	<p class="email-signup__note" role="status">You’re in. Watch your inbox.</p>
{:else}
	<p class="email-signup__note">Get David’s free Seeing Greene email. Unsubscribe any time.</p>
	<form class="email-signup__form" novalidate onsubmit={submit}>
		<Input
			label="Email"
			type="email"
			inputmode="email"
			autocomplete="email"
			bind:value={email}
			{error}
		/>
		<Button variant="primary" type="submit" disabled={busy || !email.trim()}>Sign up free</Button>
	</form>
{/if}

<style>
	.email-signup__note {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.email-signup__form {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
		width: 100%;
		max-width: var(--rt-width-narrow);
	}
</style>
