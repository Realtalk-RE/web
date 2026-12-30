<script>
	import Icon from '../Icon/Icon.svelte';

	let {
		icon = '',
		label = '',
		value = '',
		note = '',
		action = '',
		actionIcon = '',
		actionLabel = '',
		filled = false,
		onclick
	} = $props();
</script>

<button
	type="button"
	class="rt-action-tile"
	class:rt-action-tile--filled={filled}
	aria-label={actionLabel || undefined}
	{onclick}
>
	{#if icon}<span class="rt-action-tile__icon"><Icon name={icon} size={16} /></span>{/if}
	{#if label}<span class="rt-action-tile__label">{label}</span>{/if}
	{#if value}<span class="rt-action-tile__value">{value}</span>{/if}
	{#if note}<span class="rt-action-tile__note">{note}</span>{/if}
	{#if actionIcon}
		<span class="rt-action-tile__corner"><Icon name={actionIcon} size={12} /></span>
	{/if}
	{#if action}<span class="rt-action-tile__action">{action}</span>{/if}
</button>

<style>
	.rt-action-tile {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		box-sizing: border-box;
		width: 100%;
		min-width: 0;
		height: 100%;
		padding: var(--rt-space-3);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-well);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		text-align: left;
		cursor: pointer;
	}
	.rt-action-tile--filled {
		border-color: transparent;
		background: var(--rt-wash);
	}
	.rt-action-tile__corner {
		position: absolute;
		top: var(--rt-space-3);
		right: var(--rt-space-3);
		display: inline-flex;
		color: var(--rt-ink-2);
	}
	.rt-action-tile__icon {
		display: inline-flex;
		margin-bottom: var(--rt-space-2);
		color: var(--rt-blue-text);
	}
	.rt-action-tile__label,
	.rt-action-tile__note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.rt-action-tile__value {
		font-size: var(--rt-h6-size);
		line-height: var(--rt-h6-line);
		letter-spacing: var(--rt-h6-tracking);
		font-weight: var(--rt-h6-weight);
		font-variant-numeric: tabular-nums;
	}
	.rt-action-tile__action {
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-h6-line);
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	.rt-action-tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (hover: hover) {
		.rt-action-tile:hover {
			border-color: var(--rt-ink-2);
		}
	}
</style>
