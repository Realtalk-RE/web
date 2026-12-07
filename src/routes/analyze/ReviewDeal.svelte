<script>
	import { tick } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { REVIEW_PROMPT } from '#lib/calculators/reviewDeal.js';
	import { featureOn } from '#lib/features.js';

	/** "Review my deal" under a result: post the receipt to the forums for other investors to check. */
	let { forum = 'Single-family', onpost } = $props();

	let open = $state(false);
	let note = $state('');
	let busy = $state(false);
	let error = $state('');
	let posted = $state(false);
	let box = $state();

	async function start() {
		open = true;
		await tick();
		box?.querySelector('textarea, input')?.focus();
	}

	async function post() {
		busy = true;
		error = '';
		try {
			posted = (await onpost?.(note)) !== false;
		} catch (err) {
			error = err?.message || 'Couldn’t post that. Try again.';
		} finally {
			busy = false;
		}
	}
</script>

<section class="review" aria-label="Review my deal">
	{#if posted}
		<p class="review__done">
			<Icon name="check" size={18} />
			<span
				>Posted to the {forum} forum. Replies show up there{featureOn('notifications')
					? ' and in your notifications'
					: ''}.</span
			>
		</p>
		<Button variant="link" href="/forums">See it in the forums</Button>
	{:else if !open}
		<Button variant="outline" onclick={start}><Icon name="chat" size={18} /> Review my deal</Button>
		<p>Post this receipt to the {forum} forum and let other investors check your math.</p>
	{:else}
		<div class="review__box" bind:this={box}>
			<Input kind="multiline" label="Add a note" placeholder={REVIEW_PROMPT} bind:value={note} />
			<p>Your receipt and every number behind it go with the post, so anyone can rerun it.</p>
			{#if error}<p class="review__error" role="alert">{error}</p>{/if}
			<div class="review__actions">
				<Button variant="primary" onclick={post} disabled={busy}>
					{busy ? 'Posting…' : `Post to ${forum}`}
				</Button>
				<Button variant="ghost" onclick={() => (open = false)}>Cancel</Button>
			</div>
		</div>
	{/if}
</section>

<style>
	.review {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		max-width: 40rem;
		margin: 1.25rem auto 0;
		text-align: center;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.review p {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.review__box {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
		text-align: left;
	}
	.review__actions {
		display: flex;
		gap: 0.5rem;
	}
	.review p.review__error {
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
	}
	.review p.review__done {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--rt-up);
		font-weight: var(--rt-title-weight);
	}
</style>
