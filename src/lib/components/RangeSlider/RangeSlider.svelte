<script>
	/**
	 * RealTalk RangeSlider — canvas artboard 03 "Sliders". A 104px histogram (bars in range turn
	 * Blue), a 2px Line track with the chosen span in Blue, two 32px Paper thumbs on Raise, and
	 * Minimum / Maximum read-outs in outlined 48px pills.
	 */
	let {
		bars = [],
		min = 0,
		max = 100,
		low = $bindable(0),
		high = $bindable(100),
		step = 1,
		format = (n) => `${n}`
	} = $props();

	let barMax = $derived(Math.max(1, ...bars));
	let range = $derived(Math.max(1, max - min));
	let lowAt = $derived((low - min) / range);
	let highAt = $derived((high - min) / range);

	function barIsSelected(i) {
		const position = min + (i / Math.max(1, bars.length - 1)) * range;
		return position >= low && position <= high;
	}

	function onLowInput(e) {
		low = Math.min(Number(e.target.value), high - step);
		e.target.value = low;
	}

	function onHighInput(e) {
		high = Math.max(Number(e.target.value), low + step);
		e.target.value = high;
	}
</script>

<div class="rt-range-slider">
	<div>
		<div class="rt-range-slider__histogram" aria-hidden="true">
			{#each bars as bar, i (i)}
				<span
					class="rt-range-slider__bar"
					class:rt-range-slider__bar--active={barIsSelected(i)}
					style:height="{Math.max(6, (bar / barMax) * 100)}%"
				></span>
			{/each}
		</div>
		<div class="rt-range-slider__track" style:--low={lowAt} style:--high={highAt}>
			<span class="rt-range-slider__rail"></span>
			<span class="rt-range-slider__fill"></span>
			<input
				type="range"
				{min}
				{max}
				{step}
				value={low}
				oninput={onLowInput}
				aria-label="Minimum"
				aria-valuetext={format(low)}
			/>
			<input
				type="range"
				{min}
				{max}
				{step}
				value={high}
				oninput={onHighInput}
				aria-label="Maximum"
				aria-valuetext={format(high)}
			/>
		</div>
	</div>
	<div class="rt-range-slider__values">
		<span class="rt-range-slider__value">
			<span class="rt-range-slider__caption">Minimum</span>
			<span class="rt-range-slider__pill">{format(low)}</span>
		</span>
		<span class="rt-range-slider__value rt-range-slider__value--end">
			<span class="rt-range-slider__caption">Maximum</span>
			<span class="rt-range-slider__pill">{format(high)}</span>
		</span>
	</div>
</div>

<style>
	.rt-range-slider {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-range-slider__histogram {
		display: flex;
		align-items: flex-end;
		gap: 3px;
		height: 6.5rem;
		padding: 0 1rem;
	}
	.rt-range-slider__bar {
		flex: 1;
		background: var(--rt-line);
		border-radius: 3px 3px 0 0;
	}
	.rt-range-slider__bar--active {
		background: var(--rt-blue);
	}

	/* The track overlaps the histogram's base by half its height, like the canvas. */
	.rt-range-slider__track {
		position: relative;
		height: 2.75rem;
		margin-top: -1.375rem;
	}
	.rt-range-slider__rail,
	.rt-range-slider__fill {
		position: absolute;
		top: 1.3125rem;
		height: 2px;
	}
	.rt-range-slider__rail {
		left: 1rem;
		right: 1rem;
		background: var(--rt-line);
	}
	.rt-range-slider__fill {
		left: calc(1rem + (100% - 2rem) * var(--low));
		width: calc((100% - 2rem) * (var(--high) - var(--low)));
		background: var(--rt-blue);
	}

	.rt-range-slider__track input[type='range'] {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 2.75rem;
		margin: 0;
		background: none;
		pointer-events: none;
		appearance: none;
		-webkit-appearance: none;
	}
	.rt-range-slider__track input[type='range']::-webkit-slider-runnable-track {
		height: 2.75rem;
		background: none;
	}
	.rt-range-slider__track input[type='range']::-moz-range-track {
		background: none;
	}
	.rt-range-slider__track input[type='range']::-webkit-slider-thumb {
		appearance: none;
		-webkit-appearance: none;
		pointer-events: auto;
		width: 2rem;
		height: 2rem;
		margin-top: 0.375rem;
		border-radius: 50%;
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
		box-shadow: var(--rt-shadow-raise);
		cursor: grab;
	}
	.rt-range-slider__track input[type='range']::-moz-range-thumb {
		pointer-events: auto;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
		box-shadow: var(--rt-shadow-raise);
		cursor: grab;
	}
	.rt-range-slider__track input[type='range']:focus-visible::-webkit-slider-thumb {
		outline: var(--rt-focus-ring);
		outline-offset: 2px;
	}
	.rt-range-slider__track input[type='range']:focus-visible::-moz-range-thumb {
		outline: var(--rt-focus-ring);
		outline-offset: 2px;
	}

	.rt-range-slider__values {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.rt-range-slider__value {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.375rem;
	}
	.rt-range-slider__value--end {
		align-items: flex-end;
	}
	.rt-range-slider__caption {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-range-slider__pill {
		min-width: 7.5rem;
		height: 3rem;
		box-sizing: border-box;
		padding: 0 1.25rem;
		border-radius: var(--rt-radius-pill);
		border: 1px solid var(--rt-line);
		display: flex;
		align-items: center;
		justify-content: center;
	}
</style>
