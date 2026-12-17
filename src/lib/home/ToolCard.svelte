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
</style>
