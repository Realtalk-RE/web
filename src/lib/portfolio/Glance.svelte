<script>
	import Card from '#lib/components/Card/Card.svelte';
	import HoldingsTable from '#lib/components/HoldingsTable/HoldingsTable.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import { costsOf, equityOf, totalsFor } from '#lib/doors/numbers.js';
	import {
		HOLDING_COLUMNS,
		RANGES,
		cellsFor,
		chartCoverage,
		chartOf,
		coverageNote,
		homeImageOf,
		money,
		nextSort,
		phoneListOf,
		signed,
		sortHoldings,
		sortNote,
		totalsOf,
		trendPoints
	} from './holdings.js';

	let { houses = [], properties = [], title = 'Portfolio', loading = false } = $props();

	const VALUE_NOTE =
		'What all your properties are worth together. Loans and cash flow aren’t counted.';

	let range = $state('1Y');
	let sort = $state({ key: 'value', dir: 'desc' });

	const totals = $derived({ ...totalsFor(houses), trend: totalsOf(properties).trend });
	const rent = $derived(houses.reduce((sum, house) => sum + (house.rent ?? 0), 0));
	const histories = $derived(new Map(properties.map((p) => [p.id, p.history])));
	const holdings = $derived(
		houses.map((house) => ({
			id: house.id,
			title: house.address,
			sub: [house.city, house.units > 1 ? `${house.units} doors` : '1 door']
				.filter(Boolean)
				.join(' · '),
			image: house.image || homeImageOf(house.type),
			href: `/doors/${house.id}`,
			metrics: {
				value: house.value || null,
				cashFlow: costsOf(house).cashFlow,
				equity: equityOf(house),
				trend: trendPoints(histories.get(house.id), Date.now())
			}
		}))
	);
	const columns = $derived(
		loading || holdings.some((h) => h.metrics.trend)
			? [...HOLDING_COLUMNS, { key: 'trend', label: 'Past year', sortable: false }]
			: HOLDING_COLUMNS
	);
	const cells = (metrics) => ({
		...cellsFor(HOLDING_COLUMNS, metrics),
		trend: { points: metrics.trend }
	});
	const rows = $derived(
		sortHoldings(holdings, sort).map((h) => ({ ...h, cells: cells(h.metrics) }))
	);
	const phoneList = $derived(phoneListOf(holdings));
	const stats = $derived([
		{ label: 'Doors', value: String(houses.reduce((sum, house) => sum + house.units, 0)) },
		{
			label: 'Cash flow / mo',
			value: signed(totals.cashFlow),
			tone: totals.cashFlow > 0 ? 'up' : undefined
		},
		{ label: 'Rent / mo', value: money(rent) }
	]);
	const charted = $derived(
		chartCoverage(
			properties,
			RANGES.find((r) => r.id === range),
			Date.now()
		)
	);
	const chart = $derived(chartOf(charted.series));
	const chartNote = $derived(coverageNote(charted));
	const partial = $derived(!loading && totals.noEquity + totals.noCashFlow > 0);
</script>

