<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import DealBoard from '#lib/vault/DealBoard.svelte';
	import FunnelTabs from '#lib/vault/FunnelTabs.svelte';
	import RelatedLinks from '#lib/components/RelatedLinks/RelatedLinks.svelte';
	import { relatedLinks } from '#lib/related.js';
	import { DEAL_STAGES } from '#lib/nav.js';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	function followHash() {
		const stage = decodeURIComponent(location.hash.slice(1));
		if (DEAL_STAGES.some((s) => s.id === stage))
			goto(`/deals/stage/${stage}`, { replaceState: true });
	}

	onMount(followHash);
</script>

<svelte:window onhashchange={followHash} />

<svelte:head><title>Deal pipeline · RealTalk</title></svelte:head>

<PageSheet
	title="Deal funnel"
	intro="Move each deal from Watchlist through Post closing. When it’s rented, add it to your vault in My doors."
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
