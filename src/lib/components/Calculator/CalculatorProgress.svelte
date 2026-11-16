<script>
	/**
	 * RealTalk CalculatorProgress — canvas artboards N4a / N4b. One 4px pill per question,
	 * 4px apart, sharing the width: Ink once reached, Line ahead.
	 */
	let { total = 0, reached = 0, label = '' } = $props();
</script>

<div
	class="rt-calc-progress"
	role="progressbar"
	aria-label={label || undefined}
	aria-valuemin="0"
	aria-valuemax={total}
	aria-valuenow={reached}
>
	{#each { length: total }, i (i)}
		<span class:rt-calc-progress__bar--on={i < reached}></span>
	{/each}
</div>

<style>
	.rt-calc-progress {
		display: flex;
		gap: 0.25rem;
	}
	.rt-calc-progress span {
		flex: 1;
		height: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.rt-calc-progress .rt-calc-progress__bar--on {
		background: var(--rt-ink);
	}
</style>
