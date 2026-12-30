<script>
	let { value = 0, text = `${value}%`, label = '', tone = 'up', size = 'small' } = $props();

	const filled = $derived(Math.min(Math.max(value, 0), 100));
</script>

<div
	class="rt-gauge rt-gauge--{size}"
	class:rt-gauge--down={tone === 'down'}
	role="img"
	aria-label={label ? `${label}: ${text}` : text}
>
	<svg viewBox="0 0 100 54" aria-hidden="true">
		<path class="rt-gauge__rail" d="M4 50A46 46 0 0 1 96 50" pathLength="100" />
		{#if filled > 0}
			<path
				class="rt-gauge__fill"
				d="M4 50A46 46 0 0 1 96 50"
				pathLength="100"
				stroke-dasharray="{filled} 200"
			/>
		{/if}
	</svg>
	<span class="rt-gauge__text">{text}</span>
</div>

<style>
	.rt-gauge {
		flex: none;
		position: relative;
		width: 4rem;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
		font-size: var(--rt-paragraph-small-size);
		line-height: 1;
		letter-spacing: var(--rt-paragraph-small-tracking);
	}

	.rt-gauge--large {
		width: 8rem;
		font-size: var(--rt-h4-size);
		letter-spacing: var(--rt-h4-tracking);
	}

	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}

	path {
		fill: none;
		stroke-width: 7;
		stroke-linecap: round;
	}

	.rt-gauge__rail {
		stroke: var(--rt-line);
	}

	.rt-gauge__fill {
		stroke: var(--rt-up);
		transition: stroke-dasharray var(--rt-motion-slow) var(--rt-motion-ease-out);
	}

	.rt-gauge--down .rt-gauge__fill {
		stroke: var(--rt-error);
	}

	.rt-gauge__text {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		text-align: center;
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-gauge__fill {
			transition: none;
		}
	}
</style>
