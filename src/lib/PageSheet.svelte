<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';

	let {
		title,
		intro = '',
		action,
		heading,
		toolbar,
		ruled = true,
		compact = false,
		children
	} = $props();
</script>

<main class="page" class:page--unruled={!ruled}>
	<div class="page__sheet" class:page__sheet--compact={compact}>
		<header class="page__head" class:page__head--bare={!title && !intro}>
			{#if title}<SectionHead
					{title}
					level={1}
					size={compact ? 'title' : 'display'}
					{action}
					{heading}
				/>{/if}
			{#if intro}<p class="page__intro">{intro}</p>{/if}
			{#if toolbar}<div class="page__toolbar">{@render toolbar()}</div>{/if}
		</header>
		<div class="page__body">
			{@render children?.()}
		</div>
	</div>
</main>

<style>
	.page {
		width: 100%;
		margin: 0 auto;
		padding: 0 var(--rt-gutter) var(--rt-space-7);
		box-sizing: border-box;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.page__sheet {
		border: 1px solid var(--rt-line);
		border-top: 0;
		border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}

	.page__head {
		padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-4);
		border-bottom: 1px solid var(--rt-line);
	}
	.page__head--bare {
		padding-top: 0;
		border-bottom: 0;
	}
	.page__head--bare .page__toolbar {
		margin-top: 0;
	}
	.page--unruled .page__head {
		border-bottom: 0;
		padding-bottom: var(--rt-space-2);
	}
	.page--unruled .page__body {
		padding-top: 0;
	}
	.page__head :global(.rt-section-head) {
		padding-bottom: var(--rt-space-2);
	}
	.page__intro {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.page__sheet--compact .page__head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.75rem;
		padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-3);
	}
	.page__sheet--compact .page__head :global(.rt-section-head) {
		padding-bottom: 0;
	}
	.page__sheet--compact .page__body {
		padding-top: 1.25rem;
	}
	.page__toolbar {
		display: flex;
		justify-content: flex-start;
		margin-top: var(--rt-space-4);
	}

	.page__body {
		--rt-container-inset: var(--rt-gutter);
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		padding: var(--rt-gutter);
	}

	@media (max-width: 767px) {
		.page {
			--rt-bleed: var(--rt-gutter);
			padding: 0 0 var(--rt-space-4);
		}
		.page__sheet {
			border: 0;
			background: none;
		}
		.page__head {
			padding: var(--rt-space-4) var(--rt-gutter);
		}
		.page__head--bare {
			padding-top: 0;
		}
		.page__sheet--compact .page__head {
			padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-2);
		}
		.page__body {
			gap: var(--rt-space-5);
			padding: var(--rt-space-4) var(--rt-gutter);
		}
	}
</style>
