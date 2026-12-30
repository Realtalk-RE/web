<script>
	import Gauge from '../Gauge/Gauge.svelte';

	let { question = '', percent = 0, votes = 0, answer = '', onanswer } = $props();

	const CHOICES = [
		{ id: 'yes', label: 'Yes' },
		{ id: 'no', label: 'No' }
	];
</script>

<article class="rt-question">
	<div class="rt-question__head">
		<h3>{question}</h3>
		<Gauge
			value={percent}
			text="{percent.toFixed(1)}%"
			label="Said yes"
			tone={percent >= 50 ? 'up' : 'down'}
		/>
	</div>
	<div class="rt-question__choices" role="group" aria-label={question}>
		{#each CHOICES as choice (choice.id)}
			<button
				type="button"
				aria-pressed={answer === choice.id}
				onclick={() => onanswer?.(answer === choice.id ? '' : choice.id)}>{choice.label}</button
			>
		{/each}
	</div>
	<p>{votes.toLocaleString('en-US')} {votes === 1 ? 'vote' : 'votes'}</p>
</article>

<style>
	.rt-question {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
	}

	.rt-question__head {
		flex: 1;
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
	}

	h3 {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-weight: var(--rt-weight-semibold);
		text-wrap: balance;
	}

	.rt-question__choices {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--rt-space-2);
	}

	button {
		min-height: 2.75rem;
		border: 1px solid transparent;
		border-radius: var(--rt-space-3);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-family: inherit;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		font-weight: var(--rt-weight-semibold);
		cursor: pointer;
		transition: background-color var(--rt-motion-press) ease-out;
	}

	button:hover {
		background: var(--rt-line);
	}

	button[aria-pressed='true'] {
		border-color: var(--rt-blue);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}

	button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	p {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
	}
</style>
