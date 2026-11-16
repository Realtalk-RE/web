<script>
	import Icon from '../Icon/Icon.svelte';
	/**
	 * RealTalk Pager — the previous / next pair from canvas N1. 36px circles; each one's hit
	 * area reaches 44px.
	 *  - strip (the markets strip): Previous is bare Ink 2, Next is Paper on Raise.
	 *  - rail (Today’s videos):     Previous is Paper with a Line edge, Next is Paper on Raise.
	 */
	let { tone = 'strip', prevLabel = 'Previous', nextLabel = 'Next', onprev, onnext } = $props();

	const icon = $derived(tone === 'strip' ? 18 : 16);
</script>

<div class="rt-pager rt-pager--{tone}">
	<button
		type="button"
		class="rt-pager__btn rt-pager__btn--prev"
		aria-label={prevLabel}
		onclick={onprev}
	>
		<Icon name="chevron-left" size={icon} />
	</button>
	<button
		type="button"
		class="rt-pager__btn rt-pager__btn--next"
		aria-label={nextLabel}
		onclick={onnext}
	>
		<Icon name="chevron-right" size={icon} />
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
		width: 2.25rem;
		height: 2.25rem;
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
		inset: -0.25rem;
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
