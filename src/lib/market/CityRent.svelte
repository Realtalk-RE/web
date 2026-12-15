<script>
	import { onMount } from 'svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { cities } from '#lib/components/Tag/cities.js';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { readMemberCities } from '#lib/member.js';
	import { userPlace } from '#lib/place.svelte.js';
	import { getMarketTrend, getPlaceTrend } from './data.js';
	import { allMarkets, markets } from './markets.js';
	import { MIN_QUERY_CHARS, findMarket, marketForCityId } from './findMarket.js';

	const DEFAULT_CODE = 'PHX';
	const SEARCH_DELAY_MS = 250;
	const TRENDED = new Set(markets.map((m) => m.code));

	let query = $state('');
	let picked = $state('');
	let savedCode = $state('');
	let ready = $state(false);
	let trend = $state(null);
	let trendLoading = $state(true);

	const placeMarket = $derived(userPlace.place ? findMarket(userPlace.place.city) : null);
	const typedMarket = $derived(findMarket(query));
	const code = $derived(
		typedMarket?.code ?? (picked || savedCode || placeMarket?.code || DEFAULT_CODE)
	);
	const market = $derived(allMarkets.find((m) => m.code === code));
	const noMatch = $derived(query.trim().length >= MIN_QUERY_CHARS && !typedMarket);
	const chips = markets.map((m) => ({ id: m.code, label: m.name }));

	const loadTrend = (m) => (TRENDED.has(m.code) ? getMarketTrend(m.code) : getPlaceTrend(m.place));

	onMount(() => {
		savedCode = readMemberCities().map(marketForCityId).find(Boolean)?.code ?? '';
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
		<Input
			kind="search"
			label="Your city"
			placeholder="Type a city, like Austin"
			bind:value={query}
			error={noMatch ? 'We don’t cover that city yet. Pick one from the list.' : ''}
		/>
		<TopicRail variant="chips" topics={chips} active={code} onchange={pickChip} label="Markets" />
	</div>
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
	@media (min-width: 768px) {
		.city-rent {
			--city-rent-height: 30.125rem;
		}
		.city-rent__pick {
			grid-template-columns: minmax(0, 22rem) minmax(0, 1fr);
			align-items: center;
		}
	}
</style>
