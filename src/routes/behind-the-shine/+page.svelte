<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Checkbox from '#lib/components/Toggle/Checkbox.svelte';

	const SECTIONS = [
		['Live Q&A', 'When David goes live, and how to get your question in'],
		['Top stories', 'The real estate news that matters this week'],
		['Rate snapshot', 'This week’s rates from The One Brokerage'],
		['Real Talk Tip', 'One thing to do this week'],
		['Episode not to miss', 'The show worth your time'],
		['David’s take', 'What he’s thinking about the market'],
		['Faith corner', 'The Greene Pill and the Spartan League'],
		['Stay with us', 'A Coast to Coast Getaways stay']
	];

	let email = $state('');
	let phone = $state('');
	let consent = $state(false);
	let busy = $state(false);
	let done = $state(false);
	let emailError = $state('');
	let phoneError = $state('');
	let error = $state('');

	const ready = $derived(email.trim() !== '' && phone.trim() !== '');

	async function signUp(event) {
		event.preventDefault();
		emailError = phoneError = error = '';
		if (!consent) {
			error = 'Check the box to sign up.';
			return;
		}
		busy = true;
		try {
			const res = await fetch('/behind-the-shine/subscribe', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email: email.trim(), phone: phone.trim(), consent: true })
			});
			const data = await res.json().catch(() => ({}));
			if (!res.ok) {
				const message = data.error ?? 'We couldn’t sign you up. Try again.';
				if (data.field === 'email') emailError = message;
				else if (data.field === 'phone') phoneError = message;
				else error = message;
				return;
			}
			done = true;
		} catch {
			error = 'We couldn’t sign you up. Try again.';
		} finally {
			busy = false;
		}
	}
</script>

<Seo
	title="Behind the Shine"
	description="David Greene’s free weekly textletter: news that matters, updates and inspiration for your real estate journey."
/>

<PageSheet
	title="Behind the Shine"
	intro="A weekly text from David Greene. News that matters, updates and inspiration for your journey."
>
	<div class="shine">
		<section aria-label="Sign up">
			{#if done}
				<p class="shine__soon">You’re in. Watch your inbox and your texts for Behind the Shine.</p>
			{:else}
				<form class="shine__form" onsubmit={signUp}>
					<Input
						label="Email"
						type="email"
						inputmode="email"
						autocomplete="email"
						bind:value={email}
						error={emailError}
					/>
					<Input
						label="Mobile number"
						type="tel"
						inputmode="tel"
						autocomplete="tel"
						placeholder="(555) 555-5555"
						bind:value={phone}
						error={phoneError}
					/>
					<Checkbox
						label="Send me Behind the Shine each week by email and text. Msg and data rates may apply. Reply STOP to cancel texts. Unsubscribe from emails any time."
						bind:checked={consent}
					/>
					{#if error}<p class="shine__error" role="alert">{error}</p>{/if}
					<Button variant="primary" type="submit" disabled={busy || !ready}
						>{busy ? 'Signing you up…' : 'Sign up now'}</Button
					>
				</form>
			{/if}
		</section>

		<section aria-label="In every issue">
			<h2 class="shine__head">In every issue</h2>
			<ul class="shine__list">
				{#each SECTIONS as [name, note] (name)}
					<li><b>{name}</b> {note}</li>
				{/each}
			</ul>
		</section>
	</div>
</PageSheet>

<style>
	.shine {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		max-width: var(--rt-width-read);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.shine__soon {
		margin: 0;
		padding: 1rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.shine__error {
		margin: 0;
		color: var(--rt-error);
		font-size: var(--rt-body-size);
	}
	.shine__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.shine__head {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.shine__list {
		margin: 0;
		padding-left: var(--rt-space-5);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.shine__list b {
		font-weight: var(--rt-title-weight);
	}
	@media (min-width: 768px) {
		.shine__form > :global(.rt-button) {
			align-self: flex-start;
		}
	}
</style>
