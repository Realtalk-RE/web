<script>
	import { onMount } from 'svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { cities } from '#lib/components/Tag/cities.js';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { getMarketTrend, getPlaceTrend } from './data.js';
	import { allMarkets, markets } from './markets.js';
	import { MIN_QUERY_CHARS, findMarket } from './findMarket.js';
	import { cityFromLocation, guessCity } from './visitorCity.js';
	import {
		loadWatchlist,
		suggestMarket,
		unwatchMarket,
		watchMarket,
		watchedMarkets
	} from './watchlist.svelte.js';

	const DEFAULT_CODE = 'PHX';
	const SEARCH_DELAY_MS = 250;
	const TRENDED = new Set(markets.map((m) => m.code));

	let query = $state('');
	let picked = $state('');
	let guess = $state(null);
	let locating = $state(false);
	let unlocated = $state(false);
	let ready = $state(false);
	let trend = $state(null);
	let trendLoading = $state(true);

	const typedMarket = $derived(findMarket(query));
	const code = $derived(typedMarket?.code ?? (picked || guess?.market.code || DEFAULT_CODE));
	const market = $derived(allMarkets.find((m) => m.code === code));
	const noMatch = $derived(query.trim().length >= MIN_QUERY_CHARS && !typedMarket);
	const tagged = $derived.by(() => {
		const watched = watchedMarkets();
		return watched.includes(market) ? watched : [market, ...watched];
	});
	const chips = $derived(tagged.map((m) => ({ id: m.code, label: m.name, landmark: m.landmark })));
	const guessed = $derived(guess?.market.code === code ? guess.from : '');
	const canLocate = $derived(ready && !['saved', 'location'].includes(guess?.from));

	const loadTrend = (m) => (TRENDED.has(m.code) ? getMarketTrend(m.code) : getPlaceTrend(m.place));

	onMount(async () => {
		loadWatchlist();
		guess = await guessCity();
		if (guess) suggestMarket(guess.market.code);
		ready = true;
	});

	$effect(() => {
		const wanted = market;
		if (!ready || !wanted) return;
		trendLoading = true;
		const timer = setTimeout(
			() =>
				loadTrend(wanted).then((t) => {
					if (wanted !== market) return;
					trend = t;
					trendLoading = false;
				}),
			query.trim() ? SEARCH_DELAY_MS : 0
		);
		return () => clearTimeout(timer);
	});

	function pickChip(id) {
		query = '';
		picked = id;
	}

	function keepTyped() {
		if (!typedMarket) return;
		watchMarket(typedMarket.code);
		pickChip(typedMarket.code);
	}

	function submitCity(event) {
		event.preventDefault();
		keepTyped();
	}

	function leaveCity(event) {
		if (!event.currentTarget.contains(event.relatedTarget)) keepTyped();
	}

	async function useMyLocation() {
		locating = true;
		unlocated = false;
		try {
			guess = { market: await cityFromLocation(), from: 'location' };
			watchMarket(guess.market.code);
			query = '';
			picked = '';
		} catch {
			unlocated = true;
		} finally {
			locating = false;
		}
	}
</script>

<section class="city-rent" aria-label="Rent in your city">
	<SectionHead
		title="Rent in your city"
		level={2}
		size="title"
		href="/markets/{code}"
		linkLabel="Open market"
	/>
	<div class="city-rent__pick">
		<form onsubmit={submitCity} onfocusout={leaveCity}>
			<Input
				kind="search"
				label="Your city"
				placeholder="Type a city, like Austin"
				bind:value={query}
				error={noMatch ? 'We don’t cover that city yet. Pick one from the list.' : ''}
			/>
		</form>
		<TopicRail
			variant="chips"
			topics={chips}
			active={code}
			onchange={pickChip}
			onremove={unwatchMarket}
			label="Markets you watch"
		/>
	</div>
	{#if canLocate || guessed === 'location'}
		<div class="city-rent__near">
			<p class="city-rent__note" aria-live="polite">
				{#if unlocated}
					We couldn’t find your location. Type your city instead.
				{:else if guessed === 'location'}
					{market.name} is the closest city to you.
				{:else if guessed === 'address'}
					{market.name} looks closest to you. This product includes GeoLite data created by MaxMind, available
					from
					<a href="https://www.maxmind.com" target="_blank" rel="noopener">maxmind.com</a>.
				{:else if guessed === 'area'}
					{market.name} is our best guess for your area.
				{:else}
					See rent where you are.
				{/if}
			</p>
			{#if canLocate}
				<Button variant="tint" size="small" disabled={locating} onclick={useMyLocation}>
					{locating ? 'Finding you…' : 'Use my location'}
				</Button>
			{/if}
		</div>
	{/if}
	{#if trendLoading}
		<Skeleton
			kind="block"
			height="var(--city-rent-height)"
			label="Loading rent in {market?.name ?? 'your city'}"
		/>
	{:else if trend}
		<TrendChart
			size="large"
			title={`${market?.name ?? code} rent`}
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
			tone={cities[code]?.ink}
		/>
	{:else}
		<NewsPlaceholder label="No rent chart yet" note="Try another city." />
	{/if}
</section>

<style>
	.city-rent {
		--city-rent-height: 20.125rem;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.city-rent__pick {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-4);
	}
	.city-rent__near {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2) var(--rt-space-3);
	}
	.city-rent__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.city-rent__note a {
		color: inherit;
	}
	.city-rent {
		container-type: inline-size;
	}
	@media (min-width: 768px) {
		.city-rent {
			--city-rent-height: 30.125rem;
		}
	}
	@container (min-width: 40rem) {
		.city-rent__pick {
			grid-template-columns: minmax(0, 22rem) minmax(0, 1fr);
			align-items: center;
		}
	}
</style>
