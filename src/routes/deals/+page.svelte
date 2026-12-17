<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import FunnelTabs from '#lib/vault/FunnelTabs.svelte';
	import RelatedLinks from '#lib/components/RelatedLinks/RelatedLinks.svelte';
	import { relatedLinks } from '#lib/related.js';
	import { afterNavigate } from '$app/navigation';

	function showStage(tries = 20) {
		const stage = decodeURIComponent(location.hash.slice(1));
		if (!stage) return;
		const column = document.querySelector(`[data-stage="${CSS.escape(stage)}"]`);
		if (column) {
			column.scrollIntoView({ block: 'nearest', inline: 'start', behavior: 'instant' });
			window.scrollTo({ top: 0, behavior: 'instant' });
		} else if (tries) requestAnimationFrame(() => showStage(tries - 1));
	}

	afterNavigate(() => showStage());
</script>

<svelte:window onhashchange={() => showStage()} />

<svelte:head><title>Deal pipeline · RealTalk</title></svelte:head>

<PageSheet
	title="Deal funnel"
	intro="Move each deal from Watchlist to Escrow. When it closes, it moves to My doors."
	ruled={false}
>
	{#snippet toolbar()}<FunnelTabs active="pipeline" />{/snippet}
	<div class="deals">
		<DealBoard />
		<RelatedLinks links={relatedLinks({ kind: 'deals' })} />
	</div>
</PageSheet>

<style>
	.deals {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-6);
	}
</style>
