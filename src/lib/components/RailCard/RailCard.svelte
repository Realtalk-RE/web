<script>
	import SectionHead from '../SectionHead/SectionHead.svelte';
	/**
	 * RealTalk RailCard — canvas N3b's right rail ("People in this story", "Today in PHX", "The
	 * numbers"). A Squircle 24 box with a Line edge and a Title head; `href` adds a Meta 600 Blue
	 * Text "See all". The children set their own 20px side padding (rows run edge to edge for
	 * their Lines); `padded` pads the whole card instead.
	 */
	let { title = '', href = '', linkLabel = 'See all', padded = false, children } = $props();
</script>

<section class="rt-rail-card" class:rt-rail-card--padded={padded} aria-label={title}>
	<div class="rt-rail-card__head">
		<SectionHead {title} level={3}>
			{#snippet action()}
				{#if href}<a class="rt-rail-card__link" {href}>{linkLabel}</a>{/if}
			{/snippet}
		</SectionHead>
	</div>
	{@render children?.()}
</section>

<style>
	.rt-rail-card {
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}

	.rt-rail-card__head {
		padding: 1.25rem 1.25rem 0.5rem;
	}

	.rt-rail-card--padded {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.25rem;
	}

	.rt-rail-card--padded .rt-rail-card__head {
		padding: 0;
	}

	.rt-rail-card__link {
		position: relative;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}

	.rt-rail-card__link::after {
		content: '';
		position: absolute;
		inset: -0.8125rem -0.5rem;
	}

	.rt-rail-card__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	@media (max-width: 767px) {
		.rt-rail-card {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
		}
	}
</style>
