<script>
	import { menuTiles } from '#lib/nav.js';

	let { current = '', active = '', feedback = '', editor = false, onnavigate } = $props();

	const tiles = $derived(menuTiles({ feedback, editor }));
	const currentHref = $derived(
		tiles.find((t) => t.href === current)?.href ?? tiles.find((t) => t.id && t.id === active)?.href
	);
</script>

<ul class="menu-grid">
	{#each tiles as tile (tile.href)}
		<li>
			<a
				class="menu-grid__tile"
				href={tile.href}
				aria-current={tile.href === currentHref ? 'page' : undefined}
				onclick={() => onnavigate?.()}
			>
				<span class="menu-grid__label">{tile.label}</span>
				<img class="menu-grid__art" src={tile.art} alt="" width="40" height="40" />
			</a>
		</li>
	{/each}
</ul>

<style>
	.menu-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.menu-grid__tile {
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
		text-decoration: none;
		transition: transform var(--rt-motion) var(--rt-motion-ease-out);
	}
	.menu-grid__label {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		overflow-wrap: break-word;
	}
	.menu-grid__art {
		display: block;
		width: 2.5rem;
		height: 2.5rem;
	}
	.menu-grid__tile:active {
		transform: scale(0.97);
	}
	.menu-grid__tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.menu-grid__tile[aria-current] {
		background: var(--rt-wash);
		border-color: var(--rt-ink-2);
	}
	@media (hover: hover) {
		.menu-grid__tile:hover {
			background: var(--rt-wash);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.menu-grid__tile {
			transition: none;
		}
	}
</style>
