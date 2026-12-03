<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Checkbox from '#lib/components/Toggle/Checkbox.svelte';
	import { featureOn } from '#lib/features.js';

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

	let phone = $state('');
	let consent = $state(false);
	let busy = $state(false);
	let done = $state(false);
	let error = $state('');

	async function signUp(event) {
		event.preventDefault();
		if (!consent) {
			error = 'Check the box to agree to texts.';
			return;
		}
		busy = true;
		error = '';
		try {
			const res = await fetch('/api/v1/textletter/subscribe', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ phone, consent: true, source: 'behind-the-shine' })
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
			{#if !featureOn('textletter')}
				<p class="shine__soon">Signups open soon.</p>
			{:else if done}
				<p class="shine__soon">You’re in. Your welcome text is on its way.</p>
			{:else}
				<form class="shine__form" onsubmit={signUp}>
					<Input
						label="Mobile number"
						inputmode="tel"
						placeholder="+1 555 555 5555"
						bind:value={phone}
						{error}
					/>
					<Checkbox
						label="Text me Behind the Shine each week. Msg and data rates may apply. Reply STOP to cancel."
						bind:checked={consent}
					/>
					<Button variant="primary" type="submit" disabled={busy || !phone.trim()}
						>Sign up now</Button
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
		gap: 1.5rem;
		padding: 1.5rem 2rem 2rem;
		max-width: 40rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	@media (max-width: 767px) {
		.shine {
			padding: 1.25rem 1rem 2rem;
		}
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
	.shine__form {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.shine__head {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.shine__list {
		margin: 0;
		padding-left: 1.25rem;
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.shine__list b {
		font-weight: var(--rt-title-weight);
	}
</style>
