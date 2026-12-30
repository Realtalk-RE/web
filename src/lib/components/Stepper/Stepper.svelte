<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		label = '',
		value = 'Any',
		onchange,
		min = 0,
		max = 8,
		by = 1,
		size = 'default',
		format = (shown) => shown
	} = $props();

	const current = $derived(typeof value === 'number' ? value : 0);
	const atMin = $derived(current <= min);
	const atMax = $derived(current >= max);

	function step(delta) {
		const next = Math.min(max, Math.max(min, current + delta * by));
		if (next === current) return;
		onchange?.(next);
	}
</script>

<div class="rt-stepper rt-stepper--{size}" role="group" aria-label={label}>
	<span class="rt-stepper__label">{label}</span>
	<div class="rt-stepper__controls">
		<button
			type="button"
			class="rt-stepper__button"
			onclick={() => step(-1)}
			aria-disabled={atMin}
			aria-label="Fewer {label}"
		>
			<Icon name="minus" size={16} />
		</button>
		<span class="rt-stepper__value" aria-live="polite">{format(value)}</span>
		<button
			type="button"
			class="rt-stepper__button"
			onclick={() => step(1)}
			aria-disabled={atMax}
			aria-label="More {label}"
		>
			<Icon name="plus" size={16} />
		</button>
	</div>
</div>

<style>
	.rt-stepper {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.5rem 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-stepper__controls {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	.rt-stepper__button {
		position: relative;
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border-radius: 50%;
		border: none;
		background: var(--rt-wash);
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}
	.rt-stepper__button::after {
		content: '';
		position: absolute;
		inset: -0.125rem;
	}
	.rt-stepper__button[aria-disabled='true'] {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.rt-stepper__button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-stepper--small {
		padding: var(--rt-space-1) 0;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
	}
	.rt-stepper--small .rt-stepper__controls {
		gap: 0.5rem;
	}
	.rt-stepper--small .rt-stepper__button {
		width: 1.75rem;
		height: 1.75rem;
	}
	.rt-stepper--small .rt-stepper__button::after {
		inset: -0.5rem -0.25rem;
	}

	.rt-stepper__value {
		min-width: 2.5rem;
		text-align: center;
		white-space: nowrap;
		font-variant-numeric: tabular-nums;
	}
</style>
