<script>
	import Icon from '../Icon/Icon.svelte';

	let { icon = 'tag', label = '', count = '', href } = $props();
</script>

<svelte:element this={href ? 'a' : 'div'} {href} class="rt-category-tile">
	<span class="rt-category-tile__icon"><Icon name={icon} size={28} /></span>
	<span class="rt-category-tile__text">
		<span class="rt-category-tile__label">{label}</span>
		<span class="rt-category-tile__count">{count}</span>
	</span>
</svelte:element>

<style>
	.rt-category-tile {
		display: flex;
		gap: 1rem;
		align-items: center;
		box-sizing: border-box;
		padding: 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.rt-category-tile__icon {
		display: inline-flex;
		color: var(--rt-blue-text);
	}
	.rt-category-tile__text {
		display: flex;
		flex-direction: column;
	}
	.rt-category-tile__label {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
	}
	.rt-category-tile__count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	a.rt-category-tile:hover {
		background: var(--rt-motion-tint);
	}
	a.rt-category-tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	@media (max-width: 767px) {
		.rt-category-tile {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
			padding: 1.25rem;
		}
	}
</style>
