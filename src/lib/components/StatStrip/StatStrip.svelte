<script>
	let { stats = [], size = 'title', bare = false } = $props();
</script>

{#if stats.length}
	<dl class="rt-stat-strip rt-stat-strip--{size}" class:rt-stat-strip--bare={bare} style:--rt-stat-count={stats.length}>
		{#each stats as stat (stat.label)}
			<div class="rt-stat-strip__stat">
				<dt>{stat.label}</dt>
				<dd class:rt-stat-strip__value--up={stat.tone === 'up'}>{stat.value}</dd>
			</div>
		{/each}
	</dl>
{/if}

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
	.rt-stat-strip--bare {
		gap: var(--rt-space-5);
		padding: 0;
		border: 0;
		border-radius: 0;
	}
	.rt-stat-strip--bare .rt-stat-strip__stat {
		gap: var(--rt-space-1);
		padding: 0;
	}
	.rt-stat-strip--bare .rt-stat-strip__stat + .rt-stat-strip__stat {
		border-left: 0;
	}
	.rt-stat-strip--bare.rt-stat-strip--title dd {
		font-size: var(--rt-heading-size);
		line-height: var(--rt-heading-line);
		letter-spacing: var(--rt-heading-tracking);
	}

	dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
