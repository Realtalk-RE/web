<script>
	let {
		padding = '1.25rem',
		plainOnPhone = false,
		flat = false,
		fill = false,
		media,
		children
	} = $props();
</script>

<div
	class="rt-card"
	class:rt-card--plain={plainOnPhone}
	class:rt-card--flat={flat}
	class:rt-card--fill={fill}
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
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		overflow: hidden;
	}

	.rt-card--fill {
		height: 100%;
		box-sizing: border-box;
	}

	.rt-card--flat {
		border-radius: var(--rt-radius-squircle-24);
		box-shadow: none;
		border: 1px solid var(--rt-line);
	}

	.rt-card__content {
		padding: var(--rt-card-padding);
	}

	@media (max-width: 767px) {
		.rt-card {
			border-radius: var(--rt-radius-squircle-24);
		}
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
