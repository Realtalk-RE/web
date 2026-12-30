<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import { getSnapshot } from './data.js';
	import SourceLine from './SourceLine.svelte';
	import { CHART_TABS, chartSources, trendCharts } from './trendCharts.js';

	let { id = '', place = '', loading = false } = $props();

	let loaded = $state(false);
	let charts = $state([]);
	let picked = $state('');

	const tabs = $derived(charts.map((c) => ({ id: c.id, label: c.title })));
	const chart = $derived(charts.find((c) => c.id === picked) ?? charts[0]);

	$effect(() => {
		const wanted = id;
		loaded = false;
		if (loading) return;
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
	<section class="charts" aria-label="{place} trends">
		<SectionHead title="Market trends" level={2} size="title" />
		<SkeletonGroup label="Loading {place} trends">
			<SubMenu items={CHART_TABS} active={CHART_TABS[0].id} label="Market trends">
				<TopicRail variant="chips" topics={CHART_TABS} active={CHART_TABS[0].id} />
			</SubMenu>
			<div class="charts__panel">
				<TrendChart size="large" title={CHART_TABS[0].label} loading />
			</div>
			<SourceLine loading />
		</SkeletonGroup>
	</section>
{:else if charts.length}
	<section class="charts" aria-label="{place} trends">
		<SectionHead title="Market trends" level={2} size="title" />
		{#if tabs.length > 1}
			<SubMenu
				items={tabs}
				active={chart.id}
				label="Market trends"
				onpick={(next) => (picked = next)}
			>
				<TopicRail
					variant="chips"
					topics={tabs}
					active={chart.id}
					onchange={(next) => (picked = next)}
					label="{place} trend to show"
				/>
			</SubMenu>
		{/if}
		<div class="charts__panel" role="tabpanel" aria-label={chart.title}>
			{#key chart.id}
				<TrendChart
					size="large"
					title={chart.title}
					value={chart.value}
					change={chart.change}
					period={chart.period}
					up={chart.up}
					points={chart.points}
					xTicks={chart.xTicks}
					tips={chart.tips}
					label={chart.label}
				/>
			{/key}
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
	.charts__panel {
		min-width: 0;
	}
</style>
