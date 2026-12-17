<script>
	import { untrack } from 'svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import MarketChart from './MarketChart.svelte';
	import { findNearMe, getSnapshot } from '#lib/learn/markets/data.js';
	import { onMemberPulled } from '#lib/memberApi.js';
	import { readMemberCities, saveMemberCities } from '#lib/member.js';
	import {
		FIGURES,
		TABS,
		combined,
		sourceLine,
		statsFor,
		summary,
		tabOptions
	} from './yourMarket.js';

	const CHANGE_HREF = '/welcome?step=cities&next=/';
	const LOCATION_TIMEOUT_MS = 10000;
	const LOADING_STATS = TABS.map((t) => ({ label: FIGURES[t.id].label }));
	const options = tabOptions();

	let snapshot = $state(null);
	let status = $state('loading');
	let active = $state('');
	let figure = $state('price');
	let locating = $state(false);
	let guessed = $state(null);

	const markets = $derived(snapshot?.markets ?? []);
	const market = $derived(markets.find((m) => m.id === active) ?? markets[0] ?? null);
	const cityChips = $derived(markets.map((m) => ({ id: m.id, label: m.name })));
	const lines = $derived(market ? combined(market) : null);
	const stats = $derived(market ? statsFor(market) : []);
	const sources = $derived(market ? sourceLine(market) : []);

	let latest = 0;

	async function load(ids) {
		const turn = ++latest;
		if (!ids.length) {
			status = 'empty';
			return;
		}
		status = 'loading';
		const found = await getSnapshot(ids);
		if (turn !== latest) return;
		snapshot = found;
		status = snapshot?.markets?.length ? 'ready' : 'failed';
		if (!markets.some((m) => m.id === active)) active = markets[0]?.id ?? '';
	}

	async function adopt(found, { save = true } = {}) {
		if (!found?.market?.id) return false;
		guessed = save ? null : found;
		await load(save ? saveMemberCities([found.market.id]) : [found.market.id]);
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
		const turn = ++latest;
		locating = true;
		try {
			const { coords } = await position();
			const found = await findNearMe(coords);
			if (turn !== latest) return;
			if (!(await adopt(found))) status = 'empty';
		} catch {
			if (turn === latest) status = 'empty';
		} finally {
			locating = false;
		}
	}

	async function showMarket() {
		const saved = readMemberCities();
		if (saved.length) {
			guessed = null;
			await load(saved);
			return;
		}
		const turn = ++latest;
		const found = await findNearMe();
		if (turn !== latest) return;
		if (!(await adopt(found, { save: false }))) status = 'empty';
	}

	$effect(() => {
		untrack(showMarket);
		return onMemberPulled(showMarket);
	});
</script>

<section class="your-market" aria-label="Your market">
	<SectionHead
		title={market ? `Your market · ${market.name}` : 'Your market'}
		level={2}
		size="title"
		href={status === 'ready' ? CHANGE_HREF : ''}
		linkLabel={guessed ? 'Pick your cities' : 'Change cities'}
	/>

	{#if status === 'loading'}
		<SkeletonGroup label="Loading your market">
			<p class="your-market__text"><Skeleton lines={2} /></p>
			<StatStrip stats={LOADING_STATS} size="body" loading />
			<SegmentedControl {options} active={figure} label="What to chart" />
			<MarketChart loading />
			<p class="your-market__fine"><Skeleton width="20rem" /></p>
		</SkeletonGroup>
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
		<p class="your-market__text">{summary(market)}</p>
		{#if guessed}
			<p class="your-market__fine">
				Showing {market.name} because it’s near you.{#if guessed.via === 'ip'}
					This product includes GeoLite data created by MaxMind, available from
					<a href="https://www.maxmind.com" target="_blank" rel="noopener">maxmind.com</a>.{/if}
			</p>
		{/if}
		<StatStrip {stats} size="body" />
		<SegmentedControl
			{options}
			active={figure}
			onchange={(id) => (figure = id)}
			label="What to chart"
		/>
		{#if lines}
			<div role="group" aria-label={FIGURES[figure].label}>
				<MarketChart data={lines} active={figure} />
			</div>
		{/if}
		<p class="your-market__fine">
			Source ·
			{#each sources as s, i (s.name)}
				{i > 0 ? ', ' : ''}{#if s.href}<a href={s.href} target="_blank" rel="noopener">{s.name}</a
					>{:else}{s.name}{/if}{#if s.asOf}&nbsp;({s.asOf}){/if}
			{/each}
		</p>
	{:else}
		<p class="your-market__text">
			{status === 'failed'
				? 'We couldn’t load your market right now.'
				: 'Pick the cities you invest in, and we’ll show sales prices, rents, days on market and new supply there.'}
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
		gap: var(--rt-space-4);
		min-width: 0;
		container-type: inline-size;
	}
	.your-market__text {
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
	.your-market__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
</style>
