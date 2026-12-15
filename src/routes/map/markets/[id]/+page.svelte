<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SortMenu from '#lib/components/SortMenu/SortMenu.svelte';
	import MarketGate from '#lib/learn/markets/MarketGate.svelte';
	import ScoreMeter from '#lib/learn/markets/ScoreMeter.svelte';
	import MarketCard from '#lib/learn/markets/MarketCard.svelte';
	import MarketCharts from '#lib/learn/markets/MarketCharts.svelte';
	import ResearchBody from '#lib/learn/markets/ResearchBody.svelte';
	import SourceLine from '#lib/learn/markets/SourceLine.svelte';
	import { TIERS, fmt } from '#lib/learn/markets/metrics.js';
	import {
		childrenOf,
		getMarket,
		lineage,
		listMarkets,
		placeName
	} from '#lib/learn/markets/data.js';

	let { data } = $props();

	let market = $state(null);
	let all = $state([]);
	let loaded = $state(false);
	let hoodSort = $state('size');
	let showAllHoods = $state(false);
	const HOOD_PAGE = 30;

	$effect(() => {
		const id = data.id;
		loaded = false;
		market = null;
		Promise.all([getMarket(id), listMarkets()]).then(([m, list]) => {
			if (id !== data.id) return;
			market = m;
			all = list.markets;
			loaded = true;
		});
	});

	const place = $derived(placeName(market));
	const chain = $derived(market ? lineage(all, market) : []);
	const nearby = $derived(market ? childrenOf(all, market.id) : []);
	// Usually all one tier; a major metro can also have small towns with no bigger city close by.
	const nearbyTitle = $derived.by(() => {
		const tiers = new Set(nearby.map((m) => m.tier));
		const label = tiers.size === 1 ? TIERS[[...tiers][0]]?.plural : 'Smaller markets';
		return `${label ?? 'Markets'} near ${market?.name ?? ''}`;
	});
	const parent = $derived(chain.at(-1));
	const tier = $derived(TIERS[market?.tier]);
	const isNum = (n) => typeof n === 'number' && Number.isFinite(n);

	const HOOD_SORTS = $derived([
		{ id: 'size', label: 'Most people first' },
		{ id: 'cashflow', label: 'Best cash flow' },
		{ id: 'ptr', label: 'Lowest price to rent' },
		{ id: 'name', label: 'Zip code' },
		{ id: 'age', label: 'Newest homes first' },
		{ id: 'rent', label: 'Highest rent first' }
	]);
	const hoods = $derived(
		[...(market?.neighborhoods ?? [])].sort((a, b) => {
			if (hoodSort === 'name') return a.name.localeCompare(b.name);
			if (hoodSort === 'age')
				return (a.metrics?.median_home_age ?? 999) - (b.metrics?.median_home_age ?? 999);
			if (hoodSort === 'rent') return (b.metrics?.median_rent ?? 0) - (a.metrics?.median_rent ?? 0);
			if (hoodSort === 'ptr')
				return (a.metrics?.price_to_rent ?? 999) - (b.metrics?.price_to_rent ?? 999);
			if (hoodSort === 'cashflow')
				return (b.scores?.cashflow?.score ?? -1) - (a.scores?.cashflow?.score ?? -1);
			return (b.metrics?.population ?? 0) - (a.metrics?.population ?? 0);
		})
	);
	const industries = $derived(
		[...(market?.industries ?? [])]
			.sort((a, b) => (b.share ?? 0) - (a.share ?? 0))
			.map((i) => ({
				label: i.name,
				value: isNum(i.share) ? `${i.share}% of workers` : ''
			}))
	);

	/** How far along a big employer's project is, in plain words. */
	const STAGE = {
		open: 'Open',
		under_construction: 'Being built',
		announced: 'Announced',
		delayed: 'Delayed',
		paused: 'Paused',
		cancelled: 'Cancelled'
	};

	/** Short-term rental rule levels (scripts/research/str-regulations.json), in plain words. */
	const STR_LEVEL = {
		open: 'Open',
		permit: 'Permit needed',
		restricted: 'Limited',
		banned: 'Banned'
	};
	const strChecked = $derived.by(() => {
		const day = market?.str_rules?.find((r) => r.checked)?.checked;
		return day
			? new Date(`${day}T12:00:00`).toLocaleDateString('en-US', {
					month: 'long',
					day: 'numeric',
					year: 'numeric'
				})
			: '';
	});
	const strDetail = (r) =>
		[
			r.place_type === 'county'
				? 'County (outside cities)'
				: r.place_type === 'city'
					? 'Main city'
					: '',
			r.owner_occupied_only ? 'owner-occupied only' : '',
			r.permit_cap ? 'permits capped' : '',
			isNum(r.night_cap) ? `${r.night_cap} nights a year at most` : '',
			isNum(r.min_nights) && r.min_nights > 1 ? `${r.min_nights}-night minimum` : ''
		]
			.filter(Boolean)
			.join(' · ');
