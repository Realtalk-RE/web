<script>
	/**
	 * RealTalk FeedColumn — the forum feed's container. The feed sits straight on the screen
	 * ground, with no fill and no shadow. Strokes in Line mark out the section and
	 * PostCard's own dividers mark out each post (rule 06: subtract the card, keep the lines).
	 *
	 * A head that sticks to the top of the page while the feed scrolls under it: an optional
	 * Title row (`title`, plus a ghost × when `onclose` is set, so a column can be dismissed),
	 * then the `tabs` snippet, usually a CategoryTabs strip that picks the column's forum. The
	 * posts are the `children`.
	 *
	 * framed: true (wide screens, several feeds side by side) draws a Line all round the
	 * column with Squircle 40 corners (the card radius from the shape tokens); false (phones, one feed) draws only the Line under the head, so the feed runs
	 * edge to edge.
	 */
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let { title = '', framed = false, closeLabel = '', onclose, tabs, children } = $props();
</script>

<section
	class="rt-feed-column"
	class:rt-feed-column--framed={framed}
	aria-label={title ? `${title} feed` : 'Feed'}
>
	{#if title || tabs}
		<header class="rt-feed-column__head">
			{#if title}
				<div class="rt-feed-column__bar">
					<h2 class="rt-feed-column__title">{title}</h2>
					{#if onclose}
						<Button
							variant="ghost"
							size="compact"
							shape="circle"
							aria-label={closeLabel || `Close ${title} feed`}
							onclick={onclose}
						>
							<Icon name="x" size={20} />
						</Button>
					{/if}
				</div>
			{/if}
			{#if tabs}{@render tabs()}{/if}
		</header>
	{/if}

	<div class="rt-feed-column__body">
		{@render children?.()}
	</div>
</section>

<style>
	.rt-feed-column {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-feed-column--framed {
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
	}
	/* The stuck head keeps the column's top corners, and clips the tabs' hover tint to them. */
	.rt-feed-column--framed .rt-feed-column__head {
		overflow: clip;
		border-start-start-radius: var(--rt-radius-squircle-40);
		border-start-end-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
	}

	/* The head rides the top of the page on the screen ground, so posts slide under it. */
	.rt-feed-column__head {
		position: sticky;
		top: 0;
		z-index: 3;
		background: var(--rt-screen);
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-feed-column__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 3.5rem;
		padding: 0.375rem 0.75rem 0.375rem 1.5rem;
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-feed-column__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* CategoryTabs draws its own Line; the head's Line already closes the section. */
	.rt-feed-column__head :global(.rt-category-tabs) {
		border-bottom: 0;
	}

	.rt-feed-column__body {
		display: flex;
		flex-direction: column;
	}
</style>
