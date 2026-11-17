<script>
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import { page } from '$app/state';
	import { readIntent } from '#lib/intent.js';
	import { keyFigures, figuresSource } from '#lib/market/figures.js';
	import PageSheet from '#lib/PageSheet.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import PropertyCard from '#lib/components/PropertyCard/PropertyCard.svelte';
	import ListingVote from '#lib/listings/ListingVote.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { goto } from '$app/navigation';
	import { getMarketTrend } from '#lib/market/data.js';
	import { markets, homesIn, getProfile } from '#lib/market/markets.js';

	let { data } = $props();
	const market = $derived(data.market);

	let trend = $state(null);
	let loaded = $state(false);
	let profile = $state(null);
	let homes = $state([]);
	let goal = $state('');

	const nextSteps = {
		cashflow: { href: '/analyze/cash-flow', label: 'Check a home’s cash flow' },
		appreciation: { href: '/analyze/cash-flow', label: 'See what a home costs to hold' },
		fixrefi: { href: '/analyze/brrrr', label: 'Run a fixer’s numbers' }
	};
	const nextStep = $derived(nextSteps[goal]);
	const figures = $derived(keyFigures(profile));
	const source = $derived(figuresSource([profile]));

	$effect(() => {
		goal = page.url.searchParams.get('goal') || readIntent()?.goal || '';
	});

	$effect(() => {
		const code = market.code;
		trend = null;
		loaded = false;
		profile = null;
		homes = [];
		getMarketTrend(code).then((t) => {
			if (code !== market.code) return;
			trend = t;
			loaded = true;
		});
		getProfile(code).then((p) => code === market.code && (profile = p));
		homesIn(code).then((h) => code === market.code && (homes = h));
	});
</script>

<svelte:head><title>{market.name} · Markets · RealTalk</title></svelte:head>

<PageSheet title={market.name} intro="What renting out a home here looks like right now.">
	<nav class="market__switch" aria-label="Markets">
		{#each markets as m (m.code)}
			<Tag
				kind="city"
				size={m.code === market.code ? undefined : 'plain'}
				label={m.code}
				href="/markets/{m.code}"
			/>
		{/each}
	</nav>

	{#if figures.length}
		<section class="market__figures" aria-label="Key figures">
			<StatStrip size="body" stats={figures} />
			{#if source.sources.length}
				<p class="market__meta">
					Source ·
					{#each source.sources as s, i (s.name)}
						{#if i > 0}{', '}{/if}{#if s.href}<a href={s.href} target="_blank" rel="noopener">{s.name}</a>{:else}{s.name}{/if}
					{/each}
					{#if source.asOf}· {source.asOf}{/if}
				</p>
			{/if}
		</section>
	{/if}

	<div class="market__top">
		<section class="market__trend" aria-label="Rent trend">
			{#if trend}
				<TrendChart
					title={trend.title}
					value={trend.value}
					change={trend.change}
					up={trend.up}
					points={trend.points}
					min={trend.min}
					max={trend.max}
					yTicks={trend.yTicks}
					xTicks={trend.xTicks}
					label={trend.label}
					tips={trend.tips}
				/>
				<p class="market__meta">
					Source · <a href={trend.sourceHref} target="_blank" rel="noopener">{trend.source}</a>
				</p>
			{:else if loaded}
				<p class="market__meta">Rent data for {market.name} isn’t available right now.</p>
			{:else}
				<Skeleton kind="block" height="12rem" label="Loading rent data" />
			{/if}
		</section>

		<section class="market__plain">
			{#if profile?.plain}
				<h2 class="market__head">In plain English</h2>
				<p class="market__body">{profile.plain}</p>
			{/if}
			<div class="market__actions">
				<Button variant="primary" onclick={() => goto(`/map?market=${market.code}`)}>
					See homes on the map
				</Button>
				{#if nextStep}
					<Button variant="secondary" href={nextStep.href}>{nextStep.label}</Button>
				{/if}
				<Button variant="link" href="/managers">Manager reviews</Button>
				<Button variant="link" href="/prices">What landlords pay</Button>
			</div>
		</section>
	</div>

	{#if homes.length}
		<h2 class="market__head">Homes for sale here</h2>
		<div class="market__homes">
			{#each homes as home (home.id)}
				<PropertyCard {...home} cityLabel={market.code} cityHref="/markets/{market.code}">
					{#snippet vote()}<ListingVote market={market.code} listing={home} />{/snippet}
				</PropertyCard>
			{/each}
		</div>
	{/if}
</PageSheet>

<style>
	.market__switch {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.market__top {
		display: grid;
		grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
		gap: 2rem;
		align-items: start;
	}
	@media (max-width: 60rem) {
		.market__top {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.market__figures,
	.market__trend,
	.market__plain {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.market__head {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.market__body {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.market__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.market__meta a {
		color: var(--rt-blue-text);
	}
	.market__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.market__homes {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 20rem), 1fr));
		gap: 2rem;
		align-items: start;
	}
</style>
