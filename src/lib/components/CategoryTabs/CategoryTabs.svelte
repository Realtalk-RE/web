<script module>
	import all from './icons/all.svg';
	import singleFamily from './icons/single-family.svg';
	import multifamily from './icons/multifamily.svg';
	import shortTerm from './icons/short-term.svg';
	import fixers from './icons/fixers.svg';
	import land from './icons/land.svg';

	/** The forum categories from canvas artboard 02, with their illustrated icons. */
	export const forumCategories = [
		{ id: 'all', label: 'All', icon: all },
		{ id: 'single-family', label: 'Single-family', icon: singleFamily },
		{ id: 'multifamily', label: 'Multifamily', icon: multifamily },
		{ id: 'short-term', label: 'Short-term', icon: shortTerm },
		{ id: 'fixers', label: 'Fixers', icon: fixers },
		{ id: 'land', label: 'Land', icon: land }
	];
</script>

<script>
	/**
	 * RealTalk CategoryTabs — canvas artboard 02 "Forum categories". An illustrated icon over
	 * a meta label; the current one is Ink, 600 and underlined in Ink, the rest Ink 2 with the
	 * icon at 72%. Illustrated icons are for categories only (shape rule).
	 * size 'compact' (the feed, artboard 06): 32px icons, 32px apart, centered.
	 * size 'grid' (the forum column, N5): 32px icons, each centered in an equal column, 16px
	 * above and 24px in from the sides, with a Line under the row.
	 * size 'bar' (the forum page, over the feed): like a social feed's tab bar — equal cells
	 * across the column, each a 28px icon over its label; the whole cell tints on hover, and
	 * the current one is Ink 600 with a 4px rounded Ink bar the width of its label on the
	 * row's Line.
	 * size 'strip' (a FeedColumn head, several feeds side by side): the bar, scaled down so six
	 * forums fit a narrow column — 24px icons over meta labels, 8px in from each side. It
	 * scrolls sideways (no scrollbar) when the column is narrower still.
	 */
	let {
		categories = forumCategories,
		active = 'all',
		onchange,
		label = 'Categories',
		size = 'default' // 'default' | 'compact' | 'grid' | 'bar' | 'strip'
	} = $props();
</script>

<nav
	class="rt-category-tabs rt-category-tabs--{size}"
	aria-label={label}
	style:--rt-category-count={categories.length}
>
	{#each categories as category (category.id)}
		<a
			href="#{category.id}"
			class="rt-category-tabs__tab"
			aria-current={category.id === active ? 'page' : undefined}
			onclick={(event) => {
				if (!onchange) return;
				event.preventDefault();
				onchange(category.id);
			}}
		>
			<img src={category.icon} alt="" width="40" height="40" />
			<span class="rt-category-tabs__label">{category.label}</span>
		</a>
	{/each}
</nav>

<style>
	.rt-category-tabs {
		display: flex;
		gap: 2.5rem;
		border-bottom: 1px solid var(--rt-line);
		overflow-x: auto;
		scrollbar-width: none;
	}

	.rt-category-tabs__tab {
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0 0.75rem;
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		font-weight: 400;
		text-decoration: none;
	}

	.rt-category-tabs__tab img {
		width: 2.5rem;
		height: 2.5rem;
		opacity: 0.72;
	}

	.rt-category-tabs--compact {
		justify-content: center;
		gap: 2rem;
		border-bottom: 0;
	}
	.rt-category-tabs--compact .rt-category-tabs__tab {
		gap: 0.375rem;
	}
	.rt-category-tabs--compact .rt-category-tabs__tab img {
		width: 2rem;
		height: 2rem;
	}

	.rt-category-tabs--grid {
		display: grid;
		grid-template-columns: repeat(var(--rt-category-count), minmax(0, 1fr));
		gap: 0;
		padding: 1rem 1.5rem 0;
	}
	.rt-category-tabs--grid .rt-category-tabs__tab {
		justify-self: center;
		gap: 0.375rem;
	}
	.rt-category-tabs--grid .rt-category-tabs__tab img {
		width: 2rem;
		height: 2rem;
	}

	.rt-category-tabs--bar,
	.rt-category-tabs--strip {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(max-content, 1fr);
		gap: 0;
	}
	.rt-category-tabs--bar .rt-category-tabs__tab,
	.rt-category-tabs--strip .rt-category-tabs__tab {
		justify-content: flex-end;
		gap: 0.375rem;
		padding: 0.625rem 1rem 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-weight: 500;
		transition: background-color 0.2s ease;
	}
	@media (hover: hover) {
		.rt-category-tabs--bar .rt-category-tabs__tab:hover,
		.rt-category-tabs--strip .rt-category-tabs__tab:hover {
			background: color-mix(in srgb, var(--rt-ink) 6%, transparent);
		}
	}
	.rt-category-tabs--bar .rt-category-tabs__tab img,
	.rt-category-tabs--strip .rt-category-tabs__tab img {
		width: 1.75rem;
		height: 1.75rem;
	}
	.rt-category-tabs--bar .rt-category-tabs__label,
	.rt-category-tabs--strip .rt-category-tabs__label {
		position: relative;
		padding-bottom: 0.75rem;
	}
	.rt-category-tabs--strip .rt-category-tabs__tab {
		gap: 0.25rem;
		padding: 0.5rem 0.5rem 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.rt-category-tabs--strip .rt-category-tabs__tab img {
		width: 1.5rem;
		height: 1.5rem;
	}
	.rt-category-tabs--strip .rt-category-tabs__label {
		padding-bottom: 0.625rem;
	}

	/* The current tab's bar sits on the Line, the width of the label. */
	.rt-category-tabs--bar .rt-category-tabs__tab[aria-current='page'],
	.rt-category-tabs--strip .rt-category-tabs__tab[aria-current='page'] {
		box-shadow: none;
	}
	.rt-category-tabs--bar
		.rt-category-tabs__tab[aria-current='page']
		.rt-category-tabs__label::after,
	.rt-category-tabs--strip
		.rt-category-tabs__tab[aria-current='page']
		.rt-category-tabs__label::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
	}

	.rt-category-tabs__tab[aria-current='page'] {
		color: var(--rt-ink);
		font-weight: 600;
		box-shadow: inset 0 -2px 0 var(--rt-ink);
	}

	.rt-category-tabs__tab[aria-current='page'] img {
		opacity: 1;
	}

	.rt-category-tabs__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	/* Full-bleed cells: the ring goes inside so the row's edge doesn't clip it. */
	.rt-category-tabs--bar .rt-category-tabs__tab:focus-visible,
	.rt-category-tabs--strip .rt-category-tabs__tab:focus-visible {
		outline-offset: -2px;
	}
</style>
