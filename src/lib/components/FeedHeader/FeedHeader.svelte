<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import SortMenu from '../SortMenu/SortMenu.svelte';

	let {
		kinds = [],
		kind = '',
		name = 'Feed',
		filters = [],
		filtered = [],
		locked = false,
		onkind,
		onfilter,
		onlock
	} = $props();

	const title = $derived(kinds.find((option) => option.id === kind)?.label ?? '');
</script>

<header class="rt-feed-header">
	<SortMenu outlined label={name} options={kinds} value={kind} onchange={onkind} />
	<div class="rt-feed-header__tools">
		{#if onlock}
			<Button
				variant={locked ? 'tertiary' : 'ghost'}
				size="compact"
				shape="circle"
				aria-label="Scroll {title} with other locked feeds"
				title={locked ? 'Unlock scrolling' : 'Lock scrolling'}
				aria-pressed={locked}
				onclick={onlock}
			>
				<Icon name={locked ? 'lock' : 'lock-open'} size={20} />
			</Button>
		{/if}
		{#if filters.length}
			<SortMenu
				icon="filter"
				label="Filter {title}"
				options={filters}
				selected={filtered}
				align="end"
				onchange={onfilter}
			/>
		{/if}
	</div>
</header>

<style>
	.rt-feed-header {
		position: sticky;
		top: var(--rt-feed-column-top, 0px);
		z-index: calc(var(--rt-z-raised) + 3);
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2);
		box-sizing: border-box;
		height: 3.25rem;
		padding-inline: var(--rt-space-2);
		border-bottom: 1px solid var(--rt-line);
		background: var(--rt-paper);
	}
	.rt-feed-header__tools {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
	}
</style>
