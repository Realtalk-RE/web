<script>
	import { page } from '$app/state';
	import PageSheet from '#lib/PageSheet.svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Seo from '#lib/Seo.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { feedbackMailto } from '#lib/beta.js';
	import NoteTips from '#lib/testing/NoteTips.svelte';
	import { TESTING } from '#lib/testing/mode.js';
	import { testing } from '#lib/testing/testing.svelte.js';

	const from = $derived(page.url.searchParams.get('from') ?? '');

	let message = $state('');
	let fix = $state('');
	let email = $state('');
	let busy = $state(false);
	let done = $state(false);
	let messageError = $state('');
	let emailError = $state('');
	let error = $state('');

	async function send(event) {
		event.preventDefault();
		messageError = emailError = error = '';
		busy = true;
		try {
			const res = await fetch('/feedback/send', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ message, fix, email, page: from, tester: testing.tester })
			});
			const data = await res.json().catch(() => ({}));
			if (res.ok) {
				done = true;
				return;
			}
			if (data.fallback) {
				window.location.href = feedbackMailto({
					page: from,
					message: fix ? `${message}\n\nHow to fix it: ${fix}` : message
				});
				return;
			}
			const text = data.error ?? 'We couldn’t send that. Try again.';
			if (data.field === 'message') messageError = text;
			else if (data.field === 'email') emailError = text;
			else error = text;
		} catch {
			error = 'We couldn’t send that. Try again.';
		} finally {
			busy = false;
		}
	}
</script>

<Seo
	title="Send feedback"
	description="Tell the RealTalk team what happened or what would make it better."
/>

<PageSheet
	title="Send feedback"
	intro="What happened, or what would make RealTalk better? A real person reads every note."
>
	<div class="feedback">
		{#if done}
			<Surface tone="well" padded={false}
				><p class="feedback__done">Thank you. We read every note.</p></Surface
			>
		{:else}
			<form class="feedback__form" onsubmit={send}>
				<Input
					kind="multiline"
					rows={6}
					label="Your feedback"
					bind:value={message}
					error={messageError}
				/>
				{#if TESTING}
					<Input
						kind="multiline"
						rows={2}
						label="How would you fix it? (optional)"
						placeholder="Change X to Y"
						bind:value={fix}
					/>
					<NoteTips />
				{/if}
				<Input
					label="Email (optional, if you want a reply)"
					type="email"
					inputmode="email"
					autocomplete="email"
					bind:value={email}
					error={emailError}
				/>
				{#if error}<p class="feedback__error" role="alert">{error}</p>{/if}
				<Button variant="primary" type="submit" disabled={busy || message.trim() === ''}
					>{busy ? 'Sending…' : 'Send feedback'}</Button
				>
			</form>
		{/if}
	</div>
</PageSheet>

<style>
	.feedback {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		max-width: var(--rt-width-read);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.feedback__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.feedback__done {
		margin: 0;
		padding: var(--rt-space-4);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.feedback__error {
		margin: 0;
		color: var(--rt-error);
		font-size: var(--rt-body-size);
	}
	@media (min-width: 768px) {
		.feedback__form > :global(.rt-button) {
			align-self: flex-start;
		}
	}
</style>
