<script>
	import AdCard from '#lib/components/AdCard/AdCard.svelte';
	import { betterGuests } from '#lib/calculators/helpLinks.js';

	const TILES = [{ icon: betterGuests.icon, tone: 'up' }];

	function open() {
		window.open(betterGuests.href, '_blank', 'noopener,noreferrer');
	}
</script>

<aside aria-label="Ad from Better-Guests">
	<AdCard
		tiles={TILES}
		sponsor="Better-Guests"
		title="Stop gambling on guests"
		body="Every guest verified, every host vetted. Sign up for early access."
		actionLabel="Get early access"
		onaction={open}
	/>
</aside>
