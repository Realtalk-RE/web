<script>
	/**
	 * RealTalk StatStrip — canvas artboards 04 / 09. Numbers side by side in an outlined
	 * Squircle 24, split by Line. size 'title' centers big numbers over meta labels (a
	 * profile's Doors / Cash flow / Markets); 'body' puts the meta label over the value
	 * (Rent / Costs / Cash flow). tone 'up' turns a value Up green (rule 02).
	 *
	 * stats: [{ label, value, tone?: 'up' }]
	 */
	let { stats = [], size = 'title' } = $props();
</script>

<dl class="rt-stat-strip rt-stat-strip--{size}" style:--rt-stat-count={stats.length}>
	{#each stats as stat (stat.label)}
		<div class="rt-stat-strip__stat">
			<dd class:rt-stat-strip__value--up={stat.tone === 'up'}>{stat.value}</dd>
			<dt>{stat.label}</dt>
		</div>
	{/each}
</dl>

<style>
	.rt-stat-strip {
		display: grid;
		grid-template-columns: repeat(var(--rt-stat-count), minmax(0, 1fr));
		margin: 0;
		padding: 1rem 0;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-stat-strip--body {
		padding: 0.75rem 0;
	}

	.rt-stat-strip__stat {
		display: flex;
		flex-direction: column;
		padding: 0 1rem;
	}
	.rt-stat-strip__stat + .rt-stat-strip__stat {
		border-left: 1px solid var(--rt-line);
	}
	.rt-stat-strip--title .rt-stat-strip__stat {
		text-align: center;
	}
	.rt-stat-strip--body .rt-stat-strip__stat {
		flex-direction: column-reverse;
		justify-content: flex-end;
	}

	dd {
		margin: 0;
		font-weight: 600;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-stat-strip--title dd {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.rt-stat-strip__value--up {
		color: var(--rt-up);
	}
	dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	@media (max-width: 767px) {
		.rt-stat-strip {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
</style>
