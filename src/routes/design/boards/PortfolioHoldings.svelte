<script>
	import HoldingsTable from '#lib/components/HoldingsTable/HoldingsTable.svelte';
	import AllocationBar from '#lib/components/AllocationBar/AllocationBar.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import {
		COLUMN_SETS,
		VIEWS,
		allocationOf,
		chartOf,
		portfolioSeries,
		cellsFor,
		metricsOf,
		money,
		nextSort,
		resolveSort,
		signedPercent,
		snapshotFigures,
		sortHoldings,
		totalsOf
	} from '#lib/portfolio/holdings.js';

	const DAY_MS = 86_400_000;
	const now = Date.now();
	const monthly = (start, end) =>
		Array.from({ length: 14 }, (_, i) => ({
			date: new Date(now - (13 - i) * 30 * DAY_MS).toISOString().slice(0, 10),
			value: Math.round(start + ((end - start) * i) / 13)
		}));

	const demo = [
		{
			id: 'ranch',
			name: '3/2 ranch',
			city: 'Mesa',
			units: 1,
			image: '/design/homes/mesa-ranch.svg',
			purchase_price: 368000,
			value: 412500,
			loan_balance: 294400,
			monthly_rent: 2450,
			monthly_mortgage: 1861,
			monthly_expenses: 279,
			history: monthly(394200, 412500)
		},
		{
			id: 'duplex',
			name: 'Duplex',
			city: 'Tempe',
			units: 2,
			image: '/design/homes/indy-duplex.svg',
			purchase_price: 401000,
			value: 498000,
			loan_balance: 320800,
			monthly_rent: 3400,
			monthly_mortgage: 2028,
			monthly_expenses: 732,
			history: monthly(456300, 498000)
		},
		{
			id: 'triplex',
			name: 'Triplex',
			city: 'Mesa',
			units: 3,
			image: '/design/homes/mesa-ranch.svg',
			purchase_price: 540000,
			value: 612000,
			loan_balance: 432000,
			monthly_rent: 4200,
			monthly_mortgage: 2731,
			monthly_expenses: 579,
			history: monthly(575000, 612000)
		}
	];

	const chart = chartOf(portfolioSeries(demo));

	let view = $state('overview');
	let sortState = $state({ key: 'value', dir: 'desc' });

	const columns = $derived([
		...COLUMN_SETS[view],
		...(view === 'overview' ? [{ key: 'trend', label: 'Past year', sortable: false }] : [])
	]);
	const sortable = $derived(columns.filter((c) => c.sortable !== false));
	const sort = $derived(resolveSort(sortable, sortState));
	const totals = $derived(totalsOf(demo));
	const rows = $derived(
		sortHoldings(
			demo.map((p) => ({ id: p.id, title: p.name, metrics: metricsOf(p), source: p })),
			sort
		).map((h) => ({
			id: h.id,
			title: h.title,
			sub: `${h.source.city} · ${h.source.units} ${h.source.units === 1 ? 'door' : 'doors'}`,
			image: h.source.image,
			cells: { ...cellsFor(sortable, h.metrics), trend: { points: h.metrics.trend } }
		}))
	);
	const phoneRows = $derived(
		demo.map((p) => {
			const m = metricsOf(p);
			return {
				id: p.id,
				title: p.name,
				city: p.city,
				image: p.image,
				value: money(m.value),
				detail: signedPercent(m.yrPct),
				tone: 'up',
				points: m.trend
			};
		})
	);
	const totalRow = $derived({
		cells: { ...cellsFor(sortable, totals), trend: { points: totals.trend } }
	});
</script>

<section class="board">
	<h2>17b Portfolio · holdings like a quote page</h2>
	<div class="board__grid">
		<Card padding="2.5rem">
			<div class="board__stack">
				<div class="board__head">
					<span class="board__meta">My doors · estimated value</span>
					<span class="board__value">{money(totals.value)}</span>
					<span class="board__meta">
						{chart.change} past year
					</span>
				</div>
				<TrendChart
					title="My doors"
					value={money(chart.last)}
					change={chart.change}
					up={chart.up}
					points={chart.points}
					tips={chart.tips}
					yTicks={chart.yTicks}
					xTicks={chart.xTicks}
					label="Portfolio value, past year"
				/>
			</div>
		</Card>
		<Card padding="2rem">
			<div class="board__stack">
				<h3 class="board__title">Snapshot</h3>
				<FigureList figures={snapshotFigures(totals)} />
			</div>
		</Card>
	</div>
	<Card padding="2.5rem">
		<div class="board__stack">
			<div class="board__bar">
				<h3 class="board__title">Holdings</h3>
				<div class="board__views">
					<SegmentedControl
						label="Columns"
						options={VIEWS}
						active={view}
						onchange={(id) => (view = id)}
					/>
				</div>
			</div>
			<HoldingsTable
				{columns}
				{rows}
				totals={totalRow}
				{sort}
				onsort={(key) => (sortState = nextSort(sort, key))}
			/>
		</div>
	</Card>
	<div class="board__phone">
		<PortfolioList size={64} properties={phoneRows} addLabel="Add another property" />
	</div>
	<Card padding="2rem">
		<div class="board__stack">
			<h3 class="board__title">Where your money sits</h3>
			<AllocationBar parts={allocationOf(demo, (p) => p.city)} />
		</div>
	</Card>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}
	.board__grid {
		display: grid;
		gap: 2rem;
		grid-template-columns: minmax(0, 1fr);
	}
	@media (min-width: 64rem) {
		.board__grid {
			grid-template-columns: minmax(0, 1fr) 24rem;
		}
	}
	.board__stack {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__head {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.board__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.board__value {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.board__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.board__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 1.5rem;
	}
	.board__phone {
		width: 24.375rem;
		max-width: 100%;
	}
	.board__views {
		width: min(26rem, 100%);
	}
</style>
