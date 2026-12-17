<script>
	let {
		padding = 'var(--rt-space-5)',
		plainOnPhone = false,
		flat = false,
		media,
		children
	} = $props();
</script>

<div
	class="rt-card"
	class:rt-card--plain={plainOnPhone}
	class:rt-card--flat={flat}
>
	{#if media}
		<div class="rt-card__media">
			{@render media()}
		</div>
	{/if}
	<div class="rt-card__content" style:--rt-card-padding={padding}>
		{@render children?.()}
	</div>
</div>

<style>
	.rt-card {
		display: flex;
		flex-direction: column;
		height: 100%;
		box-sizing: border-box;
		border-radius: var(--rt-radius-card);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-card-edge);
		overflow: hidden;
	}

	.rt-card--flat {
		border-radius: var(--rt-radius-well);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}

	.rt-card__content {
		flex: 1;
		padding: var(--rt-card-padding);
	}

	@media (max-width: 767px) {
		.rt-card__content {
			padding: min(var(--rt-card-padding), var(--rt-space-4));
		}
		.rt-card--plain {
			overflow: visible;
			border: 0;
			border-radius: 0;
			background: none;
			box-shadow: none;
		}
		.rt-card--plain .rt-card__content {
			padding: 0;
		}
	}

	.rt-card__media {
		line-height: 0;
	}

	.rt-card__media :global(img),
	.rt-card__media :global(svg) {
		display: block;
		width: 100%;
	}
</style>
