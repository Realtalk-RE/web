<script>
	import { onMount } from 'svelte';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';
	import { fetchSponsoredAd } from '#lib/ads/data.js';

	let { topic } = $props();

	let ad = $state(null);

	onMount(async () => {
		ad = await fetchSponsoredAd(topic).catch(() => null);
	});
</script>

{#if ad}
	<aside aria-label="Sponsored">
		<AdCard
			sponsor={ad.host}
			title={ad.headline}
			body={ad.body}
			actionLabel={ad.cta}
			onaction={() => window.open(ad.click_path, '_blank', 'noopener,noreferrer')}
		/>
	</aside>
{/if}
