<script>
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import { countOf, toneOf, totalsFor } from '#lib/doors/numbers.js';
	import { futureTrack } from '#lib/doors/future.js';
	import { CHANGE_DAYS, changeStarts, monthChange } from '#lib/doors/track.js';
	import { RANGES, chartCoverage, chartOf, coverageNote, money, signed } from './holdings.js';

	let { houses = [], properties = [], days = [], title = 'Portfolio', loading = false } = $props();

	const VALUE_NOTE =
		'What all your properties are worth together. Loans and cash flow aren’t counted.';

	let range = $state('1Y');

	const empty = $derived(!loading && !houses.length);
	const totals = $derived(totalsFor(houses));
	const rent = $derived(houses.reduce((sum, house) => sum + (house.rent ?? 0), 0));
	const doors = $derived(houses.reduce((sum, house) => sum + house.units, 0));
	const change = $derived(monthChange({ houses, properties, days }));
	const starts = $derived(
		new Date(changeStarts(days, houses)).toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			timeZone: 'UTC'
		})
	);
	function changeOf(key) {
		if (empty) return { note: 'Starts with your first property' };
		const amount = change[key];
		if (amount === null) return { note: `${CHANGE_DAYS}-day change starts ${starts}` };
		if (!Math.round(amount)) return { note: `No change in the last ${CHANGE_DAYS} days` };
		return {
			note: `${signed(amount)} in the last ${CHANGE_DAYS} days`,
			noteTone: toneOf(amount)
		};
	}
	const stats = $derived([
		{ label: 'Equity', value: money(totals.equity), ...changeOf('equity') },
		{
			label: 'Cash flow / mo',
			value: signed(totals.cashFlow),
			tone: toneOf(totals.cashFlow),
			...changeOf('cashFlow')
		},
		{ label: 'Properties', value: String(houses.length), note: countOf(doors, 'door', 'doors') },
		{ label: 'Rent / mo', value: money(rent) }
	]);
	const charted = $derived(
		chartCoverage(
			empty ? futureTrack() : properties,
			RANGES.find((r) => r.id === range),
			Date.now()
		)
	);
	const drawn = $derived(chartOf(charted.series));
	const chart = $derived(
		empty && drawn ? { ...drawn, min: 0, max: 1, yTicks: ['', '', '$0'], change: '$0' } : drawn
	);
	const chartNote = $derived(coverageNote(charted));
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
	<dl class="glance__stats">
		{#each stats as stat (stat.label)}
			<div>
				<dt>{stat.label}</dt>
				<dd class="glance__stat glance__tone--{(!loading && stat.tone) || 'plain'}">
					{#if loading}<Skeleton width="5rem" />{:else}{stat.value}{/if}
				</dd>
				{#if stat.note}
					<dd class="glance__note glance__tone--{(!loading && stat.noteTone) || 'plain'}">
						{#if loading}<Skeleton width="7rem" />{:else}{stat.note}{/if}
					</dd>
				{/if}
			</div>
		{/each}
	</dl>
</section>

<style>
	.glance,
	.glance__chart {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.glance {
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
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		margin: 0;
		padding-block: var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-well);
		overflow-wrap: anywhere;
	}
	.glance__stats > div {
		padding-inline: var(--rt-space-4);
	}
	.glance__stats > div + div {
		border-left: 1px solid var(--rt-line);
	}
	.glance__stats dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.glance__stats dd {
		margin: 0;
	}
	.glance__stat {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.glance__stats .glance__tone--up {
		color: var(--rt-up);
	}
	.glance__stats .glance__tone--down {
		color: var(--rt-error);
	}
	@media (max-width: 767px) {
		.glance__chart :global(.rt-segmented .rt-segmented__option) {
			flex: 1;
			padding: 0 var(--rt-space-1);
		}
		.glance__stats {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			row-gap: var(--rt-space-4);
			padding-block: 0;
			border: 0;
			border-radius: 0;
		}
		.glance__stats > div:nth-child(odd) {
			padding-left: 0;
			border-left: 0;
		}
	}
	@media (min-width: 768px) {
		.glance__chart :global(.rt-segmented) {
			width: fit-content;
		}
	}
</style>
