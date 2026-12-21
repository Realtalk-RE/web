<script>
	import { onMount } from 'svelte';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { altFor, countView, fetchHouseAd } from '#lib/ads/house.js';

	const SEEN_SHARE = 0.5;
	const SEEN_MS = 1000;

	let { placement } = $props();

	let ad = $state(null);
	let loaded = $state(false);

	onMount(async () => {
		ad = await fetchHouseAd(placement).catch(() => null);
		loaded = true;
	});

	function countWhenSeen(node) {
		let timer;
		const observer = new IntersectionObserver(
			(entries) => {
				clearTimeout(timer);
				if (entries.at(-1).intersectionRatio < SEEN_SHARE) return;
				timer = setTimeout(() => {
					if (document.visibilityState !== 'visible') return;
					countView(ad, placement);
					observer.disconnect();
				}, SEEN_MS);
			},
			{ threshold: SEEN_SHARE }
		);
		observer.observe(node);
		return () => {
			clearTimeout(timer);
			observer.disconnect();
		};
	}

	const open = () => window.open(ad.click_path, '_blank', 'noopener,noreferrer');
</script>

{#if !loaded}
	<SkeletonGroup label="Loading ad"><AdCard loading pictured /></SkeletonGroup>
{:else if ad}
	<aside aria-label="Ad from {ad.sponsor}" {@attach countWhenSeen}>
		<AdCard
			image={ad.image}
			imageAlt={altFor(ad.image)}
			sponsor={ad.sponsor}
			title={ad.headline}
			body={ad.body}
			actionLabel={ad.cta}
			onaction={open}
		/>
	</aside>
{/if}