<section class="glance" aria-labelledby="glance-title">
	<h2 id="glance-title">At a glance</h2>
	<div class="glance__summary">
		<h3>Total property value</h3>
		<p class="glance__note">{VALUE_NOTE}</p>
		<p class="glance__value">
			{#if loading}<Skeleton width="11rem" />{:else}{money(totals.value)}{/if}
		</p>
		{#if loading}
			<p class="glance__change"><Skeleton width="10rem" /></p>
		{:else if chart}
			<p class="glance__change" class:glance__change--up={chart.up}>{chart.change}</p>
		{/if}
	</div>
	{#if loading || chart}
		<div class="glance__chart">
			{#if loading}
				<TrendChart bleed loading />
			{:else}
				<TrendChart
					bleed
					{title}
					value={money(chart.last)}
					change={chart.change}
					up={chart.up}
					points={chart.points}
					min={chart.min}
					max={chart.max}
					tips={chart.tips}
					yTicks={chart.yTicks}
					xTicks={chart.xTicks}
					label="Value of {title.toLowerCase()}, {range}"
				/>
			{/if}
			<SegmentedControl
				fit
				label="Period"
				size="small"
				options={RANGES}
				active={range}
				onchange={(id) => (range = id)}
			/>
			{#if chartNote && !loading}
				<span class="glance__note" aria-live="polite">{chartNote}</span>
			{/if}
		</div>
	{/if}
	<div class="glance__stats"><StatStrip {stats} {loading} /></div>
	<Card padding="0" plainOnPhone flat>
		<div class="glance__holdings">
			<div class="glance__head">
				<h3>Properties</h3>
				<span class="glance__note glance__wide" aria-live="polite">{sortNote(sort)}</span>
				<span class="glance__note glance__narrow">{phoneList.note}</span>
			</div>
			<div class="glance__wide">
				<HoldingsTable
					caption="Properties at a glance"
					nameLabel="Property"
					{columns}
					rows={loading ? [] : rows}
					totals={{ cells: cells(totals) }}
					{loading}
					{sort}
					onsort={(key) => (sort = nextSort(sort, key))}
				/>
			</div>
			<div class="glance__list glance__narrow">
				<PortfolioList size={48} properties={phoneList.rows} addLabel="" {loading} />
			</div>
			{#if partial}
				<p class="glance__note glance__head">
					Some numbers are missing, so totals leave them out. Add them in Detailed look.
				</p>
			{/if}
		</div>
	</Card>
</section>

<style>
	.glance,
	.glance__chart,
	.glance__holdings {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.glance {
		container-type: inline-size;
		gap: var(--rt-space-5);
	}
	h2,
	h3,
	p {
		margin: 0;
	}
	h2 {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	h3 {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.glance__note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.glance__summary {
		display: flex;
		flex-direction: column;
	}
	.glance__value {
		padding-top: var(--rt-space-2);
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.glance__change {
		font-weight: var(--rt-weight-semibold);
	}
	.glance__change--up {
		color: var(--rt-up);
	}
	.glance__chart :global(.rt-trend-chart__head) {
		display: none;
	}
	.glance__stats {
		overflow-wrap: anywhere;
	}
	.glance__head {
		display: flex;
		flex-direction: column;
	}
	.glance :global(.rt-portfolio) {
		border-top: 0;
	}
	.glance :global(.rt-portfolio__words) {
		overflow-wrap: anywhere;
	}
	.glance :global(.rt-holdings table) {
		min-width: 0;
	}
	.glance :global(.rt-holdings__figure) {
		white-space: nowrap;
	}
	@media (max-width: 767px) {
		.glance__chart :global(.rt-segmented .rt-segmented__option) {
			flex: 1;
			padding: 0 var(--rt-space-1);
		}
		.glance__stats :global(.rt-stat-strip) {
			padding-block: 0;
			border: 0;
		}
	}
	@media (min-width: 768px) {
		.glance__chart :global(.rt-segmented) {
			width: fit-content;
		}
		.glance__holdings {
			padding-block: var(--rt-space-3);
		}
		.glance__head,
		.glance__list {
			padding-inline: var(--rt-space-4);
		}
	}
	@container (max-width: 39.999rem) {
		.glance__wide {
			display: none;
		}
	}
	@container (min-width: 40rem) {
		.glance__narrow {
			display: none;
		}
	}
	@media (max-width: 30rem) {
		.glance__list :global(.rt-portfolio__row) {
			gap: var(--rt-space-3);
		}
		.glance__list :global(.rt-portfolio__spark),
		.glance__list :global(.rt-portfolio__arrow) {
			display: none;
		}
		.glance__stats :global(.rt-stat-strip .rt-stat-strip__stat) {
			padding-inline: var(--rt-space-2);
		}
	}
</style>
