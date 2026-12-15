<script>
	import Surface from '../Surface/Surface.svelte';
	import ListRow from '../ListRow/ListRow.svelte';

	let { rows = [] } = $props();
</script>

<Surface tone="well">
	{#each rows as row (row.name)}
		<ListRow title={row.name} amount={row.amount} divider={false} compact />
	{/each}
</Surface>
