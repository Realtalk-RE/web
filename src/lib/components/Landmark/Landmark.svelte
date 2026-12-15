<script>
	import { landmarks } from './landmarks.js';

	let { name = 'skyline', size = 20, label = '' } = $props();

	let paths = $derived(landmarks[name] ?? landmarks.skyline);
	let drawing = $state(true);
	let finished = 0;

	function pathDone() {
		finished += 1;
		if (finished >= paths.length) drawing = false;
	}
</script>

<svg
	class="rt-landmark"
	class:rt-landmark--drawing={drawing}
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.75"
	stroke-linecap="round"
	stroke-linejoin="round"
	role={label ? 'img' : undefined}
	aria-label={label || undefined}
	aria-hidden={label ? undefined : 'true'}
	onanimationend={pathDone}
>
	{#each paths as d, i (i)}
		<path {d} pathLength="1" style:--i={i} class="rt-landmark__path" />
	{/each}
</svg>

<style>
	.rt-landmark {
		display: block;
		flex: none;
		overflow: visible;
	}
	.rt-landmark__path {
		stroke-dasharray: 1;
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-landmark--drawing .rt-landmark__path {
			animation: rt-landmark-draw var(--rt-motion-slow) var(--rt-motion-ease) both;
			animation-delay: calc(var(--i) * 60ms);
		}
	}

	@keyframes -global-rt-landmark-draw {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
</style>
