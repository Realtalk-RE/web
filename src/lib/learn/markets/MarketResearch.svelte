<script>
	import FactRows from '#lib/FactRows.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import MarketGate from '#lib/learn/markets/MarketGate.svelte';
	import MarketCard from '#lib/learn/markets/MarketCard.svelte';
	import SourceLine from '#lib/learn/markets/SourceLine.svelte';
	import PlaceSearch from '#lib/learn/markets/PlaceSearch.svelte';
	import MarketGroup from '#lib/learn/markets/MarketGroup.svelte';
	import MarketGlobe from '#lib/learn/markets/MarketGlobe.svelte';
	import MarketFinder from '#lib/learn/markets/MarketFinder.svelte';
	import {
		aroundText,
		countsAround,
		groupAround,
		underCenters
	} from '#lib/learn/markets/groups.js';
	import { STORE_KEY, hasAnswers, misses } from '#lib/learn/markets/quiz.js';
	import { loadShortlist } from '#lib/learn/markets/shortlist.svelte.js';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { SCORES } from '#lib/learn/markets/scores.js';
	import { TIERS } from '#lib/learn/markets/metrics.js';
	import { listMarkets, placeName } from '#lib/learn/markets/data.js';

	let result = $state(null);
	let tier = $state('primary');
	let sort = $state('cashflow');

	let answers = $state({});
	let globe = $state();
	let globeEl = $state();
	const startAsking = page.url.searchParams.get('ask') === '1';
	const LOADING_CARDS = 6;

	let finderWaits = $state(true);
	const finderReady = $derived(!!result || !finderWaits);

	$effect(() => {
		let kept;
		try {
			kept = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null')?.answers ?? {};
		} catch {
			kept = {};
		}
		answers = kept;
		finderWaits = startAsking || Object.keys(kept).length > 0;
		loadShortlist();
		listMarkets().then((r) => (result = r));
	});

	$effect(() => {
		const saved = JSON.stringify({ answers });
		try {
			localStorage.setItem(STORE_KEY, saved);
		} catch {
			return;
		}
	});

	function focus(m) {
		globe?.focusOn(m);
		showGlobe();
	}
	function showGlobe() {
		if (globeEl && globeEl.getBoundingClientRect().top < 0)
			globeEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
	}

	const SORTS = [
		{ id: 'cashflow', label: 'Best cash flow' },
		{ id: 'growth', label: 'Fastest growth' },
		{ id: 'str', label: 'Best for short-term rentals' },
		{ id: 'flip', label: 'Best for flips' },
		{ id: 'brrrr', label: 'Best for BRRRR' },
		{ id: 'safety', label: 'Safest' },
		{ id: 'name', label: 'Name A–Z' },
		{ id: 'size', label: 'Biggest first' }
	];
	const tierOptions = Object.entries(TIERS).map(([id, t]) => ({ id, label: t.plural }));
	const tierRows = Object.values(TIERS).map((t) => ({
		title: t.plural,
		text: t.people,
		more: t.note
	}));

	const byId = $derived(Object.fromEntries((result?.markets ?? []).map((m) => [m.id, m])));
	const markets = $derived(result?.markets ?? []);
	const PAGE = '/map/markets';
	const onMap = (id, zip = '') =>
		`${PAGE}?${new URLSearchParams({ at: id, ...(zip ? { zip } : {}) })}`;
	const searchHref = (r) => (r.kind === 'market' ? onMap(r.id) : onMap(r.market.id, r.id));
	const at = $derived(page.url.searchParams.get('at') ?? '');
	const zip = $derived(page.url.searchParams.get('zip') ?? '');
	const group = $derived(at ? groupAround(markets, byId, at) : null);
	const counts = $derived(countsAround(markets, byId));
	const fit = $derived.by(() => {
		if (!group || !hasAnswers(answers)) return '';
		return misses(group.picked, answers, markets).join(' · ') || 'Fits what you’re looking for';
	});

	$effect(() => {
		if (group) showGlobe();
	});

	const sorted = (list) =>
		[...list].sort((a, b) => {
			if (sort === 'name') return a.name.localeCompare(b.name);
			if (sort === 'size') return (b.metrics?.population ?? 0) - (a.metrics?.population ?? 0);
			return (b.scores?.[sort]?.score ?? -1) - (a.scores?.[sort]?.score ?? -1);
		});
	const primaries = $derived(sorted(markets.filter((m) => m.tier === 'primary')));
	const sections = $derived(
		tier === 'primary'
			? [{ center: null, markets: primaries }]
			: underCenters(sorted(markets.filter((m) => m.tier === tier)), primaries, byId)
	);
</script>

