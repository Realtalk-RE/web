<script>
	let { parts = [], label = '' } = $props();

	const TONES = ['ink', 'blue', 'ink-2', 'line'];
	const toneOf = (index) => TONES[index % TONES.length];
	const summary = $derived(label || parts.map((p) => `${p.label} ${p.share} percent`).join(', '));
</script>

<div class="rt-allocation">
	<div class="rt-allocation__bar" role="img" aria-label={summary}>
		{#each parts as part, i (part.label)}
			<span
				class="rt-allocation__segment rt-allocation__segment--{toneOf(i)}"
				style:width="{part.share}%"
			></span>
		{/each}
	</div>
	<ul class="rt-allocation__legend">
		{#each parts as part, i (part.label)}
			<li>
				<span class="rt-allocation__dot rt-allocation__dot--{toneOf(i)}"></span>
				<span class="rt-allocation__label">{part.label}</span>
				{#if part.note}<span class="rt-allocation__note">{part.note}</span>{/if}
				<b class="rt-allocation__share">{part.share}%</b>
			</li>
		{/each}
	</ul>
</div>

<style>
	.rt-allocation {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
	}

	.rt-allocation__bar {
		display: flex;
		height: 0.75rem;
		gap: 2px;
	}
	.rt-allocation__segment {
		min-width: 0.25rem;
	}
	.rt-allocation__segment:first-child {
		border-radius: var(--rt-radius-pill) 0 0 var(--rt-radius-pill);
	}
	.rt-allocation__segment:last-child {
		border-radius: 0 var(--rt-radius-pill) var(--rt-radius-pill) 0;
	}
	.rt-allocation__segment:only-child {
		border-radius: var(--rt-radius-pill);
	}

	.rt-allocation__segment--ink,
	.rt-allocation__dot--ink {
		background: var(--rt-ink);
	}
	.rt-allocation__segment--blue,
	.rt-allocation__dot--blue {
		background: var(--rt-blue);
	}
	.rt-allocation__segment--ink-2,
	.rt-allocation__dot--ink-2 {
		background: var(--rt-ink-2);
	}
	.rt-allocation__segment--line,
	.rt-allocation__dot--line {
		background: var(--rt-line);
	}

	.rt-allocation__legend {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-allocation__legend li {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.rt-allocation__dot {
		flex: none;
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 50%;
	}
	.rt-allocation__label {
		flex: 1;
		min-width: 0;
	}
	.rt-allocation__note {
		color: var(--rt-ink-2);
	}
	.rt-allocation__share {
		min-width: 3rem;
		text-align: right;
		font-weight: 600;
	}
</style>
