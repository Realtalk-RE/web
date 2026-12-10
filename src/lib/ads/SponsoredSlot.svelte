<script>
	import { onMount } from 'svelte';
	import SponsoredCard from '#lib/components/SponsoredCard/SponsoredCard.svelte';
	import { fetchSponsoredAd } from '#lib/ads/data.js';

	let { topic } = $props();

	let ad = $state(null);

	onMount(async () => {
		ad = await fetchSponsoredAd(topic).catch(() => null);
	});
</script>

<SponsoredCard {ad} onaction={() => window.open(ad.click_path, '_blank', 'noopener,noreferrer')} />
