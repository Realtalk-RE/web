<script>
	import Icon from '../Icon/Icon.svelte';

	let { tiles = [], columns = 3, onpick } = $props();
</script>

<div class="rt-calc-tray" style:--rt-calc-tray-columns={columns}>
	{#each tiles as tile (tile.id)}
		<button type="button" class="rt-calc-tray__tile" onclick={() => onpick?.(tile.id)}>
			<Icon name={tile.icon} size={22} />
			<span>{tile.name}</span>
		</button>
	{/each}
</div>

<style>
	.rt-calc-tray {
		display: grid;
		grid-template-columns: repeat(var(--rt-calc-tray-columns), minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.rt-calc-tray__tile {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4) var(--rt-space-2);
		border: 0;
		border-radius: var(--rt-radius-well);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		cursor: pointer;
		transition:
			background-color var(--rt-motion) var(--rt-motion-ease),
			translate var(--rt-motion-press) var(--rt-motion-ease);
	}
	@media (hover: hover) {
		.rt-calc-tray__tile:hover {
			background: color-mix(in srgb, var(--rt-ink) 8%, var(--rt-wash));
		}
	}
	.rt-calc-tray__tile:active {
		translate: 0 1px;
	}
	.rt-calc-tray__tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-calc-tray__tile {
			transition: none;
		}
	}
</style>
