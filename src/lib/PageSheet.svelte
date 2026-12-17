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
		--rt-container-inset: 0rem;
		width: 100%;
		padding: 0 var(--rt-frame-inset) var(--rt-space-7);
		box-sizing: border-box;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.page__sheet {
		background: var(--rt-paper);
	}

	.page__head {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-6);
	}
	.page__head--bare {
		padding-top: 0;
	}
	.page__head :global(.rt-section-head) {
		padding-bottom: 0;
	}
	.page__intro {
		margin: 0;
		max-width: var(--rt-width-read);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.page__toolbar {
		display: flex;
		justify-content: flex-start;
		margin-top: var(--rt-space-4);
	}
	.page__head--bare .page__toolbar {
		margin-top: 0;
	}
	.page__sheet--compact .page__head {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: var(--rt-space-3);
	}

	.page__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-section-gap);
		padding-top: var(--rt-space-6);
	}
	.page__head--bare + .page__body {
		padding-top: 0;
	}

	@media (max-width: 767px) {
		.page {
			--rt-bleed: var(--rt-gutter);
			padding-bottom: var(--rt-space-6);
		}
		.page__sheet {
			background: none;
		}
		.page__head {
			padding-top: var(--rt-space-4);
		}
		.page__head--bare {
			padding-top: 0;
		}
		.page__body {
			padding-top: var(--rt-space-5);
		}
	}
</style>
