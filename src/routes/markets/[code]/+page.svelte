<script>
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import MarketHero from '#lib/components/MarketHero/MarketHero.svelte';
	import TimelineDay from '#lib/components/TimelineDay/TimelineDay.svelte';
	import TimelineEvent from '#lib/components/TimelineEvent/TimelineEvent.svelte';
	import ImmersiveMap from '#lib/components/ImmersiveMap/ImmersiveMap.svelte';
	import MapPin from '#lib/components/ImmersiveMap/MapPin.svelte';
	import { zoomToFit } from '#lib/components/ImmersiveMap/overlays.js';
	import { keyFigures, figuresSource } from '#lib/market/figures.js';
	import { getMarketTrend } from '#lib/market/data.js';
	import { getProfile } from '#lib/market/markets.js';
	import {
		FILTERS,
		applyFilter,
		filterCounts,
		groupByDay,
		localTimeLabel,
		marketActivity
	} from '#lib/market/activity.js';
	import { isSubscribed, toggleSubscription } from '#lib/market/subscriptions.svelte.js';

	const MAP_SPAN_METERS = 24000;
	const MAP_WIDTH_PX = 320;
	const CLOCK_TICK_MS = 15000;

	let { data } = $props();
	const market = $derived(data.market);

	let profile = $state(null);
	let trend = $state(null);
	let trendLoaded = $state(false);
	let events = $state([]);
	let activityLoaded = $state(false);
	let query = $state('');
	let searching = $state(false);
	let now = $state(new Date());

	const filter = $derived(
		FILTERS.some((f) => f.id === page.url.searchParams.get('show'))
			? page.url.searchParams.get('show')
			: 'all'
	);
	const subscribed = $derived(isSubscribed(market.code));
	const visible = $derived(applyFilter(events, filter, query));
	const counts = $derived(filterCounts(events));
	const days = $derived(groupByDay(visible, market.timeZone, now));
	const pins = $derived(events.filter((e) => e.pin).map((e) => e.pin));
	const figures = $derived(keyFigures(profile));
	const source = $derived(figuresSource([profile]));
	const camera = $derived({
		...market.center,
		zoom: zoomToFit(market.center.lat, MAP_SPAN_METERS, MAP_WIDTH_PX),
		bearing: 0,
		pitch: 0
	});

	$effect(() => {
		const timer = setInterval(() => (now = new Date()), CLOCK_TICK_MS);
		return () => clearInterval(timer);
	});

	$effect(() => {
		const code = market.code;
		profile = null;
		trend = null;
		trendLoaded = false;
		events = [];
		activityLoaded = false;
		query = '';
		searching = false;
		getProfile(code).then((p) => code === market.code && (profile = p));
		getMarketTrend(code).then((t) => {
			if (code !== market.code) return;
			trend = t;
			trendLoaded = true;
		});
		marketActivity(market).then((found) => {
			if (code !== market.code) return;
			events = found;
			activityLoaded = true;
		});
	});

	function chooseFilter(id) {
		const url = new URL(page.url);
		if (id === 'all') url.searchParams.delete('show');
		else url.searchParams.set('show', id);
		goto(url, { replaceState: true, keepFocus: true, noScroll: true });
	}
</script>

<svelte:head><title>{market.name} · Markets · RealTalk</title></svelte:head>

<MarketHero
	name={market.name}
	localTime={localTimeLabel(market.timeZone, now)}
	description={profile?.plain ?? `Homes for sale, deal polls and rent figures in ${market.place}.`}
