<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import { markets, listProfiles } from '#lib/market/markets.js';

	let profiles = $state({});

	$effect(() => {
		listProfiles().then((loaded) => (profiles = loaded));
	});

	const money = (n) => (typeof n === 'number' ? `$${n.toLocaleString('en-US')}` : '—');

	function statsFor(code) {
		const p = profiles[code];
		return [
			{ label: 'Median price', value: money(p?.median_price) },
			{ label: 'Median rent', value: money(p?.median_rent) }
		];
	}
</script>

<svelte:head><title>Markets · RealTalk</title></svelte:head>

<PageSheet title="Markets" intro="The five markets we cover, with prices and rents from Zillow.">
	<div class="markets__grid">
		{#each markets as m (m.code)}
			<RailCard title={m.name} href="/markets/{m.code}" linkLabel="Open" padded>
				<StatStrip size="body" stats={statsFor(m.code)} />
				{#if profiles[m.code]?.plain}<p class="markets__plain">{profiles[m.code].plain}</p>{/if}
			</RailCard>
		{/each}
	</div>
</PageSheet>

<style>
	.markets__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(20rem, 1fr));
		gap: 1.25rem;
	}
	.markets__plain {
		margin: 0;
		color: var(--rt-ink-2);
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		overflow: hidden;
	}
</style>
