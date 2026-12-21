<script>
	import { onMount } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import FunnelTabs from './FunnelTabs.svelte';
	import WatchRail from './WatchRail.svelte';
	import { loadWatchRail, watchRail } from './watchRail.svelte.js';

	let { active, rail = true, tools, children, ...sheet } = $props();

	onMount(loadWatchRail);
</script>

<PageSheet {...sheet} asideOpen={rail && watchRail.open}>
	{#snippet toolbar()}
		<div class="deals-sheet__toolbar">
			<FunnelTabs {active} />
			{#if tools}{@render tools()}{/if}
		</div>
	{/snippet}
	{#snippet aside()}
		{#if rail}<WatchRail />{/if}
	{/snippet}
	{@render children?.()}
</PageSheet>

<style>
	.deals-sheet__toolbar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
		width: 100%;
		padding-bottom: var(--rt-space-3);
	}
</style>
