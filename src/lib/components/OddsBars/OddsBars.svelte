<script>
	let { rows = [] } = $props();

	const top = $derived(Math.max(...rows.map((row) => row.percent)));
</script>

<dl class="rt-odds">
	{#each rows as row (row.id)}
		<div class="rt-odds__row" class:rt-odds__row--top={row.percent === top}>
			<dt>{row.label}</dt>
			<dd>
				<span class="rt-odds__rail" aria-hidden="true">
					<span class="rt-odds__fill" style:width="{row.percent}%"></span>
				</span>
				<span class="rt-odds__percent">{row.percent}%</span>
			</dd>
		</div>
	{/each}
</dl>

<style>
	.rt-odds {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		margin: 0;
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-odds__row {
		display: grid;
		gap: var(--rt-space-1) var(--rt-space-5);
	}

	.rt-odds__row--top {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}

	dd {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		margin: 0;
	}

	.rt-odds__rail {
		flex: 1;
		height: 0.5rem;
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}

	.rt-odds__fill {
		display: block;
		height: 100%;
		border-radius: inherit;
		background: color-mix(in srgb, var(--rt-blue) 35%, var(--rt-paper));
		transition: width var(--rt-motion-slow) var(--rt-motion-ease-out);
	}

	.rt-odds__row--top .rt-odds__fill {
		background: var(--rt-blue);
	}

	.rt-odds__percent {
		min-width: 3rem;
		text-align: right;
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}

	@media (min-width: 768px) {
		.rt-odds__row {
			grid-template-columns: 12rem minmax(0, 1fr);
			align-items: center;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-odds__fill {
			transition: none;
		}
	}
</style>
