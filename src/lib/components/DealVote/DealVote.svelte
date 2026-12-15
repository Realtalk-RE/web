<script>
	import { pollAnswers } from '../DealPoll/DealPoll.svelte';

	let { pick = '', busy = false, error = '', onvote } = $props();
</script>

<div class="rt-deal-vote">
	<span class="rt-deal-vote__label">Would you buy this?</span>
	<div class="rt-deal-vote__answers" role="group" aria-label="Would you buy this?">
		{#each pollAnswers as answer (answer.id)}
			<button
				type="button"
				class="rt-deal-vote__answer"
				aria-pressed={pick === answer.id}
				disabled={busy}
				onclick={() => onvote?.(answer.id)}
			>
				{answer.label}
			</button>
		{/each}
	</div>
	{#if error}<p class="rt-deal-vote__error" role="alert">{error}</p>{/if}
</div>

<style>
	.rt-deal-vote {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-deal-vote__label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}

	.rt-deal-vote__answers {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.5rem;
	}

	.rt-deal-vote__answer {
		height: 2.75rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
		transition: background-color var(--rt-motion-press) ease;
	}
	@media (hover: hover) {
		.rt-deal-vote__answer:hover:not(:disabled) {
			background: var(--rt-wash);
		}
	}
	.rt-deal-vote__answer[aria-pressed='true'] {
		color: var(--rt-blue-text);
		background: var(--rt-wash);
	}
	.rt-deal-vote__answer:disabled {
		cursor: default;
		opacity: var(--rt-disabled-opacity);
	}
	.rt-deal-vote__answer:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-deal-vote__error {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-error);
	}
</style>
