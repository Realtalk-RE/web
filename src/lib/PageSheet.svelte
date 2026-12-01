<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';

	let { title, intro = '', action, toolbar, compact = false, children } = $props();
</script>

<main class="page">
	<div class="page__sheet" class:page__sheet--compact={compact}>
		<header class="page__head">
			<SectionHead {title} level={1} size={compact ? 'title' : 'display'} {action} />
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
		padding: 0 2rem 3rem;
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
		padding: 2rem 2rem 1rem;
		border-bottom: 1px solid var(--rt-line);
	}
	.page__head :global(.rt-section-head) {
		padding-bottom: 0.5rem;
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
		padding: 1rem 2rem 0.75rem;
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
		margin-top: 1.25rem;
	}

	.page__body {
		--rt-container-inset: 2rem;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding: 2rem;
	}

	/* Mobile — N6: one column, no frame. */
	@media (max-width: 767px) {
		.page {
			padding: 0 1.5rem 2rem;
		}
		.page__sheet {
			border: 0;
			background: none;
		}
		.page__head {
			padding: 1.5rem 0 1rem;
		}
		.page__sheet--compact .page__head {
			padding: 1rem 0 0.5rem;
		}
		.page__body {
			--rt-container-inset: 1.5rem;
			gap: 1.75rem;
			padding: 1.5rem 0;
		}
	}
</style>
