<script>
	import Icon from '../Icon/Icon.svelte';

	let { icon = 'tag', label = '', count = '', href, mark, tone = 'blue', flat = false } = $props();
</script>

<svelte:element this={href ? 'a' : 'div'} {href} class="rt-category-tile rt-category-tile--tone-{tone}"
	class:rt-category-tile--flat={flat}>
	<span class="rt-category-tile__icon">
		{#if mark}{@render mark()}{:else}<Icon name={icon} size={28} />{/if}
	</span>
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
		flex: none;
		color: var(--tile-tone);
	}
	.rt-category-tile--tone-blue {
		--tile-tone: var(--rt-blue-text);
	}
	.rt-category-tile--tone-green {
		--tile-tone: var(--rt-up);
	}
	.rt-category-tile--tone-gold {
		--tile-tone: var(--rt-gold-3);
	}
	.rt-category-tile--tone-red {
		--tile-tone: var(--rt-error);
	}
	.rt-category-tile--tone-ink {
		--tile-tone: var(--rt-ink);
	}
	.rt-category-tile__text {
		display: flex;
		flex-direction: column;
		min-width: 0;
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
	.rt-category-tile--flat {
		box-shadow: none;
	}
	@media (hover: hover) {
		a.rt-category-tile:hover {
			background: var(--rt-motion-tint);
		}
	}
	@media (hover: hover) {
		a.rt-category-tile--flat:hover {
			background: var(--rt-paper);
			box-shadow: inset 0 0 0 1px var(--rt-line);
		}
	}
	a.rt-category-tile:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	@media (max-width: 767px) {
		.rt-category-tile {
			border-radius: calc(var(--rt-radius-squircle-24) - 1rem);
			padding: var(--rt-space-5);
		}
	}
</style>
