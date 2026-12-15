<script>
	let { href = '#', name = '', note = '', cover = '', icon = '' } = $props();
</script>

<a class="rt-market-tile" {href}>
	<span class="rt-market-tile__cover">
		{#if cover}<img src={cover} alt="" loading="lazy" />{/if}
	</span>
	<span class="rt-market-tile__body">
		{#if icon}
			<span class="rt-market-tile__mark">
				<img src={icon} alt="" width="28" height="28" />
			</span>
		{/if}
		<span class="rt-market-tile__words">
			<b>{name}</b>
			{#if note}<span>{note}</span>{/if}
		</span>
	</span>
</a>

<style>
	.rt-market-tile {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		height: 100%;
		overflow: hidden;
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-market-tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (hover: hover) {
		.rt-market-tile:hover {
			background: var(--rt-motion-tint);
		}
	}
	.rt-market-tile__cover {
		display: block;
		aspect-ratio: 16 / 7;
		background: var(--rt-wash);
		overflow: hidden;
	}
	.rt-market-tile__cover img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-market-tile__body {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: var(--rt-space-4);
	}
	.rt-market-tile__mark ~ .rt-market-tile__words {
		padding-top: var(--rt-space-3);
	}
	.rt-market-tile__mark {
		position: absolute;
		top: -1.25rem;
		left: 0.875rem;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
	}
	.rt-market-tile__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-market-tile__words b {
		font-weight: var(--rt-title-weight);
	}
	.rt-market-tile__words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	@media (max-width: 767px) {
		.rt-market-tile {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
		.rt-market-tile__mark {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
</style>
