<script>
	/**
	 * A 1–10 market score (scores.js) as ten bars that fill with color up to the score. 'large'
	 * adds the number and its word; 'small' is the row for cards and lists, with `name` (such as
	 * "Cash flow") in front. With no score the bars stay empty and say so.
	 */
	let { score = null, size = 'small', name = '', label = 'Score' } = $props();
	const heat = $derived(score);

	const filled = $derived(heat ? Math.round(heat.score) : 0);
	const text = $derived(
		heat ? `${heat.score.toFixed(1)} out of 10, ${heat.label}` : 'Not scored yet'
	);
</script>

<div
	class="heat heat--{size}"
	role="meter"
	aria-label={label}
	aria-valuemin="1"
	aria-valuemax="10"
	aria-valuenow={heat?.score}
	aria-valuetext={text}
>
	{#if name && size !== 'large'}<span class="heat__name" aria-hidden="true">{name}</span>{/if}
	<span class="heat__bars" aria-hidden="true">
		{#each Array.from({ length: 10 }, (_, i) => i + 1) as n (n)}
			<span class="heat__bar" class:heat__bar--on={n <= filled}></span>
		{/each}
	</span>
	{#if size === 'large'}
		<span class="heat__read" aria-hidden="true">
			{#if heat}<b>{heat.score.toFixed(1)}</b> / 10 · {heat.label}{:else}Not scored yet{/if}
		</span>
	{:else}
		<span class="heat__small" aria-hidden="true">{heat ? heat.score.toFixed(1) : '—'}</span>
	{/if}
</div>

<style>
	.heat {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.heat--large {
		flex-direction: column;
		align-items: stretch;
		gap: 0.5rem;
	}
	.heat__bars {
		flex: 1;
		display: grid;
		grid-template-columns: repeat(10, minmax(0, 1fr));
		gap: 0.25rem;
		min-width: 6rem;
	}
	.heat__bar {
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.heat--large .heat__bar {
		height: 0.75rem;
	}
	.heat__bar--on {
		background: var(--rt-blue);
	}
	.heat__read {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.heat__read b {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.heat__name {
		flex: none;
		width: 4.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.heat__small {
		flex: none;
		min-width: 1.75rem;
		text-align: right;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
		font-variant-numeric: tabular-nums;
	}
</style>
