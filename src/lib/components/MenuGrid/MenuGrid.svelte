<script>
	let { tiles = [], label = 'Menu', onnavigate } = $props();
</script>

<ul class="rt-menu-grid" aria-label={label}>
	{#each tiles as tile (tile.href)}
		<li>
			<a
				class="rt-menu-grid__tile"
				href={tile.href}
				aria-current={tile.current ? 'page' : undefined}
				onclick={() => onnavigate?.(tile)}
			>
				<span class="rt-menu-grid__label">{tile.label}</span>
				<img class="rt-menu-grid__art" src={tile.art} alt="" width="40" height="40" />
			</a>
		</li>
	{/each}
</ul>

<style>
	.rt-menu-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-menu-grid__tile {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--rt-space-4);
		box-sizing: border-box;
		height: 100%;
		min-height: 7rem;
		padding: var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		text-decoration: none;
		transition: transform var(--rt-motion) var(--rt-motion-ease-out);
	}
	.rt-menu-grid__label {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		overflow-wrap: break-word;
	}
	.rt-menu-grid__art {
		display: block;
		width: 2.5rem;
		height: 2.5rem;
	}
	.rt-menu-grid__tile:active {
		transform: scale(0.97);
	}
	.rt-menu-grid__tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-menu-grid__tile[aria-current] {
		background: var(--rt-wash);
		border-color: var(--rt-ink-2);
	}
	@media (hover: hover) {
		.rt-menu-grid__tile:hover {
			background: var(--rt-wash);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-menu-grid__tile {
			transition: none;
		}
	}
</style>
