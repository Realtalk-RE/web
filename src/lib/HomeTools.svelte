<script>
	import { goto } from '$app/navigation';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { cities } from '#lib/components/Tag/cities.js';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import NewsPlaceholder from '#lib/components/NewsPlaceholder/NewsPlaceholder.svelte';
	import { allMarkets, markets } from '#lib/market/markets.js';
	import { getMarketTrend, getPlaceTrend } from '#lib/market/data.js';
	import { parseDeal } from '#lib/components/Calculator/dealParse.js';
	import { userPlace } from '#lib/place.svelte.js';

	let { show = ['rent', 'numbers', 'portfolio'] } = $props();

	const DEFAULT_CODE = 'PHX';
	const CASH_FLOW_FIELDS = ['price', 'down', 'rate', 'rent', 'tax', 'ins'];
	const DEAL_EXAMPLE = '3 bed in Phoenix, asking 320k, 20% down at 6.5%, rents for 2,400';
	const MIN_QUERY_CHARS = 2;
	const SEARCH_DELAY_MS = 250;
	const TRENDED = new Set(markets.map((m) => m.code));

	const norm = (text) => text.trim().toLowerCase();
	const names = (market) => [market.name, ...(market.mentions ?? [])].map(norm);

	function findMarket(text) {
		const query = norm(text);
		if (query.length < MIN_QUERY_CHARS) return null;
		return (
			allMarkets.find((m) => m.code.toLowerCase() === query || names(m).includes(query)) ??
			allMarkets.find((m) => names(m).some((name) => name.startsWith(query))) ??
			null
		);
	}

	const placeMarket = $derived(userPlace.place ? findMarket(userPlace.place.city) : null);

	let query = $state('');
	let picked = $state('');
	let trend = $state(null);
	let trendLoading = $state(true);
	let deal = $state('');
	let dealError = $state('');

	const typedMarket = $derived(findMarket(query));
	const code = $derived(typedMarket?.code ?? (picked || placeMarket?.code || DEFAULT_CODE));
	const market = $derived(allMarkets.find((m) => m.code === code));
	const noMatch = $derived(query.trim().length >= MIN_QUERY_CHARS && !typedMarket);
	const chips = markets.map((m) => ({ id: m.code, label: m.name }));

	const loadTrend = (m) => (TRENDED.has(m.code) ? getMarketTrend(m.code) : getPlaceTrend(m.place));

	$effect(() => {
		const wanted = market;
		if (!wanted) return;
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

	function runDeal() {
		const { values } = parseDeal(deal);
		if (!Number(values.price)) {
			dealError = 'We need a price to start. Try “asking 320k”.';
			return;
		}
		const params = new URLSearchParams(
			CASH_FLOW_FIELDS.filter((key) => values[key]).map((key) => [key, values[key]])
		);
		goto(`/analyze/cash-flow?${params}`);
	}
</script>

<div class="tools">
	{#if show.includes('rent')}
		<section class="tools__block" aria-label="Rent in your city">
			<SectionHead
				title="Rent in your city"
				level={3}
				href="/markets/{code}"
				linkLabel="Open market"
			/>
			<Input
				kind="search"
				label="Your city"
				placeholder="Type a city, like Austin"
				bind:value={query}
				error={noMatch ? 'We don’t cover that city yet. Pick one below.' : ''}
			/>
			<TopicRail variant="chips" topics={chips} active={code} onchange={pickChip} label="Markets" />
			{#if trendLoading}
				<NewsPlaceholder kind="chart" />
			{:else if trend}
				<TrendChart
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
	{/if}

	{#if show.includes('numbers')}
		<section class="tools__block" aria-label="Run the numbers">
			<SectionHead title="Run the numbers" level={3} href="/analyze" linkLabel="All calculators" />
			<form
				class="tools__deal"
				onsubmit={(e) => {
					e.preventDefault();
					runDeal();
				}}
			>
				<Input
					kind="text"
					label="Describe a deal"
					placeholder={DEAL_EXAMPLE}
					bind:value={deal}
					error={dealError}
				/>
				<Button variant="primary" type="submit" disabled={!deal.trim()}>Run the numbers</Button>
			</form>
		</section>
	{/if}

	{#if show.includes('portfolio')}
		<section class="tools__block" aria-label="Your portfolio">
			<SectionHead title="Your portfolio" level={3} href="/portfolio" linkLabel="Open" />
			<p class="tools__copy">Add your doors, track what they’re worth and see them on a chart.</p>
			<Button variant="secondary" href="/portfolio">Build your portfolio</Button>
		</section>
	{/if}
</div>

<style>
	.tools {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	.tools__block {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.tools__block + .tools__block {
		padding-top: var(--rt-space-5);
		border-top: 1px solid var(--rt-line);
	}
	.tools__deal {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.tools__copy {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
</style>
