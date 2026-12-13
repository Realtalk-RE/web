<script>
	import { play } from '#lib/feedback/sound.js';

	let { label, value = $bindable(0), min = 0, max = 100, step = 1, format = (v) => v } = $props();

	const fill = $derived(((value - min) / (max - min)) * 100);
	let lastTick = 0;

	function onInput() {
		const now = performance.now();
		if (now - lastTick > 55) {
			play('tick');
			lastTick = now;
		}
	}
</script>

<label class="knob">
	<span class="knob__row">
		<span class="knob__label">{label}</span>
		<output class="knob__value">{format(value)}</output>
	</span>
	<input type="range" {min} {max} {step} bind:value oninput={onInput} style:--fill="{fill}%" />
</label>

<style>
	.knob {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		width: 100%;
		font-family: var(--rt-font-family);
	}
	.knob__row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--rt-space-3);
	}
	.knob__label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.knob__value {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink);
	}
	input {
		appearance: none;
		width: 100%;
		height: 1.75rem;
		margin: 0;
		background: transparent;
		cursor: pointer;
	}
	input::-webkit-slider-runnable-track {
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: linear-gradient(to right, var(--rt-blue) var(--fill), var(--rt-wash) var(--fill));
	}
	input::-moz-range-track {
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	input::-moz-range-progress {
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-blue);
	}
	input::-webkit-slider-thumb {
		appearance: none;
		width: 1.5rem;
		height: 1.5rem;
		translate: 0 -0.5625rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		border: 2px solid var(--rt-blue);
		box-shadow: var(--rt-shadow-raise);
		transition: scale var(--rt-motion) var(--rt-motion-ease);
	}
	input::-moz-range-thumb {
		width: 1.25rem;
		height: 1.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		border: 2px solid var(--rt-blue);
		box-shadow: var(--rt-shadow-raise);
	}
	input:active::-webkit-slider-thumb {
		scale: 1.2;
	}
	input:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
		border-radius: var(--rt-radius-pill);
	}
	@media (prefers-reduced-motion: reduce) {
		input::-webkit-slider-thumb {
			transition: none;
		}
	}
</style>
