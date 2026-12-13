<script>
	import Icon from '../Icon/Icon.svelte';
	let { tone = 'strip', prevLabel = 'Previous', nextLabel = 'Next', onprev, onnext } = $props();
</script>

<div class="rt-pager rt-pager--{tone}">
	<button
		type="button"
		class="rt-pager__btn rt-pager__btn--prev"
		aria-label={prevLabel}
		onclick={onprev}
	>
		<Icon name="chevron-left" size={16} />
	</button>
	<button
		type="button"
		class="rt-pager__btn rt-pager__btn--next"
		aria-label={nextLabel}
		onclick={onnext}
	>
		<Icon name="chevron-right" size={16} />
	</button>
</div>

<style>
	.rt-pager {
		flex: none;
		display: flex;
		gap: 0.75rem;
	}

	.rt-pager--rail {
		gap: 0.5rem;
	}

	.rt-pager__btn {
		position: relative;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-pager__btn::after {
		content: '';
		position: absolute;
		inset: -0.375rem;
	}

	.rt-pager__btn:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-pager__btn--next {
		box-shadow: var(--rt-shadow-raise);
	}

	.rt-pager--strip .rt-pager__btn--prev {
		background: none;
		color: var(--rt-ink-2);
	}

	.rt-pager--rail .rt-pager__btn--prev {
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
</style>
