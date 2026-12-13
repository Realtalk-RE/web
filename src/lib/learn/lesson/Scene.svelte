<script>
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';

	let { stats = [], label = '', children, controls, overlay } = $props();
</script>

<figure class="scene">
	<div class="scene__stage" role="img" aria-label={label}>
		{@render children?.()}
	</div>
	{#if overlay}
		<div class="scene__overlay">{@render overlay()}</div>
	{/if}
	{#if stats.length}
		<div class="scene__stats" aria-live="polite">
			<StatStrip {stats} size="body" />
		</div>
	{/if}
	{#if controls}
		<div class="scene__controls">{@render controls()}</div>
	{/if}
</figure>

<style>
	.scene {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		width: 100%;
		margin: 0;
	}
	.scene__overlay {
		position: absolute;
		top: 6%;
		left: 3.75%;
		z-index: calc(var(--rt-z-raised) + 1);
	}
	.scene__stage {
		width: 100%;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		overflow: hidden;
	}
	.scene__stage :global(svg) {
		display: block;
		width: 100%;
		height: auto;
	}
	.scene__stats :global(.rt-stat-strip dd) {
		font-variant-numeric: tabular-nums;
	}
	.scene__controls {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
</style>
