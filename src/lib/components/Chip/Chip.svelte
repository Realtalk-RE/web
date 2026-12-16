<script>
	let { tone = 'up', label = '', children } = $props();
</script>

<span class="rt-chip rt-chip--{tone}">
	{#if children}{@render children()}{:else}{label}{/if}
</span>

<style>
	.rt-chip {
		display: inline-flex;
		align-items: center;
		height: 1.75rem;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		white-space: nowrap;
	}
	.rt-chip--up {
		background: color-mix(in srgb, var(--rt-up) 12%, transparent);
		color: var(--rt-up);
	}
	.rt-chip--flat {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	.rt-chip--on-fill {
		background: color-mix(in srgb, var(--rt-on-cta) 20%, transparent);
		color: var(--rt-on-cta);
	}
</style>