</script>

<Seo
	title={place ? `${place} market` : 'Market'}
	description={place
		? `Investing in ${place}: cash flow and growth scores, jobs, rents, crime, supply and neighborhoods.`
		: 'Real estate market research for investors.'}
/>

<PageSheet title={place || 'Market'} intro={market?.summary || tier?.note || ''}>
	<div class="mp">
		<nav class="mp__crumbs" aria-label="Breadcrumb">
			<a href="/map">Map</a> ›
			<a href="/map#research">Markets</a>
			{#each chain as c (c.id)}
				› <a href="/map/markets/{c.id}">{c.name}</a>
			{/each}
		</nav>

		{#if !loaded}
			<Skeleton kind="card" count={2} label="Loading market" />
		{:else if !market}
			<EmptyState
				icon="map"
				title="We don’t have research on this market yet"
				note="Market research is coming soon. Browse the markets we have."
			>
				{#snippet action()}
					<Button variant="primary" href="/map#research">All markets</Button>
				{/snippet}
			</EmptyState>
		{:else}
			<p class="mp__tier">
				{tier?.label ?? market.tier}{#if parent}&nbsp;near <a href="/map/markets/{parent.id}"
						>{placeName(parent)}</a
					>{/if}
			</p>

			<Button variant="tint" size="compact" href="/map/markets/compare?ids={market.id}">
				Compare {market.name} with other markets
			</Button>

			<MarketGate>
				<MarketCharts id={market.id} {place} />

				<ResearchBody
					{place}
					scores={market.scores}
					rental={market.rental}
					metrics={market.metrics}
					rate={market.rate}
				/>

				{#if market.preview}
					<MarketGate
						need="plus"
						tier={market.viewerTier}
						title="See all of {market.name} with RealTalk Plus"
						note="Plus opens the full report: every number, the biggest industries{market.hood_count
							? `, all ${market.hood_count} zip-code neighborhoods`
							: ''} and side-by-side comparisons with any market."
					/>
				{/if}

				{#if !market.preview && (industries.length || market.employers?.length)}
					<div class="mp__pair">
						{#if industries.length}
							<section aria-label="Biggest industries" class="mp__section">
								<SectionHead title="Biggest industries" level={2} size="title" />
								<Card><FigureList figures={industries} /></Card>
							</section>
						{/if}
						{#if market.employers?.length}
							<section aria-label="Big employers moving in" class="mp__section">
								<SectionHead title="Big employers moving in" level={2} size="title" />
								<Card>
									<ul class="mp__employers">
										{#each market.employers as e, i (`${e.name}-${i}`)}
											<li>
												<span class="mp__employer">
													{#if e.url}<a href={e.url} rel="noopener" target="_blank">{e.name}</a
														>{:else}{e.name}{/if}
													<span class="mp__muted"
														>{[
															e.city,
															STAGE[e.status],
															e.opens
																? `${e.status === 'open' ? 'opened' : 'opens'} ${e.opens}`
																: ''
														]
															.filter(Boolean)
															.join(' · ')}</span
													>
												</span>
												{#if isNum(e.jobs)}<span class="mp__muted">{fmt.int(e.jobs)} jobs</span
													>{/if}
											</li>
										{/each}
									</ul>
									<p class="mp__muted">
										From company and state announcements since 2023. Each one links to its source.
									</p>
								</Card>
							</section>
						{/if}
					</div>
				{/if}

				{#if !market.preview && market.str_rules?.length}
					<section aria-label="Short-term rental rules" class="mp__section">
						<SectionHead title="Short-term rental rules" level={2} size="title" />
						<Card>
							<ul class="mp__employers">
								{#each market.str_rules as r, i (`${r.place}-${i}`)}
									<li>
										<span class="mp__employer">
											{#if r.source_url}<a href={r.source_url} rel="noopener" target="_blank"
													>{r.place}</a
												>{:else}{r.place}{/if}
											{#if strDetail(r)}<span class="mp__muted">{strDetail(r)}</span>{/if}
											{#if r.pending_changes}<span class="mp__muted"
													>Changes pending: {r.pending_changes}</span
												>{/if}
										</span>
										<span class="mp__muted">{STR_LEVEL[r.level] ?? 'Not found'}</span>
									</li>
								{/each}
							</ul>
							<p class="mp__muted mp__after-list">
								From city and county codes and permit pages{strChecked
									? `, checked ${strChecked}`
									: ''}. Rules change often, so check with the city or county before you buy. The
								score uses the most open of these places.
							</p>
						</Card>
					</section>
				{/if}

				{#if nearby.length}
					<section aria-label="Markets nearby" class="mp__section">
						<SectionHead title={nearbyTitle} level={2} size="title" />
						<ul class="mp__grid">
							{#each nearby as m (m.id)}
								<li>
									<MarketCard market={m} near={market.name} nearby={childrenOf(all, m.id).length} />
								</li>
							{/each}
						</ul>
					</section>
				{/if}

				{#if !market.preview}
					<section aria-label="Neighborhoods" class="mp__section">
						<div class="mp__head">
							<SectionHead
								title="Neighborhoods in {market.name}{hoods.length ? ` · ${hoods.length}` : ''}"
								level={2}
								size="title"
							/>
							{#if hoods.length > 1}
								<SortMenu
									options={HOOD_SORTS}
									value={hoodSort}
									onchange={(id) => (hoodSort = id)}
									label="Sort neighborhoods"
								/>
							{/if}
						</div>
						{#if hoods.length}
							<ul class="mp__hoods">
								{#each showAllHoods ? hoods : hoods.slice(0, HOOD_PAGE) as h (h.id)}
									<li>
										<a class="mp__hood" href="/map/markets/{market.id}/{h.id}">
											<span class="mp__hood-name">{h.name}</span>
											{#if h.scores?.cashflow}
												<span class="mp__hood-heat"
													><ScoreMeter
														score={h.scores.cashflow}
														name="Cash flow"
														label="{h.name} cash flow score"
													/></span
												>
											{/if}
											<span class="mp__hood-facts">
												{[
													isNum(h.metrics?.median_rent) &&
														`${fmt.rent(h.metrics.median_rent)} rent`,
													isNum(h.metrics?.price_to_rent) &&
														`price to rent ${fmt.ratio(h.metrics.price_to_rent)}`,
													isNum(h.metrics?.rent_growth_1y) &&
														`${fmt.signedPct(h.metrics.rent_growth_1y)} rent, 1 yr`,
													isNum(h.metrics?.median_home_age) &&
														`homes ${Math.round(h.metrics.median_home_age)} yrs old`
												]
													.filter(Boolean)
													.join(' · ')}
											</span>
										</a>
									</li>
								{/each}
							</ul>
							{#if !showAllHoods && hoods.length > HOOD_PAGE}
								<Button variant="outline" size="compact" onclick={() => (showAllHoods = true)}>
									Show all {hoods.length} zip codes
								</Button>
							{/if}
							<p class="mp__muted">
								Neighborhoods are zip codes, named for the nearest town or city. Zip-code numbers
								are Census 5-year averages, so they move more slowly than the market’s.
							</p>
						{:else}
							<p class="mp__muted">Neighborhood research for {market.name} is coming soon.</p>
						{/if}
					</section>
				{/if}

				<SourceLine sources={market.sources ?? []} asOf={market.as_of} />
			</MarketGate>
		{/if}
	</div>
</PageSheet>

<style>
	.mp {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.mp__crumbs,
	.mp__tier,
	.mp__muted {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.mp__after-list {
		margin-top: 1rem;
	}
	.mp__crumbs a,
	.mp__tier a {
		color: var(--rt-ink-2);
	}
	.mp__tier {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
		margin-top: -1rem;
	}
	.mp__section {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
	}
	.mp__pair {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
		gap: 1.5rem;
		width: 100%;
		align-items: start;
	}
	.mp__head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}
	.mp__employers {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.mp__employers li {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	.mp__employer {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}
	.mp__grid {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: 1rem;
	}
	.mp__hoods {
		list-style: none;
		margin: 0;
		padding: 0;
		border-top: 1px solid var(--rt-line);
	}
	.mp__hood {
		display: grid;
		grid-template-columns: minmax(8rem, 1fr) minmax(8rem, 12rem) minmax(0, 2fr);
		gap: 1rem;
		align-items: center;
		padding: var(--rt-space-4) 0.5rem;
		border-bottom: 1px solid var(--rt-line);
		color: var(--rt-ink);
		text-decoration: none;
	}
	@media (hover: hover) {
		.mp__hood:hover {
			background: var(--rt-motion-tint);
		}
	}
	.mp__hood-name {
		font-weight: var(--rt-title-weight);
	}
	.mp__hood-facts {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	@media (max-width: 767px) {
		.mp__hood {
			grid-template-columns: 1fr;
			gap: var(--rt-space-2);
		}
	}
</style>
