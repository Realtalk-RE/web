<script>
	/**
	 * RealTalk Card — the shared shell behind PropertyCard, PostCard, ProfileCard, etc.
	 * (phase 2). Squircle 40 radius, Lift shadow. A full-width button placed inside takes
	 * the card's radius minus its own inset, not a separate flatter radius (shape rule).
	 *
	 * `media` is an optional full-bleed slot (image/illustration) that sits above the
	 * padded `children` content, clipped to the card's own top corners.
	 */
	let { padding = '1.25rem', media, children } = $props();
</script>

<div class="rt-card">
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

	.rt-card__content {
		padding: var(--rt-card-padding);
	}

	@media (max-width: 767px) {
		.rt-card {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
		.rt-card__content {
			padding: var(--rt-card-padding);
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
