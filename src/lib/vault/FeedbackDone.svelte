<script>
	import Button from '#lib/components/Button/Button.svelte';
	import { passForumTest, passedForumTest } from './deals.js';

	let { deal, ondone } = $props();

	let done = $state(passedForumTest(deal));
	const dealHref = $derived(`/deals/${encodeURIComponent(deal.id)}`);

	function complete() {
		const updated = passForumTest(deal.id);
		done = true;
		ondone?.(updated);
	}
</script>

<div class="feedback-done">
	{#if done}
		<p class="feedback-done__note" role="status">
			Feedback is in. {deal.title} passed the forum test and moved to Offer.
		</p>
		<Button variant="tint" size="compact" href={dealHref}>Open the deal</Button>
	{:else}
		<p class="feedback-done__note">
			When members have weighed in on {deal.title}, mark it complete and the deal moves to Offer.
		</p>
		<Button variant="primary" size="compact" onclick={complete}>Feedback process complete</Button>
	{/if}
</div>

<style>
	.feedback-done {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
	}
	.feedback-done__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
