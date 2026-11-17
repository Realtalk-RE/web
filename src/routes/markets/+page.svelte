<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import MarketMenu from '#lib/components/MarketMenu/MarketMenu.svelte';
	import { markets, listProfiles } from '#lib/market/markets.js';
	import { money, figuresSource } from '#lib/market/figures.js';

	let profiles = $state({});
	let loaded = $state(false);

	$effect(() => {
		listProfiles().then((found) => {
			profiles = found;
			loaded = true;
		});
	});

	function noteFor(code) {
		if (!loaded) return 'Loading prices and rents';
		const profile = profiles[code];
		const parts = [
			typeof profile?.median_rent === 'number' && `${money(profile.median_rent)} rent`,
			typeof profile?.median_price === 'number' && `${money(profile.median_price)} price`
		].filter(Boolean);
		return parts.join(' · ') || 'Prices and rents unavailable right now';
	}

	const rows = $derived(
		markets.map((m) => ({
			code: m.code,
			name: m.place,
			note: noteFor(m.code),
			href: `/markets/${m.code}`
		}))
	);
	const source = $derived(figuresSource(Object.values(profiles)));
</script>

<svelte:head><title>Markets · RealTalk</title></svelte:head>

<PageSheet
	title="Markets"
	intro="The five markets we cover. Open one for its rent trend, a plain-English read and homes for sale."
>
	<div class="markets__list">
		<MarketMenu title="Median rent and price" nearby={false} markets={rows} />
		{#if source.sources.length}
			<p class="markets__meta">
				Source ·
				{#each source.sources as s, i (s.name)}
					{#if i > 0}{', '}{/if}{#if s.href}<a href={s.href} target="_blank" rel="noopener">{s.name}</a>{:else}{s.name}{/if}
				{/each}
				{#if source.asOf}· {source.asOf}{/if}
			</p>
		{/if}
	</div>
</PageSheet>

<style>
	.markets__list {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
		max-width: 32rem;
	}
	.markets__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.markets__meta a {
		color: var(--rt-blue-text);
	}
</style>
