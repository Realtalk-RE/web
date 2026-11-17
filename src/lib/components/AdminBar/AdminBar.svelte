<script>
	import Toggle from '../Toggle/Toggle.svelte';

	let { label = 'Admin', title = 'Edit mode', checked = $bindable(false), onchange, children } = $props();
</script>

<div class="rt-admin-bar" role="region" aria-label={label}>
	<span class="rt-admin-bar__label">{label}</span>
	<Toggle trailing {title} bind:checked {onchange} />
	{#if children}<div class="rt-admin-bar__extra">{@render children()}</div>{/if}
</div>

<style>
	.rt-admin-bar {
		display: flex;
		align-items: center;
		gap: 1rem;
		min-height: 2.75rem;
		padding: 0 1rem;
		box-shadow: inset 0 2px 0 var(--rt-blue);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-admin-bar__label {
		font-weight: 600;
		color: var(--rt-blue-text);
	}

	.rt-admin-bar__extra {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-left: auto;
	}
</style>
