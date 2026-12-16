<script>
	let { tone = 'paper', padded = true, fill = false, as = 'div', children, ...rest } = $props();
</script>

<svelte:element
	this={as}
	class="rt-surface rt-surface--{tone}"
	class:rt-surface--padded={padded}
	class:rt-surface--fill={fill}
	{...rest}
>
	{@render children?.()}
</svelte:element>

<style>
	.rt-surface {
		box-sizing: border-box;
		min-width: 0;
		border-radius: var(--rt-radius-card);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-card-edge);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
	}
	.rt-surface--fill {
		height: 100%;
	}
	.rt-surface--padded {
		padding: var(--rt-space-5);
	}
	.rt-surface--well {
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
		box-shadow: none;
	}
	.rt-surface--well.rt-surface--padded {
		padding: var(--rt-space-4);
	}
	.rt-surface--blue,
	.rt-surface--up {
		box-shadow: none;
		color: var(--rt-on-cta);
	}
	.rt-surface--blue {
		background: var(--rt-cta);
	}
	.rt-surface--up {
		background: var(--rt-card-up);
	}
</style>
