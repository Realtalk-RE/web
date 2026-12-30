<script>
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import StoryRow from '#lib/components/StoryRow/StoryRow.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import HomeCard from '#lib/components/HomeCard/HomeCard.svelte';
	import RelatedLinks from '#lib/components/RelatedLinks/RelatedLinks.svelte';
	import { relatedLinks } from '#lib/related.js';
	import MarketHero from '#lib/components/MarketHero/MarketHero.svelte';
	import Landmark from '#lib/components/Landmark/Landmark.svelte';
	import ImmersiveMap from '#lib/components/ImmersiveMap/ImmersiveMap.svelte';
	import MapPin from '#lib/components/ImmersiveMap/MapPin.svelte';
	import { homeSaves } from '#lib/wishlist/homeSaves.svelte.js';
	import ListingVote from '#lib/listings/ListingVote.svelte';
	import { zoomToFit } from '#lib/components/ImmersiveMap/overlays.js';
	import { keyFigures, figuresSource } from '#lib/market/figures.js';
	import { getMarketTrend } from '#lib/market/data.js';
	import { getProfile, photoSrc } from '#lib/market/markets.js';
	import { activity, localTimeLabel, marketFeed } from '#lib/market/feed.js';
	import { neighbouringMarkets } from '#lib/places/neighbours.js';
	import { placeLinks } from '#lib/places/links.js';
	import { isSubscribed, toggleSubscription } from '#lib/market/subscriptions.svelte.js';

	const MAP_SPAN_METERS = 24000;
	const MAP_WIDTH_PX = 320;
	let mapActive = $state(false);
	const CLOCK_TICK_MS = 15000;

	let { data } = $props();
	const saves = homeSaves();
	const market = $derived(data.market);

	let profile = $state(null);
	let trend = $state(null);
	let feed = $state({ stories: [], homes: [], pins: [], priceCuts: 0, homeCount: 0 });
	let feedLoaded = $state(false);
	let now = $state(new Date());

	const related = $derived(relatedLinks({ kind: 'market', market }));
	const neighbours = $derived(neighbouringMarkets(market).map((p) => placeLinks(p).storefront));
	const subscribed = $derived(isSubscribed(market.code));
	const figures = $derived(keyFigures(profile));
	const source = $derived(figuresSource([profile]));
	const charts = $derived(
		[
			trend && { id: 'rent-trend', trend },
			figures.length && { id: 'figures', figures, source }
		].filter(Boolean)
	);
	const items = $derived(activity(feed.stories, feed.homes, charts));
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
		feedLoaded = false;
		getProfile(code).then((p) => code === market.code && (profile = p));
		getMarketTrend(code).then((t) => {
			if (code !== market.code) return;
			trend = t;
		});
		marketFeed(market).then((found) => {
			if (code !== market.code) return;
			feed = found;
			feedLoaded = true;
		});
	});
</script>

<svelte:window
	onpointerdown={(e) => mapActive && !e.target.closest?.('.market__map') && (mapActive = false)}
/>

<Seo
	title="{market.name} real estate market"
	description="Prices, rents and what it takes to cash flow in {market.name}."
/>

