<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import { getSnapshot } from './data.js';
	import SourceLine from './SourceLine.svelte';
	import { chartSources, trendCharts } from './trendCharts.js';

	let { id, place = '' } = $props();

	let loaded = $state(false);
	let charts = $state([]);

	$effect(() => {
		const wanted = id;
		loaded = false;
		getSnapshot([wanted]).then((snapshot) => {
			if (wanted !== id) return;
			charts = trendCharts(snapshot?.markets?.[0]?.figures);
			loaded = true;
		});
	});

	const sources = $derived(chartSources(charts));
	const asOf = $derived(
		charts
			.map((c) => c.asOf)
			.filter(Boolean)
			.sort()
			.at(-1) ?? ''
	);
</script>

{#if !loaded}
	<Skeleton kind="block" height="12rem" label="Loading {place} trends" />
{:else if charts.length}
	<section class="charts" aria-label="{place} trends">
		<SectionHead title="Market trends" level={2} size="title" />
		<div class="charts__grid">
			{#each charts as chart (chart.id)}
				<TrendChart
					title={chart.title}
					value={chart.value}
					change={chart.change}
					up={chart.up}
					points={chart.points}
					xTicks={chart.xTicks}
					tips={chart.tips}
					label={chart.label}
				/>
			{/each}
		</div>
		<SourceLine {sources} {asOf} />
	</section>
{/if}

<style>
	.charts {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		width: 100%;
	}
	.charts__grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
		gap: var(--rt-space-6);
	}
</style>
