<script>
	import { onMount } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import FunnelTabs from './FunnelTabs.svelte';
	import WatchRail from './WatchRail.svelte';
	import { loadWatchRail, watchRail } from './watchRail.svelte.js';

	let { active, rail = true, children, ...sheet } = $props();

	onMount(loadWatchRail);
</script>

<PageSheet {...sheet} asideOpen={rail && watchRail.open}>
	{#snippet side()}<FunnelTabs {active} {rail} />{/snippet}
	{#snippet aside()}
		{#if rail}<WatchRail />{/if}
	{/snippet}
	{@render children?.()}
</PageSheet>
