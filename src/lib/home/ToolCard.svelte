<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';

	let { card } = $props();
</script>

<aside class="tool-row" aria-label={card.title}>
	<ListRow title={card.title} sub={card.body} href={card.href} divider={false}>
		{#snippet leading()}
			<span class="tool-row__tile"><Icon name={card.icon} size={20} /></span>
		{/snippet}
		{#snippet trailing()}
			<span class="tool-row__go"><Icon name="arrow-right" size={16} /></span>
		{/snippet}
	</ListRow>
</aside>

<style>
	.tool-row__tile {
		display: grid;
		place-items: center;
		width: var(--rt-space-7);
		height: var(--rt-space-7);
		border-radius: var(--rt-radius-well);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-up);
	}
	.tool-row__go {
		display: inline-flex;
		color: var(--rt-ink-2);
	}
	.tool-row {
		position: relative;
		isolation: isolate;
	}
	.tool-row::before {
		content: '';
		position: absolute;
		inset: 0 calc(var(--rt-space-3) * -1);
		z-index: -1;
		border-radius: var(--rt-radius-well);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		opacity: 0;
	}
	.tool-row::before,
	.tool-row__tile,
	.tool-row__go {
		transition:
			opacity var(--rt-motion) var(--rt-motion-ease-out),
			background-color var(--rt-motion) var(--rt-motion-ease-out),
			color var(--rt-motion) var(--rt-motion-ease-out),
			translate var(--rt-motion) var(--rt-motion-ease-out);
	}
	.tool-row:has(:global(a:focus-visible))::before {
		opacity: 1;
	}
	@media (hover: hover) {
		.tool-row:hover::before {
			opacity: 1;
		}
		.tool-row:hover .tool-row__tile {
			background: var(--rt-paper);
		}
		.tool-row:hover .tool-row__go {
			color: var(--rt-ink);
			translate: var(--rt-space-1) 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.tool-row::before,
		.tool-row__tile,
		.tool-row__go {
			transition: none;
		}
		.tool-row:hover .tool-row__go {
			translate: none;
		}
	}
</style>