>
	{#snippet backdrop()}<img class="market__cover" src={market.cover} alt="" />{/snippet}
	{#snippet mark()}<img src={market.icon} alt="" width="36" height="36" />{/snippet}
	{#snippet action()}
		<Button
			variant={subscribed ? 'outline' : 'primary'}
			onclick={() => toggleSubscription(market.code)}
		>
			{subscribed ? 'Subscribed' : 'Subscribe'}
		</Button>
	{/snippet}
</MarketHero>

<div class="market">
	<nav class="market__switch" aria-label="Markets">
		{#each FILTERS as f (f.id)}
			<Button
				variant={filter === f.id ? 'secondary' : 'outline'}
				size="small"
				onclick={() => chooseFilter(f.id)}
			>
				{f.label}{#if activityLoaded}<span class="market__count">{counts[f.id]}</span>{/if}
			</Button>
		{/each}
	</nav>

	<div class="market__columns">
		<section class="market__events" aria-label="Events">
			<header class="market__events-head">
				<h2 class="market__title">Events</h2>
				<div class="market__tools">
					<Button variant="tertiary" size="small" href="/properties/single-family">
						<Icon name="plus" size={16} />Submit home
					</Button>
					<Button
						variant="tertiary"
						size="small"
						shape="circle"
						aria-label="Search this market"
						onclick={() => (searching = !searching)}
					>
						<Icon name="search" size={16} />
					</Button>
				</div>
			</header>

			{#if searching}
				<Input kind="search" placeholder="Search {market.name}" bind:value={query} />
			{/if}

			{#if !activityLoaded}
				<Skeleton kind="block" height="12rem" label="Loading {market.name} activity" />
			{:else if !days.length}
				<p class="market__meta">
					{query ? 'Nothing matches that search.' : `No activity in ${market.place} right now.`}
				</p>
			{:else}
				<div class="market__timeline">
					{#each days as day (day.key)}
						<TimelineDay label={day.label} sub={day.sub}>
							{#each day.events as event (event.id)}
								<TimelineEvent
									time={event.time}
									title={event.title}
									host={event.host}
									hostIcon={event.hostIcon}
									place={event.place}
									image={event.image}
									imageAlt={event.imageAlt}
									status={event.status}
									people={event.people}
									href={event.href || undefined}
								/>
							{/each}
						</TimelineDay>
					{/each}
				</div>
			{/if}
		</section>

		<aside class="market__side" aria-label="About {market.name}">
			<span class="market__avatar"><img src={market.icon} alt="" width="32" height="32" /></span>
			<h2 class="market__title">{market.name}</h2>
			<p class="market__blurb">
				New homes for sale and deal polls in {market.place}, plus its rent and price figures.
			</p>
			<Button
				variant={subscribed ? 'outline' : 'primary'}
				onclick={() => toggleSubscription(market.code)}
			>
				{subscribed ? 'Subscribed' : 'Subscribe'}
			</Button>

			<div class="market__map" role="region" aria-label="{market.name} map">
				<ImmersiveMap {camera} markers={pins} globe={false} label="{market.name} homes for sale">
					{#snippet marker(m)}<MapPin label={m.label} direction={m.cut ? 'down' : undefined} />{/snippet}
				</ImmersiveMap>
			</div>

			{#if figures.length}
				<StatStrip size="body" stats={figures} />
				{#if source.sources.length}
					<p class="market__meta">
						Source ·
						{#each source.sources as s, i (s.name)}
							{#if i > 0}{', '}{/if}{#if s.href}<a href={s.href} target="_blank" rel="noopener">{s.name}</a>{:else}{s.name}{/if}
						{/each}
						{#if source.asOf}· {source.asOf}{/if}
					</p>
				{/if}
			{/if}
			<Button variant="outline" href="/map?market={market.code}">See homes on the map</Button>
		</aside>
	</div>

	<section class="market__trend" aria-label="Rent trend">
		{#if trend}
			<TrendChart
				title={trend.title}
				value={trend.value}
				change={trend.change}
				up={trend.up}
				points={trend.points}
				min={trend.min}
				max={trend.max}
				yTicks={trend.yTicks}
				xTicks={trend.xTicks}
				label={trend.label}
				tips={trend.tips}
			/>
			<p class="market__meta">
				Source · <a href={trend.sourceHref} target="_blank" rel="noopener">{trend.source}</a>
			</p>
		{:else if trendLoaded}
			<p class="market__meta">Rent data for {market.name} isn’t available right now.</p>
		{:else}
			<Skeleton kind="block" height="12rem" label="Loading rent data" />
		{/if}
	</section>
</div>

<style>
	.market__cover {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.market {
		display: flex;
		flex-direction: column;
		gap: 2rem;
		box-sizing: border-box;
		max-width: 64rem;
		margin: 0 auto;
		padding: 1rem 1.25rem 4rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.market__switch {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.market__count {
		margin-left: 0.5rem;
		color: var(--rt-ink-2);
	}
	.market__columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 20rem;
		gap: 3rem;
		align-items: start;
	}
	.market__events,
	.market__side,
	.market__trend {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-width: 0;
	}
	.market__side {
		position: sticky;
		top: 5rem;
		align-items: stretch;
	}
	.market__events-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.market__tools {
		display: flex;
		gap: 0.5rem;
	}
	.market__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.market__timeline {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}
	.market__avatar {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		align-self: flex-start;
		width: 3.5rem;
		height: 3.5rem;
		border-radius: 50%;
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
	}
	.market__blurb {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.market__map {
		position: relative;
		aspect-ratio: 1;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.market__meta {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.market__meta a {
		color: var(--rt-blue-text);
	}
	@media (max-width: 60rem) {
		.market__columns {
			grid-template-columns: minmax(0, 1fr);
			gap: 2rem;
		}
		.market__side {
			position: static;
		}
	}
</style>
