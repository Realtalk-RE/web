<script>
	import Button from '../Button/Button.svelte';

	let { plans = [], busy = '', onselect } = $props();
</script>

<div class="rt-price-chart" role="list">
	{#each plans as plan (plan.id)}
		<div class="rt-price-chart__plan" class:rt-price-chart__plan--best={plan.best} role="listitem">
			{#if plan.badge}<span class="rt-price-chart__badge">{plan.badge}</span>{/if}
			<span class="rt-price-chart__label">{plan.label}</span>
			<span class="rt-price-chart__price">
				{plan.price}<span class="rt-price-chart__unit">{plan.unit}</span>
			</span>
			{#if plan.note}<span class="rt-price-chart__note">{plan.note}</span>{/if}
			<Button
				variant={plan.best ? 'primary' : 'outline'}
				disabled={!!busy}
				onclick={() => onselect?.(plan.id)}
			>
				{busy === plan.id ? 'Opening checkout…' : plan.cta}
			</Button>
		</div>
	{/each}
</div>

<style>
	.rt-price-chart {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: 0.75rem;
		width: 100%;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
		text-align: left;
	}

	.rt-price-chart__plan {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}

	.rt-price-chart__plan--best {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}

	.rt-price-chart__badge {
		position: absolute;
		top: 1rem;
		right: 1rem;
		height: 1.5rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-blue) 12%, transparent);
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		white-space: nowrap;
	}

	.rt-price-chart__label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}

	.rt-price-chart__price {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-price-chart__unit {
		margin-left: 0.25rem;
		font-size: var(--rt-body-size);
		font-weight: 600;
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}

	.rt-price-chart__note {
		min-height: var(--rt-meta-line);
		margin-bottom: 0.75rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-price-chart__plan :global(.rt-button) {
		width: 100%;
		margin-top: auto;
	}
</style>