{#snippet photoCredit()}
	Photo by <a href={market.photo.creditUrl} target="_blank" rel="noopener">{market.photo.credit}</a>
	on
	<a href={market.photo.sourceUrl} target="_blank" rel="noopener"
		>{market.photo.source ?? 'Unsplash'}</a
	>{#if market.photo.license}
		· {market.photo.license}{/if}
{/snippet}

<MarketHero
	eyebrow="What's happening in"
	credit={market.photo ? photoCredit : undefined}
	name={market.name}
	localTime={localTimeLabel(market.timeZone, now)}
	description={profile?.plain ?? `Stories, homes for sale and charts for ${market.place}.`}
>
	{#snippet backdrop()}
		{#if market.photo}
			<img class="market__cover" src={photoSrc(market)} alt="" fetchpriority="high" />
		{:else}
			<span class="market__cover market__cover--plain"></span>
		{/if}
	{/snippet}
	{#snippet mark()}
		<Landmark name={market.landmark} size={20} />
	{/snippet}
	{#snippet action()}
		<Button
			variant={subscribed ? 'outline' : 'primary'}
			onclick={() => toggleSubscription(market.code)}
		>
			{subscribed ? 'Subscribed' : 'Subscribe'}
		</Button>
		<Button
			variant="ghost"
			shape="circle"
			href="/map?market={market.code}"
			aria-label="See {market.name} homes on the map"
		>
			<Icon name="map" size={20} />
		</Button>
	{/snippet}
</MarketHero>

<div class="market">
	<div class="market__columns">
		<div class="market__main">
			<h2 class="market__heading">Activity</h2>
			{#if !feedLoaded && !items.length}
				<SkeletonGroup label="Loading {market.name}">
					<div class="market__feed">
						<article class="market__chart">
							<TrendChart title="{market.name} median rent" loading />
							<p class="market__meta"><Skeleton width="12rem" /></p>
						</article>
						{#each { length: 2 }, i (i)}<StoryRow loading />{/each}
						<div class="market__cell">
							<HomeCard loading>
								{#snippet vote()}<ListingVote market={market.code} listing={{ id: '' }} />{/snippet}
							</HomeCard>
						</div>
					</div>
				</SkeletonGroup>
			{:else}
				<section class="market__feed" aria-label="{market.name} activity">
					{#if !items.length}
						<p class="market__meta">Nothing in {market.name} yet.</p>
					{/if}
					{#each items as item (item.kind + item.id)}
						{#if item.kind === 'chart'}
							<article class="market__chart">
								{#if item.trend}
									<TrendChart
										title={item.trend.title}
										value={item.trend.value}
										change={item.trend.change}
										up={item.trend.up}
										points={item.trend.points}
										min={item.trend.min}
										max={item.trend.max}
										yTicks={item.trend.yTicks}
										xTicks={item.trend.xTicks}
										label={item.trend.label}
										tips={item.trend.tips}
									/>
									<p class="market__meta">
										Source · <a href={item.trend.sourceHref} target="_blank" rel="noopener"
											>{item.trend.source}</a
										>
									</p>
								{:else}
									<StatStrip size="body" stats={item.figures} />
									{#if item.source.sources.length}
										<p class="market__meta">
											Source ·
											{#each item.source.sources as s, i (s.name)}
												{i > 0 ? ', ' : ''}{#if s.href}<a
														href={s.href}
														target="_blank"
														rel="noopener">{s.name}</a
													>{:else}{s.name}{/if}
											{/each}
											{#if item.source.asOf}· {item.source.asOf}{/if}
										</p>
									{/if}
								{/if}
							</article>
						{:else if item.kind === 'story'}
							<StoryRow
								href={item.story.href}
								title={item.story.headline}
								dek={item.story.dek}
								meta={[item.story.outlet, item.story.time].filter(Boolean).join(' · ')}
								image={item.story.image}
								imageAlt={item.story.imageAlt}
							/>
						{:else}
							<div class="market__cell">
								<HomeCard
									{...item.card}
									saved={saves.has(item.card.id)}
									onsave={(saved) => saves.set(market.code, item.listing, saved)}
								>
									{#snippet vote()}<ListingVote
											market={market.code}
											listing={item.listing}
										/>{/snippet}
								</HomeCard>
							</div>
						{/if}
					{/each}
				</section>
			{/if}
		</div>

		<aside class="market__side" aria-label="About {market.name}">
			<div class="market__about">
				<span class="market__avatar">
					<Landmark name={market.landmark} size={18} />
				</span>
				<h2 class="market__title">{market.name}</h2>
				<p class="market__blurb">
					Stories, homes for sale and charts for {market.place}.
					{#if feedLoaded}{feed.homeCount} homes for sale, {feed.priceCuts} with a price cut.{/if}
				</p>
				<Button
					variant={subscribed ? 'outline' : 'primary'}
					onclick={() => toggleSubscription(market.code)}
				>
					{subscribed ? 'Subscribed' : 'Subscribe'}
				</Button>
			</div>
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
			<div
				class="market__map"
				class:market__map--active={mapActive}
				role="region"
				aria-label="{market.name} map"
				onclick={() => (mapActive = true)}
				onpointerleave={(e) => e.pointerType === 'mouse' && (mapActive = false)}
			>
				<ImmersiveMap
					{camera}
					markers={feed.pins}
					globe={false}
					label="{market.name} homes for sale"
				>
					{#snippet marker(m)}<MapPin
							label={m.label}
							direction={m.cut ? 'down' : undefined}
						/>{/snippet}
				</ImmersiveMap>
			</div>
			<Button variant="outline" href="/map?market={market.code}">See homes on the map</Button>
			<RelatedLinks links={related.filter((l) => !l.href.startsWith('/map'))} />
			<RelatedLinks links={neighbours} title="Other markets" />
		</aside>
	</div>
</div>

<style>
	.market__cover {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.market__cover--plain {
		background: var(--rt-cta);
	}
	.market {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		box-sizing: border-box;
		width: 100%;
		max-width: var(--rt-width-wide);
		margin: 0 auto;
		padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-8);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.market__main {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.market__heading {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.market__columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 20rem;
		gap: var(--rt-space-7);
		align-items: start;
	}
	.market__feed,
	.market__side,
	.market__about,
	.market__chart {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.market__feed {
		gap: 0;
		overflow: hidden;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.market__feed > :global(*) {
		border-bottom: 1px solid var(--rt-line);
	}
	.market__feed > :global(*:last-child) {
		border-bottom: 0;
	}
	.market__feed > :global(.rt-story-row:last-child) {
		border-bottom: 0;
	}
	.market__chart,
	.market__cell {
		padding: var(--rt-space-5);
	}
	.market__feed > .market__meta,
	.market__feed > :global(.rt-story-row) {
		padding: var(--rt-space-5);
	}
	.market__side {
		position: sticky;
		top: 5rem;
		align-items: stretch;
	}
	.market__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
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
	.market__map > :global(*) {
		pointer-events: none;
	}
	.market__map--active > :global(*) {
		pointer-events: auto;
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
	@media (max-width: 1023px) {
		.market__columns {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--rt-space-6);
		}
		.market__side {
			position: static;
		}
		.market__about {
			display: none;
		}
		.market__side > :global(.rt-button) {
			align-self: flex-start;
		}
	}
	@media (max-width: 767px) {
		.market__feed {
			border: 0;
			border-radius: 0;
		}
		.market__chart,
		.market__cell,
		.market__feed > .market__meta {
			padding-inline: 0;
		}
		.market__feed > :global(.rt-story-row) {
			padding: var(--rt-space-5) 0;
		}
		.market__side {
			display: none;
		}
	}
</style>
