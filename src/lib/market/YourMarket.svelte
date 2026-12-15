<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import TopicRail from '#lib/components/TopicRail/TopicRail.svelte';
	import MarketChart from './MarketChart.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { findNearMe, getSnapshot } from '#lib/learn/markets/data.js';
	import { readMemberCities, saveMemberCities } from '#lib/member.js';
	import { TABS, combined, sourceLine, summary, tabsFor } from './yourMarket.js';

	const CHANGE_HREF = '/welcome?step=cities&next=/';
	const LOCATION_TIMEOUT_MS = 10000;
	const PROMPTS = {
		empty:
			'Pick the cities you invest in, and we’ll show sales prices, rents, days on market and new supply there.',
		failed: 'We couldn’t load your market right now.',
		unlocated: 'We couldn’t find your location. Pick your cities instead.'
	};

	let snapshot = $state(null);
	let status = $state('loading');
	let active = $state('');
	let figure = $state('price');
	let locating = $state(false);
	let guessedFrom = $state('');

	const markets = $derived(snapshot?.markets ?? []);
	const market = $derived(markets.find((m) => m.id === active) ?? markets[0] ?? null);
	const cityChips = $derived(markets.map((m) => ({ id: m.id, label: m.name })));
	const tabs = $derived(market ? tabsFor(market) : []);
	const lines = $derived(market ? combined(market) : null);
	const sources = $derived(market ? sourceLine(market) : []);

	function tabKey(event) {
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
		if (!step) return;
		event.preventDefault();
		const from = TABS.findIndex((t) => t.id === figure);
		figure = TABS[(from + step + TABS.length) % TABS.length].id;
		event.currentTarget.parentElement.querySelector(`[data-tab="${figure}"]`)?.focus();
	}

	async function load(ids) {
		status = 'loading';
		snapshot = await getSnapshot(ids);
		status = markets.length ? 'ready' : 'failed';
	}

	function position() {
		return new Promise((resolve, reject) => {
			if (!navigator.geolocation) {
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
			const found = await findNearMe(coords);
			if (!found?.market) throw new Error('no market nearby');
			guessedFrom = '';
			await load(saveMemberCities([found.market.id]));
		} catch {
			status = 'unlocated';
		} finally {
			locating = false;
		}
	}

	async function allowedPosition() {
		const permission = await navigator.permissions
			?.query({ name: 'geolocation' })
			.catch(() => null);
		if (permission?.state !== 'granted') return null;
		return position().catch(() => null);
	}

	async function showGuess() {
		const here = await allowedPosition();
		const found = await findNearMe(here?.coords);
		if (!found?.market) {
			status = 'empty';
			return;
		}
		guessedFrom = found.via;
		await load([found.market.id]);
	}

	$effect(() => {
		const saved = readMemberCities();
		if (saved.length) load(saved);
		else showGuess();
	});
</script>

<section class="your-market" aria-label="Your market">
	<SectionHead
		title={market ? `Your market · ${market.name}` : 'Your market'}
		level={2}
		size="title"
		href={status === 'ready' ? CHANGE_HREF : ''}
		linkLabel={guessedFrom ? 'Pick your cities' : 'Change cities'}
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
		<div class="your-market__tabs" role="tablist" aria-label="What to chart">
			{#each tabs as t (t.id)}
				<button
					type="button"
					role="tab"
					class="your-market__tab"
					data-tab={t.id}
					aria-selected={figure === t.id}
					tabindex={figure === t.id ? 0 : -1}
					onclick={() => (figure = t.id)}
					onkeydown={tabKey}
				>
					<span class="your-market__meta">{t.label}</span>
					<span class="your-market__value">{t.value}</span>
					{#if t.changeLabel}<span class="your-market__meta">{t.changeLabel}</span>{/if}
				</button>
			{/each}
		</div>
		{#if lines}
			<div role="tabpanel" aria-label={tabs.find((t) => t.id === figure)?.label}>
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
		{#if guessedFrom}
			<p class="your-market__fine">
				Showing {market.name} because it’s near you.
				{#if guessedFrom === 'ip'}
					This product includes GeoLite data created by MaxMind, available from
					<a href="https://www.maxmind.com" target="_blank" rel="noopener">maxmind.com</a>.
				{/if}
			</p>
		{/if}
	{:else}
		<p class="your-market__summary">{PROMPTS[status]}</p>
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
	.your-market__tabs {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
		height: fit-content;
	}
	@media (min-width: 768px) {
		.your-market__tabs {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.your-market__tab {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		height: 100%;
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	@media (hover: hover) {
		.your-market__tab:hover {
			background: var(--rt-wash);
		}
	}
	.your-market__tab[aria-selected='true'] {
		border-color: var(--rt-blue);
	}
	.your-market__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.your-market__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.your-market__value {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.your-market__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
</style>
