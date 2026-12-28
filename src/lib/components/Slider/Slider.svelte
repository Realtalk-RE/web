<script>
	let {
		value = $bindable(0),
		min = 0,
		max = 100,
		step = 1,
		label = '',
		format = (n) => `${n}`,
		valueText = format,
		oninput
	} = $props();

	let at = $derived(Math.min(1, Math.max(0, (value - min) / Math.max(step, max - min))));

	function onSlide(event) {
		value = Number(event.target.value);
		oninput?.(value);
	}
</script>

<div class="rt-slider" style:--at={at}>
	<div class="rt-slider__track">
		<span class="rt-slider__rail"></span>
		<span class="rt-slider__fill"></span>
		<input
			type="range"
			{min}
			{max}
			{step}
			{value}
			oninput={onSlide}
			aria-label={label || undefined}
			aria-valuetext={valueText(value)}
		/>
	</div>
	<div class="rt-slider__ends" aria-hidden="true">
		<span>{format(min)}</span>
		<span>{format(max)}</span>
	</div>
</div>

<style>
	.rt-slider {
		width: 100%;
		font-family: var(--rt-font-family);
	}
	.rt-slider__track {
		position: relative;
		height: 2.75rem;
	}
	.rt-slider__rail,
	.rt-slider__fill {
		position: absolute;
		top: 1.125rem;
		left: 0;
		height: 0.5rem;
		border-radius: var(--rt-radius-pill);
	}
	.rt-slider__rail {
		right: 0;
		background: var(--rt-line);
	}
	.rt-slider__fill {
		width: calc(1rem + (100% - 2rem) * var(--at));
		background: var(--rt-blue);
	}
	input {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 2.75rem;
		margin: 0;
		background: none;
		cursor: pointer;
		touch-action: pan-y;
		appearance: none;
		-webkit-appearance: none;
	}
	input:focus-visible {
		outline: none;
	}
	input::-webkit-slider-runnable-track {
		height: 2rem;
		background: none;
	}
	input::-moz-range-track {
		background: none;
	}
	input::-webkit-slider-thumb {
		appearance: none;
		-webkit-appearance: none;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
		box-shadow: var(--rt-shadow-raise);
		cursor: grab;
	}
	input::-moz-range-thumb {
		box-sizing: border-box;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
		box-shadow: var(--rt-shadow-raise);
		cursor: grab;
	}
	input:active::-webkit-slider-thumb {
		cursor: grabbing;
	}
	input:active::-moz-range-thumb {
		cursor: grabbing;
	}
	input:focus-visible::-webkit-slider-thumb {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	input:focus-visible::-moz-range-thumb {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-slider__ends {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-variant-numeric: tabular-nums;
		color: var(--rt-ink-2);
	}
</style>
