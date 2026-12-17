<script>
	let { done = 0, total = 0, size = 16, tone = 'var(--rt-blue)' } = $props();

	const share = $derived(total > 0 ? Math.min(Math.max(done / total, 0), 1) : 0);
</script>

<svg class="rt-progress-ring" width={size} height={size} viewBox="0 0 20 20" aria-hidden="true">
	<circle class="rt-progress-ring__track" cx="10" cy="10" r="8" />
	{#if share > 0}
		<circle
			class="rt-progress-ring__fill"
			cx="10"
			cy="10"
			r="8"
			pathLength="100"
			style:stroke={tone}
			style:stroke-dashoffset={100 - share * 100}
		/>
	{/if}
</svg>

<style>
	.rt-progress-ring {
		display: block;
		flex: none;
		rotate: -90deg;
	}
	.rt-progress-ring__track,
	.rt-progress-ring__fill {
		fill: none;
		stroke-width: 3;
	}
	.rt-progress-ring__track {
		stroke: color-mix(in srgb, var(--rt-ink) 20%, transparent);
	}
	.rt-progress-ring__fill {
		stroke-dasharray: 100;
		stroke-linecap: round;
		transition: stroke-dashoffset var(--rt-motion) ease-out;
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-progress-ring__fill {
			transition: none;
		}
	}
</style>
