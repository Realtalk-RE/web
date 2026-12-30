<script>
	import Icon from '../Icon/Icon.svelte';

	let { items = [], active = '', label = 'Sections' } = $props();
	let nav = $state(null);

	$effect(() => {
		const current = active && nav?.querySelector('[aria-current="page"]');
		if (!current) return;
		const centered = current.offsetLeft - nav.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
		nav.scrollTo({ left: centered });
	});
</script>

<nav class="rt-section-nav" aria-label={label} bind:this={nav}>
	{#each items as item (item.id)}
		<a
			class="rt-section-nav__item"
			href={item.href}
			aria-current={item.id === active ? 'page' : undefined}
		>
			<Icon name={item.icon} size={20} />
			{item.label}
		</a>
	{/each}
</nav>

<style>
	.rt-section-nav {
		display: flex;
		gap: var(--rt-space-1);
		overflow-x: auto;
		padding-inline: var(--rt-bleed, 0rem);
		scrollbar-width: none;
		font-family: var(--rt-font-family);
	}

	.rt-section-nav__item {
		flex: none;
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		box-sizing: border-box;
		min-height: 2.5rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		font-weight: var(--rt-weight-semibold);
		white-space: nowrap;
		text-decoration: none;
		transition: background-color var(--rt-motion-press) ease-out;
	}

	.rt-section-nav__item:hover,
	.rt-section-nav__item[aria-current='page'] {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}

	.rt-section-nav__item:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: -2px;
	}

	@media (min-width: 1024px) {
		.rt-section-nav {
			flex-direction: column;
			overflow: visible;
		}
		.rt-section-nav__item {
			gap: var(--rt-space-3);
		}
	}
</style>
