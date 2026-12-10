<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let { title = '', framed = false, scrollable = false, closeLabel = '', onclose, filter, tabs, pinned, children } = $props();
</script>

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

	.rt-feed-column__body {
		display: flex;
		flex-direction: column;
	}
</style>
