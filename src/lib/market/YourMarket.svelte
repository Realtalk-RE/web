<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { findNearMe, getSnapshot } from '#lib/learn/markets/data.js';
	import { readMemberCities, saveMemberCities } from '#lib/member.js';
	import { FIGURES, FIGURE_ORDER, chart, sourceLine, stats, summary } from './yourMarket.js';

	const CHANGE_HREF = '/welcome?step=cities&next=/';
	const LOCATION_TIMEOUT_MS = 10000;

	let snapshot = $state(null);
	let status = $state('loading');
	let active = $state('');
	let figure = $state('price');
	let locating = $state(false);

	const markets = $derived(snapshot?.markets ?? []);
	const market = $derived(markets.find((m) => m.id === active) ?? markets[0] ?? null);
	const cityChips = $derived(markets.map((m) => ({ id: m.id, label: m.name })));
	const figureChips = $derived(
		FIGURE_ORDER.filter((id) => market?.figures.some((f) => f.id === id && f.line)).map((id) => ({
			id,
			label: FIGURES[id].chip
		}))
	);
	const shown = $derived(market?.figures.find((f) => f.id === figure && f.line) ?? null);
	const trend = $derived(market && shown ? chart(market, shown) : null);
	const sources = $derived(market ? sourceLine(market) : []);

	async function load(ids) {
		if (!ids.length) {
			status = 'empty';
			return;
		}
		status = 'loading';
		snapshot = await getSnapshot(ids);
		status = snapshot?.markets?.length ? 'ready' : 'failed';
		if (!markets.some((m) => m.id === active)) active = markets[0]?.id ?? '';
	}

	async function adopt(found) {
		if (!found?.market?.id) return false;
		await load(saveMemberCities([found.market.id]));
		return true;
	}

	function position() {
		return new Promise((resolve, reject) => {
			if (typeof navigator === 'undefined' || !navigator.geolocation) {
				reject(new Error('unsupported'));
				return;
			}
			navigator.geolocation.getCurrentPosition(resolve, reject, {
				timeout: LOCATION_TIMEOUT_MS
			});
		});
	}

	async function useMyLocation() {
		locating = true;
		try {
			const { coords } = await position();
			if (!(await adopt(await findNearMe(coords)))) status = 'empty';
		} catch {
			status = 'empty';
		} finally {
			locating = false;
		}
	}

	$effect(() => {
		const saved = readMemberCities();
		if (saved.length) {
			load(saved);
			return;
		}
		findNearMe().then(async (found) => {
			if (!(await adopt(found))) status = 'empty';
		});
	});
</script>

<section class="your-market" aria-label="Your market">
	<SectionHead
		title={market ? `Your market · ${market.name}` : 'Your market'}
		level={2}
		size="title"
		href={status === 'ready' ? CHANGE_HREF : ''}
		linkLabel="Change cities"
	/>

	{#if status === 'loading'}
		<Skeleton kind="block" height="10rem" label="Loading your market" />
	{:else if status === 'ready' && market}
		{#if cityChips.length > 1}
			<TopicRail
				variant="chips"
				topics={cityChips}
				active={market.id}
				label="Your cities"
				onchange={(id) => (active = id)}
			/>
		{/if}
		<p class="your-market__summary">{summary(market)}</p>
		{@const all = stats(market)}
		<div class="your-market__stats">
			<StatStrip size="body" stats={all.slice(0, 2)} />
			{#if all.length > 2}<StatStrip size="body" stats={all.slice(2)} />{/if}
		</div>
		{#if figureChips.length}
			<TopicRail
				variant="chips"
				topics={figureChips}
				active={shown ? figure : ''}
				label="What to chart"
				onchange={(id) => (figure = id)}
			/>
			{#if trend}
				<TrendChart
					title={trend.title}
					value={trend.value}
					change={trend.change}
					up={trend.up}
					points={trend.points}
					min={trend.min}
					max={trend.max}
					xTicks={trend.xTicks}
					label={trend.label}
					tips={trend.tips}
				/>
			{/if}
		{/if}
		<p class="your-market__fine">
			Source ·
			{#each sources as s, i (s.name)}
				{i > 0 ? ', ' : ''}{#if s.href}<a href={s.href} target="_blank" rel="noopener">{s.name}</a
					>{:else}{s.name}{/if}{#if s.asOf}&nbsp;({s.asOf}){/if}
			{/each}
		</p>
	{:else}
		<p class="your-market__summary">
			{status === 'failed'
				? 'We couldn’t load your market right now.'
				: 'Pick the cities you invest in, and we’ll show what prices, rent, days on market and homes for sale are doing there.'}
		</p>
		<div class="your-market__actions">
			<Button variant="primary" href={CHANGE_HREF}>Pick your cities</Button>
			<Button variant="outline" disabled={locating} onclick={useMyLocation}>
				{locating ? 'Finding you…' : 'Use my location'}
			</Button>
		</div>
	{/if}
</section>

<style>
	.your-market {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.your-market__summary {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
		text-wrap: pretty;
	}
	.your-market__fine {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.your-market__fine a {
		color: inherit;
	}
	.your-market__stats {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.your-market__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
</style>
