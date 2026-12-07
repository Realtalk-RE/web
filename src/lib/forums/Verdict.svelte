<script>
	import PostPoll from '#lib/components/PostPoll/PostPoll.svelte';
	import { VERDICT_QUESTION, counterId } from '#lib/calculators/reviewDeal.js';
	import { endsLabel } from './api.js';

	let { poll, onvote, onunvote, oncounter } = $props();

	const counter = $derived(counterId(poll));

	function vote(id) {
		onvote?.(id);
		if (id === counter) oncounter?.();
	}
</script>

<section class="verdict" aria-label={VERDICT_QUESTION}>
	<h3 class="verdict__question">{VERDICT_QUESTION}</h3>
	<PostPoll
		options={poll.options}
		myVote={poll.myVote}
		closed={poll.closed}
		endsLabel={endsLabel(poll.endsAt)}
		onvote={vote}
		{onunvote}
	/>
	{#if poll.myVote && poll.myVote === counter && !poll.closed}
		<p class="verdict__nudge">
			You’d counter. <button type="button" onclick={() => oncounter?.()}>Say what you’d pay</button>
		</p>
	{/if}
</section>

<style>
	.verdict {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		font-family: var(--rt-font-family);
	}
	.verdict__question {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}
	.verdict__nudge {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.verdict__nudge button {
		padding: 0;
		border: 0;
		background: none;
		font: inherit;
		font-weight: 600;
		color: var(--rt-blue-text);
		cursor: pointer;
	}
</style>
