<script>
	/**
	 * The frame every masthead section page sits in, matching the News sheet (NewsSection, canvas
	 * N1): the full width up to 80rem with 2rem gutters, one Paper sheet under the masthead, Line
	 * edges open on top with rounded bottom corners, and the section's name in Display over a Line
	 * rule. Phones drop the frame (N6): one column with 1.25rem gutters.
	 *
	 * title: the section's name. intro: an optional line under it. action: an optional snippet
	 * at the head's right (SectionHead's action). children: the page body.
	 */
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';

	let { title, intro = '', action, children } = $props();
</script>

<main class="page">
	<div class="page__sheet">
		<header class="page__head">
			<SectionHead {title} level={1} size="display" {action} />
			{#if intro}<p class="page__intro">{intro}</p>{/if}
		</header>
		<div class="page__body">
			{@render children?.()}
		</div>
	</div>
</main>

<style>
	.page {
		width: 100%;
		max-width: 80rem;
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

	.page__body {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		padding: 2rem;
	}

	/* Mobile — N6: one column, no frame. */
	@media (max-width: 767px) {
		.page {
			padding: 0 1.25rem 2rem;
		}
		.page__sheet {
			border: 0;
			background: none;
		}
		.page__head {
			padding: 1rem 0 0.75rem;
		}
		.page__body {
			padding: 1.25rem 0;
		}
	}
</style>
