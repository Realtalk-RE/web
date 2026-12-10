<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Checkbox from '#lib/components/Toggle/Checkbox.svelte';
	import { featureOn } from '#lib/features.js';

	let name = $state('');
	let email = $state('');
	let question = $state('');
	let video = $state('');
	let onShow = $state(true);
	let busy = $state(false);
	let done = $state(false);
	let error = $state('');

	const valid = $derived(
		name.trim() !== '' &&
			/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) &&
			question.trim().length >= 10
	);

	async function submit(event) {
		event.preventDefault();
		busy = true;
		error = '';
		try {
			const res = await fetch('/api/v1/ask', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					name: name.trim(),
					email: email.trim(),
					question: question.trim(),
					video_url: video.trim(),
					ok_on_show: onShow,
					source: 'realtalkrealestate.com/ask'
				})
			});
			if (!res.ok) throw new Error();
			done = true;
		} catch {
			error = 'We couldn’t send your question. Try again.';
		} finally {
			busy = false;
		}
	}
</script>

<Seo
	title="Ask David"
	description="Send David Greene your real estate question. He answers listener questions on Seeing Greene."
/>

<PageSheet
	title="Ask David"
	intro="Stuck on a deal, a loan or your next step? Send David your question. He answers listener questions on Seeing Greene."
>
	<div class="ask">
		{#if !featureOn('ask')}
			<p class="ask__note">Questions go through David’s site for now.</p>
			<Button variant="primary" href="https://davidgreene24.com/ask">Send your question</Button>
		{:else if done}
			<p class="ask__note">
				Got it. If David picks your question for the show, we’ll email you before it airs.
			</p>
			<Button variant="outline" href="/forums">Ask the community too</Button>
		{:else}
			<form class="ask__form" onsubmit={submit}>
				<Input label="Your first name" bind:value={name} />
				<Input label="Email" inputmode="email" bind:value={email} />
				<Input label="Your question" kind="multiline" rows={4} bind:value={question} {error} />
				<Input label="Video link (optional)" inputmode="url" bind:value={video} />
				<Checkbox
					label="David can read my question and first name on the show."
					bind:checked={onShow}
				/>
				<Button variant="primary" type="submit" disabled={busy || !valid}>Send my question</Button>
			</form>
			<p class="ask__fine">
				General education only, not financial, legal or tax advice. Don’t include account numbers or
				other private details.
			</p>
		{/if}
	</div>
</PageSheet>

<style>
	.ask {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-4);
		max-width: 40rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.ask__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		width: 100%;
	}
	.ask__note,
	.ask__fine {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.ask__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
