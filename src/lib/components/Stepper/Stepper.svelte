<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk Stepper — canvas artboard 03 (Bedrooms / Bathrooms / Units). A label, then
	 * 44px Wash circles with line − and + around the value ("Any", "2+"). A button at its
	 * limit drops to 40%.
	 */
	let { label = '', value = 'Any', onchange, min = 0, max = 8 } = $props();

	const current = $derived(typeof value === 'number' ? value : 0);

	function step(delta) {
		onchange?.(Math.min(max, Math.max(min, current + delta)));
	}
</script>

<div class="rt-stepper">
	<span class="rt-stepper__label">{label}</span>
	<div class="rt-stepper__controls">
		<button
			type="button"
			class="rt-stepper__button"
			onclick={() => step(-1)}
			disabled={current <= min}
			aria-label="Fewer {label}"
		>
			<Icon name="minus" size={16} />
		</button>
		<span class="rt-stepper__value" aria-live="polite">{value}</span>
		<button
			type="button"
			class="rt-stepper__button"
			onclick={() => step(1)}
			disabled={current >= max}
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
		width: 2.75rem;
		height: 2.75rem;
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
	.rt-stepper__button:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.rt-stepper__button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-stepper__value {
		width: 2.5rem;
		text-align: center;
	}
</style>