<div class="mk">
	<MarketGate>
		<div class="mk__search">
			<PlaceSearch label="Search your city or zip code" hrefOf={searchHref} />
		</div>
		{#if !result || result.markets.length}
			<div class="mk__explore">
				<div class="mk__globe" bind:this={globeEl}>
					<MarketGlobe
						bind:this={globe}
						markets={result?.markets}
						{byId}
						{answers}
						loading={!result}
						{group}
						onpick={(id) => goto(onMap(id), { reset: false })}
					/>
				</div>
				<div class="mk__finder">
					{#if group}
						<MarketGroup
							{group}
							hrefOf={onMap}
							{zip}
							{fit}
							onclose={() => goto(PAGE, { reset: false })}
						/>
					{/if}
					<div hidden={!!group}>
						<Card>
							{#if finderReady}
								<MarketFinder
									markets={result?.markets}
									{byId}
									bind:answers
									{startAsking}
									onfocus={focus}
								/>
							{:else}
								<Skeleton lines={3} />
							{/if}
						</Card>
					</div>
				</div>
			</div>
		{/if}
		<div class="mk__start">
			<Card>
				<div class="mk__tier">
					<h2>RealTalk Recommends</h2>
					<p>
						The markets we’d look at now: a mix of cash flow, growth and safety, where people are
						moving.
					</p>
					<div>
						<Button variant="tint" href="/map/markets/recommended">See our picks</Button>
					</div>
				</div>
			</Card>
		</div>
	</MarketGate>

	<section aria-label="How markets are grouped" class="mk__tiers">
		<SectionHead title="Three sizes of market" />
		<FactRows rows={tierRows} />
	</section>

	<MarketGate quiet>
		<section aria-label="Markets" class="mk__list">
			<div class="mk__controls">
				<div class="mk__tabs">
					<SegmentedControl
						options={tierOptions}
						active={tier}
						onchange={(id) => (tier = id)}
						label="Market size"
						size="small"
					/>
				</div>
				<div class="mk__actions">
					<SortMenu
						options={SORTS}
						value={sort}
						onchange={(id) => (sort = id)}
						label="Sort markets"
					/>
					<Button variant="tint" size="compact" href="/map/markets/compare">Compare markets</Button>
				</div>
			</div>

			{#if !result}
				<SkeletonGroup label="Loading markets">
					<ul class="mk__grid">
						{#each { length: LOADING_CARDS }, i (i)}<li>
								<MarketCard loading nearby={1} />
							</li>{/each}
					</ul>
					<SourceLine loading />
				</SkeletonGroup>
			{:else if !result.markets.length}
				<EmptyState
					icon="map"
					title="Market research is coming soon"
					note="We’re connecting the data on jobs, rents, supply and more. Check back soon."
				/>
			{:else}
				{#each sections as { center, markets: list } (center?.id ?? '')}
					{#if tier !== 'primary'}
						<SectionHead
							title={center ? `Around ${placeName(center)}` : 'Not near a primary market'}
							level={3}
							size="title"
						/>
					{/if}
					<ul class="mk__grid">
						{#each list as m (m.id)}
							<li>
								<MarketCard
									market={m}
									near={byId[m.parent] ? placeName(byId[m.parent]) : ''}
									around={aroundText(counts[m.id])}
									aroundHref={onMap(m.id)}
								/>
							</li>
						{/each}
					</ul>
				{/each}
				<SourceLine sources={result.sources} asOf={result.asOf} />
			{/if}
		</section>
	</MarketGate>

	<section aria-label="How the scores work" class="mk__how">
		<SectionHead title="How the scores work" level={2} size="title" />
		<p>
			Every market gets two scores from 1 to 10. They say how it looks right now; they aren’t
			predictions.
		</p>
		<details class="mk__factors">
			<summary>What counts toward each score <Icon name="chevron-down" size={16} /></summary>
			<div class="mk__lists">
				{#each ['cashflow', 'growth'] as kind (kind)}
					<div>
						<h3>{SCORES[kind].title}</h3>
						<ul>
							{#each SCORES[kind].factors as f (f.key)}<li>{f.label}</li>{/each}
						</ul>
					</div>
				{/each}
			</div>
			<p>
				Cash flow leans hardest on the price-to-rent ratio, the price of a home against a year of
				rent, and marks a market down for high crime and empty rentals. A factor only counts when we
				have the number. Every market page shows how it scored on each one.
			</p>
		</details>
	</section>
</div>

<style>
	.mk__explore {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(19rem, 24rem);
		gap: 1rem;
		align-items: start;
		width: 100%;
	}
	.mk__search {
		width: 100%;
	}
	.mk__finder {
		max-height: min(80vh, 46rem);
		overflow-y: auto;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	@media (max-width: 1023px) {
		.mk__explore {
			grid-template-columns: minmax(0, 1fr);
		}
		.mk__finder {
			max-height: none;
		}
	}
	.mk__start .mk__tier {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.mk__start {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 1rem;
		width: 100%;
	}
	.mk {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.mk section {
		width: 100%;
	}
	.mk__tiers {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.mk__tier h2 {
		margin: 0 0 0.25rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.mk__tier p,
	.mk__how p,
	.mk__how ul {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.mk__list,
	.mk__how {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	.mk__how > p,
	.mk__factors > p {
		max-width: var(--rt-width-read);
	}
	.mk__factors summary {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-height: 2.75rem;
		list-style: none;
		cursor: pointer;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-blue-text);
	}
	.mk__factors summary::-webkit-details-marker {
		display: none;
	}
	.mk__factors summary :global(svg) {
		transition: transform var(--rt-motion-press) ease-out;
	}
	.mk__factors[open] summary :global(svg) {
		transform: rotate(180deg);
	}
	.mk__lists {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: var(--rt-space-5) var(--rt-space-6);
		max-width: var(--rt-width-read);
		padding: var(--rt-space-3) 0 var(--rt-space-5);
	}
	.mk__lists h3 {
		margin: 0 0 var(--rt-space-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.mk__lists ul {
		display: grid;
		gap: var(--rt-space-1);
		padding: 0;
		list-style: none;
	}
	.mk__controls {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
	}
	.mk__actions {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.mk__tabs {
		width: min(100%, 30rem);
	}
	.mk__grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: 1rem;
	}
</style>
