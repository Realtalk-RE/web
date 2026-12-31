<script>
	let { points = [], label } = $props();

	const WIDTH = 96;
	const HEIGHT = 32;
	const PAD = 3;

	const low = $derived(Math.min(...points));
	const spread = $derived(Math.max(...points) - low || 1);
	const line = $derived(
		points
			.map((value, i) => {
				const x = (i / (points.length - 1)) * WIDTH;
				const y = PAD + (1 - (value - low) / spread) * (HEIGHT - PAD * 2);
				return `${x.toFixed(1)},${y.toFixed(1)}`;
			})
			.join(' ')
	);
	const down = $derived(points.at(-1) < points[0]);
</script>

<svg
	class:down
	viewBox="0 0 {WIDTH} {HEIGHT}"
	preserveAspectRatio="none"
	role="img"
	aria-label={label}
>
	<polyline points={line} />
</svg>

<style>
	svg {
		display: block;
		width: 5rem;
		height: 1.5rem;
		margin-left: auto;
	}
	polyline {
		fill: none;
		stroke: var(--rt-up);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.down polyline {
		stroke: var(--rt-error);
	}
</style>
