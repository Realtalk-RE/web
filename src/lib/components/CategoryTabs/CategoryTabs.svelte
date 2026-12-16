<script module>
	import all from './icons/all.svg';
	import singleFamily from './icons/single-family.svg';
	import multifamily from './icons/multifamily.svg';
	import shortTerm from './icons/short-term.svg';
	import fixers from './icons/fixers.svg';
	import land from './icons/land.svg';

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
	let {
		categories = forumCategories,
		active = 'all',
		onchange,
		label = 'Categories',
		size = 'default'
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
		gap: var(--rt-space-7);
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
		gap: var(--rt-space-2);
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
		gap: var(--rt-space-2);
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
		gap: var(--rt-space-2);
		padding: var(--rt-space-3) 1rem 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		font-weight: 600;
		transition: background-color var(--rt-motion) ease;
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
	.rt-category-tabs--strip {
		grid-auto-columns: minmax(5rem, 1fr);
	}
	.rt-category-tabs--strip .rt-category-tabs__tab {
		gap: 0.25rem;
		min-width: 0;
		padding: 0.5rem 0 0;
		white-space: nowrap;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.rt-category-tabs--strip .rt-category-tabs__tab img {
		width: 1.5rem;
		height: 1.5rem;
	}
	.rt-category-tabs--strip .rt-category-tabs__label {
		padding-bottom: var(--rt-space-3);
	}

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
	.rt-category-tabs--bar .rt-category-tabs__tab:focus-visible,
	.rt-category-tabs--strip .rt-category-tabs__tab:focus-visible {
		outline-offset: -2px;
	}
</style>
