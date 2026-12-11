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

	let snapshot = $state(null);
	let status = $state('loading');
	let active = $state('');
	let figure = $state('price');
	let locating = $state(false);

	const markets = $derived(snapshot?.markets ?? []);
	const market = $derived(markets.find((m) => m.id === active) ?? markets[0] ?? null);
	const cityChips = $derived(markets.map((m) => ({ id: m.id, label: m.name })));
	const tabs = $derived(market ? tabsFor(market) : []);
	const lines = $derived(market ? combined(market) : null);
	/** Set when the city came from the IP address, not a choice: shown, but never saved. */
	let guessed = $state(null);

	/** Tabs: arrow keys step through the four, wrapping around. */
	function tabKey(event) {
		const i = TABS.findIndex((t) => t.id === figure);
		const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
		if (!step) return;
		event.preventDefault();
		figure = TABS[(i + step + TABS.length) % TABS.length].id;
		event.currentTarget.parentElement.querySelector(`[data-tab="${figure}"]`)?.focus();
	}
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
		// Didn't pick cities at sign-up: use the city their IP address is in, without saving it.
		findNearMe().then(async (found) => {
			if (!(await adopt(found, { save: false }))) status = 'empty';
		});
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
		{#if guessed}
			<p class="your-market__guess">Showing {market.name} because it’s near you.</p>
		{/if}
		<div class="your-market__tabs" role="tablist" aria-label="What to chart" tabindex="-1">
			{#each tabs as t (t.id)}
				<button
					type="button"
					role="tab"
					class="ym-tab"
					data-tab={t.id}
					aria-selected={figure === t.id}
					tabindex={figure === t.id ? 0 : -1}
					style:--tab-color={t.color}
					onclick={() => (figure = t.id)}
					onkeydown={tabKey}
				>
					<span class="ym-tab__name"><span class="ym-tab__swatch"></span>{t.label}</span>
					<span class="ym-tab__value">{t.value}</span>
					{#if t.changeLabel}
						<span
							class="ym-tab__change"
							class:ym-tab__change--up={t.change > 0}
							class:ym-tab__change--down={t.change < 0}>{t.changeLabel}</span
						>
					{/if}
				</button>
			{/each}
		</div>
		{#if lines}
			<div role="tabpanel" aria-label={tabs.find((t) => t.id === figure)?.label}>
				<MarketChart data={lines} active={figure} onpick={(id) => (figure = id)} />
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
		<p class="your-market__summary">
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
	.your-market__guess {
		margin: 0;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
	.your-market__tabs {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	@media (max-width: 640px) {
		.your-market__tabs {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}
	.ym-tab {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.125rem;
		min-width: 0;
		padding: 0.625rem 0.75rem 0.5rem;
		border: 1px solid var(--rt-line);
		border-bottom: 3px solid transparent;
		border-radius: 0.75rem;
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition:
			border-color 0.2s,
			background-color 0.2s;
	}
	.ym-tab:hover {
		background: var(--rt-paper-2, rgba(0, 0, 0, 0.03));
	}
	.ym-tab[aria-selected='true'] {
		border-color: var(--rt-ink);
		border-bottom-color: var(--tab-color);
	}
	.ym-tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.ym-tab__name {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		font-size: var(--rt-meta-size);
		font-weight: 600;
		color: var(--rt-ink-2);
		white-space: nowrap;
	}
	.ym-tab[aria-selected='true'] .ym-tab__name {
		color: var(--rt-ink);
	}
	.ym-tab__swatch {
		flex: none;
		width: 0.75rem;
		height: 0.25rem;
		border-radius: 2px;
		background: var(--tab-color);
	}
	.ym-tab__value {
		font-size: 1.125rem;
		line-height: 1.4;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}
	.ym-tab__change {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
		font-variant-numeric: tabular-nums;
	}
	.your-market__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
</style>
