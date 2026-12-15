<script>
	let { label = '', value = '', unit = '', size = 'value', quiet = 'var(--rt-ink-2)' } = $props();
</script>

<div class="rt-stat rt-stat--{size}" style:--rt-stat-quiet={quiet}>
	{#if label}<span class="rt-stat__label">{label}</span>{/if}
	<span class="rt-stat__value">{value}{#if unit}<small>{unit}</small>{/if}</span>
</div>

<style>
	.rt-stat {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
		font-family: var(--rt-font-family);
	}
	.rt-stat__label {
		color: var(--rt-stat-quiet);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.rt-stat__value {
		font-size: var(--rt-value-size);
		line-height: var(--rt-value-line);
		font-weight: 600;
		letter-spacing: var(--rt-value-tracking);
		font-variant-numeric: tabular-nums;
	}
	.rt-stat--hero .rt-stat__value {
		font-size: var(--rt-hero-size);
		line-height: var(--rt-hero-line);
	}
	.rt-stat--title .rt-stat__value {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-stat__value small {
		margin-inline-start: var(--rt-space-1);
		color: var(--rt-stat-quiet);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 400;
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-stat--title .rt-stat__value small {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
</style>
