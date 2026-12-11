<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let {
		title = '',
		variant = 'column',
		framed = false,
		scrollable = false,
		closeLabel = '',
		onclose,
		onreorder,
		onhandledown,
		dragging = false,
		filter,
		tabs,
		pinned,
		children
	} = $props();
</script>

{#if variant === 'panel'}
	<section
		class="rt-feed-column rt-feed-column--panel"
		class:rt-feed-column--scrollable={scrollable}
		class:rt-feed-column--dragging={dragging}
		aria-label={title ? `${title} feed` : 'Feed'}
	>
		<header class="rt-feed-column__title-row">
			<div class="rt-feed-column__heading">
				<h2 class="rt-feed-column__title">{title}</h2>
				{#if filter}{@render filter()}{/if}
			</div>
			{#if onhandledown}
				<button
					type="button"
					class="rt-feed-column__grip"
					aria-label={`Move ${title} feed. Drag, or use the left and right arrow keys.`}
					onpointerdown={onhandledown}
					onkeydown={(event) => {
						if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
						event.preventDefault();
						onreorder?.(event.key === 'ArrowLeft' ? -1 : 1);
					}}
				>
					<Icon name="grip" size={16} />
				</button>
			{/if}
			{#if onclose}
				<button
					type="button"
					class="rt-feed-column__close"
					aria-label={closeLabel || `Close ${title} feed`}
					onclick={onclose}
				>
					<Icon name="x" size={20} />
				</button>
			{/if}
		</header>
		<div class="rt-feed-column__panel">
			{#if tabs || pinned}
				<div class="rt-feed-column__panel-head">
					{#if tabs}{@render tabs()}{/if}
					{#if pinned}<div class="rt-feed-column__pinned">{@render pinned()}</div>{/if}
				</div>
			{/if}
			<div class="rt-feed-column__body">
				{@render children?.()}
			</div>
		</div>
	</section>
{:else}
<section
		class="rt-feed-column"
		class:rt-feed-column--framed={framed}
		class:rt-feed-column--scrollable={scrollable}
		aria-label={title ? `${title} feed` : 'Feed'}
	>
		{#if title || tabs || pinned}
			<header class="rt-feed-column__head">
				{#if title}
					<div class="rt-feed-column__bar">
						<div class="rt-feed-column__heading">
							<h2 class="rt-feed-column__title">{title}</h2>
							{#if filter}{@render filter()}{/if}
						</div>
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
				{#if pinned}
					<div class="rt-feed-column__pinned">{@render pinned()}</div>
				{/if}
			</header>
		{/if}
	
		<div class="rt-feed-column__body">
			{@render children?.()}
		</div>
	</section>
{/if}

<style>
	.rt-feed-column {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-feed-column--framed {
		border-inline: 1px solid var(--rt-line);
	}
	.rt-feed-column--scrollable {
		height: 100%;
		overflow-y: auto;
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
		scrollbar-gutter: stable;
	}
	.rt-feed-column--framed + .rt-feed-column--framed {
		margin-inline-start: -1px;
	}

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
	@media (max-width: 767px) {
		.rt-feed-column__bar {
			padding-left: 1rem;
		}
	}
	.rt-feed-column__heading {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-width: 0;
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

	.rt-feed-column__head :global(.rt-category-tabs) {
		border-bottom: 0;
	}

	.rt-feed-column__pinned {
		border-top: 1px solid var(--rt-line);
		background: var(--rt-screen);
	}
	.rt-feed-column__pinned :global(.rt-post-composer) {
		border-bottom: 0;
	}

	.rt-feed-column__title-row {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-1);
		min-height: 3.5rem;
		padding: 0 0 0 var(--rt-space-4);
	}
	.rt-feed-column__grip {
		position: absolute;
		inset-block: 0;
		inset-inline-start: 0;
		display: inline-flex;
		align-items: center;
		justify-content: flex-start;
		width: var(--rt-space-4);
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--rt-ink-2);
		cursor: grab;
		opacity: 0;
		touch-action: none;
		transition:
			opacity var(--rt-motion) var(--rt-motion-ease-out),
			color var(--rt-motion) var(--rt-motion-ease-out);
	}
	.rt-feed-column__grip :global(svg) {
		translate: calc(var(--rt-space-4) * -80 / 256) 0;
	}
	.rt-feed-column--panel:hover .rt-feed-column__grip,
	.rt-feed-column__grip:focus-visible,
	.rt-feed-column--dragging .rt-feed-column__grip {
		opacity: 1;
	}
	.rt-feed-column__grip:hover {
		color: var(--rt-ink);
	}
	.rt-feed-column__grip:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-feed-column--dragging .rt-feed-column__grip {
		cursor: grabbing;
	}
	@media (hover: none) {
		.rt-feed-column__grip {
			opacity: 1;
		}
	}
	.rt-feed-column__close {
		display: inline-flex;
		flex: none;
		align-items: center;
		justify-content: center;
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
		border: 1px solid var(--rt-line);
		border-radius: 50%;
		background: transparent;
		box-shadow: none;
		color: var(--rt-ink);
		cursor: pointer;
	}
	.rt-feed-column__close:hover {
		background: var(--rt-wash);
	}
	.rt-feed-column__close:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-feed-column__panel {
		flex: 1 1 auto;
		overflow: clip;
		border: 0.5px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
	.rt-feed-column--panel.rt-feed-column--scrollable .rt-feed-column__panel {
		display: flex;
		flex-direction: column;
		min-height: 0;
		border-bottom: 0;
		border-end-start-radius: 0;
		border-end-end-radius: 0;
		overflow-x: clip;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: none;
	}
	.rt-feed-column--panel.rt-feed-column--scrollable {
		height: 100%;
		min-height: 0;
	}
	.rt-feed-column__panel-head {
		position: sticky;
		top: 0;
		z-index: 3;
		background: var(--rt-paper);
		border-bottom: 0.5px solid var(--rt-line);
	}

	.rt-feed-column__body {
		display: flex;
		flex: 1 0 auto;
		flex-direction: column;
	}
</style>
