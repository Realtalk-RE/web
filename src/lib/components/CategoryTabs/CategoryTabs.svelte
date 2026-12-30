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

<nav class="rt-category-tabs rt-category-tabs--{size}" aria-label={label}>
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
			{#if category.icon && category.id === active}
				<img src={category.icon} alt="" width="18" height="18" />
			{/if}
			{category.label}
			{#if category.count}
				<span class="rt-category-tabs__badge">{category.count}</span>
			{:else if category.tag}
				<span class="rt-category-tabs__badge rt-category-tabs__badge--tag">{category.tag}</span>
			{/if}
		</a>
	{/each}
</nav>

<style>
	.rt-category-tabs {
		display: flex;
		border-bottom: 1px solid var(--rt-line);
		overflow-x: auto;
		scrollbar-width: none;
	}
	.rt-category-tabs--bar {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: minmax(max-content, 1fr);
	}

	.rt-category-tabs__tab {
		position: relative;
		display: flex;
		flex: none;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-2);
		height: 3rem;
		padding: 0 var(--rt-space-3);
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		font-weight: 600;
		text-decoration: none;
		white-space: nowrap;
	}
	.rt-category-tabs__tab[aria-current='page'] {
		color: var(--rt-ink);
	}
	.rt-category-tabs__tab[aria-current='page']::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		height: 2px;
		border-radius: var(--rt-radius-pill) var(--rt-radius-pill) 0 0;
		background: var(--rt-ink);
	}
	@media (hover: hover) {
		.rt-category-tabs__tab:hover {
			color: var(--rt-ink);
		}
	}
	.rt-category-tabs__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: -2px;
	}

	.rt-category-tabs__tab img {
		width: 1.125rem;
		height: 1.125rem;
	}

	.rt-category-tabs__badge {
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		min-width: 1.25rem;
		height: 1.25rem;
		padding: 0 var(--rt-space-1);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-error);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.rt-category-tabs__badge--tag {
		padding: 0 var(--rt-space-2);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
</style>
