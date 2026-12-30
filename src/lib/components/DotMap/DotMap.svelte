<script>
	import { LAND_HEIGHT, LAND_PATH, LAND_WIDTH, placeOnLand } from './land.js';

	let { points = [], label = 'World map' } = $props();

	const dots = $derived(points.map((point) => ({ ...point, ...placeOnLand(point) })));
</script>

<div class="rt-dot-map" role="img" aria-label={label}>
	<svg viewBox="0 0 {LAND_WIDTH} {LAND_HEIGHT}" aria-hidden="true">
		<path class="rt-dot-map__land" d={LAND_PATH} />
	</svg>
	{#each dots as dot (dot.id)}
		<span class="rt-dot-map__dot" style:left="{dot.x * 100}%" style:top="{dot.y * 100}%"></span>
	{/each}
</div>

<style>
	.rt-dot-map {
		position: relative;
		width: 100%;
	}
	.rt-dot-map svg {
		display: block;
		width: 100%;
		height: auto;
	}
	.rt-dot-map__land {
		fill: var(--rt-bar-muted);
	}
	.rt-dot-map__dot {
		position: absolute;
		width: 0.75rem;
		height: 0.75rem;
		border: 2px solid var(--rt-paper);
		border-radius: 50%;
		background: var(--rt-blue);
		translate: -50% -50%;
	}
</style>
