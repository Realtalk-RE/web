<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import Button from '#lib/components/Button/Button.svelte';
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import MarketTile from '#lib/components/MarketTile/MarketTile.svelte';
	import TimelineEvent from '#lib/components/TimelineEvent/TimelineEvent.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { markets, marketFor, listProfiles } from '#lib/market/markets.js';
	import { money, growthLabel, figuresSource } from '#lib/market/figures.js';
	import { FILTERS, filterCounts, marketActivity, popularEvents, groupByDay } from '#lib/market/activity.js';
	import { inferHomeMarket } from '#lib/intent.js';

	const CATEGORY_FILTERS = FILTERS.filter((f) => f.id !== 'all');
	const DEFAULT_MARKET = markets[0];

	let profiles = $state({});
	let events = $state([]);
	let activityLoaded = $state(false);
	let homeCode = $state('');

	const market = $derived(
		marketFor(page.url.searchParams.get('market')) ?? marketFor(homeCode) ?? DEFAULT_MARKET
	);
	const popular = $derived(popularEvents(events));
	const counts = $derived(filterCounts(events));
	const source = $derived(figuresSource(Object.values(profiles)));

	const dayLabel = (event) =>
		groupByDay([event], market.timeZone)[0].label;

	function noteFor(code) {
		const profile = profiles[code];
		const parts = [
			typeof profile?.median_rent === 'number' && `${money(profile.median_rent)} rent`,
			typeof profile?.rent_growth_1y === 'number' && growthLabel(profile.rent_growth_1y)
		].filter(Boolean);
		return parts.join(' · ') || 'Rent trend and homes for sale';
	}

	$effect(() => {
		homeCode = inferHomeMarket()?.code ?? '';
		listProfiles().then((found) => (profiles = found));
	});

	$effect(() => {
		const code = market.code;
		events = [];
		activityLoaded = false;
		marketActivity(market).then((found) => {
			if (code !== market.code) return;
			events = found;
			activityLoaded = true;
		});
	});

	function chooseMarket(code) {
		goto(`/markets?market=${code}`, { replaceState: true, keepFocus: true, noScroll: true });
	}
</script>

<svelte:head><title>Discover markets · RealTalk</title></svelte:head>

<main class="discover">
	<header class="discover__intro">
		<h1 class="discover__display">Discover Markets</h1>
		<p class="discover__lede">
			Explore what’s happening in the five markets we cover: new homes for sale, price cuts and
			deal polls, or browse by category.
		</p>
	</header>

	<section class="discover__section" aria-label="Popular in {market.name}">
		<div class="discover__head">
			<div>
				<h2 class="discover__title">Popular in</h2>
				<div class="discover__switch">
					{#each markets as m (m.code)}
						<Button
							variant={m.code === market.code ? 'secondary' : 'outline'}
							size="small"
							onclick={() => chooseMarket(m.code)}>{m.name}</Button
						>
					{/each}
				</div>
			</div>
			<Button variant="tertiary" size="small" href="/markets/{market.code}">View all</Button>
		</div>

		{#if !activityLoaded}
			<Skeleton kind="block" height="10rem" label="Loading {market.name} activity" />
		{:else if !popular.length}
			<p class="discover__meta">No activity in {market.place} right now.</p>
		{:else}
			<div class="discover__popular">
				{#each popular as event (event.id)}
					<TimelineEvent
						variant="row"
						time="{dayLabel(event)} · {event.time}"
						title={event.title}
						place={event.place}
						image={event.image}
						imageAlt={event.imageAlt}
						href={event.href || undefined}
					/>
				{/each}
			</div>
		{/if}
	</section>

	<section class="discover__section" aria-label="Browse by category">
		<h2 class="discover__title">Browse by Category</h2>
		<div class="discover__grid">
			{#each CATEGORY_FILTERS as f (f.id)}
				<CategoryTile
					icon={f.icon}
					label={f.label}
					count="{activityLoaded ? counts[f.id] : '…'} in {market.code}"
					href="/markets/{market.code}?show={f.id}"
				/>
			{/each}
		</div>
	</section>

	<section class="discover__section" aria-label="Browse by market">
		<h2 class="discover__title">Browse by Market</h2>
		<div class="discover__markets">
			{#each markets as m (m.code)}
				<MarketTile
					href="/markets/{m.code}"
					name={m.name}
					note={noteFor(m.code)}
					cover={m.cover}
					icon={m.icon}
				/>
			{/each}
		</div>
		{#if source.sources.length}
			<p class="discover__meta">
				Source ·
				{#each source.sources as s, i (s.name)}
					{#if i > 0}{', '}{/if}{#if s.href}<a href={s.href} target="_blank" rel="noopener">{s.name}</a>{:else}{s.name}{/if}
				{/each}
				{#if source.asOf}· {source.asOf}{/if}
			</p>
		{/if}
	</section>
</main>

<style>
	.discover {
		display: flex;
		flex-direction: column;
		gap: 3rem;
		box-sizing: border-box;
		max-width: 64rem;
		margin: 0 auto;
		padding: 3rem 1.25rem 5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.discover__display {
		margin: 0 0 0.75rem;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.discover__lede {
		margin: 0;
		max-width: 40rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.discover__section {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.discover__head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}
	.discover__title {
		margin: 0 0 0.5rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.discover__switch {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.discover__popular {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem 2rem;
	}
	.discover__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 15rem), 1fr));
		gap: 0.75rem;
	}
	.discover__markets {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 12rem), 1fr));
		gap: 0.75rem;
	}
	.discover__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.discover__meta a {
		color: var(--rt-blue-text);
	}
	@media (max-width: 40rem) {
		.discover__popular {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
