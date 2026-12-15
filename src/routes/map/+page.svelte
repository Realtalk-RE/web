<script>
	import SearchMap from '#lib/components/SearchMap/SearchMap.svelte';
	import MarketResearch from '#lib/learn/markets/MarketResearch.svelte';
	import MapTools from '#lib/components/MapTools/MapTools.svelte';
	import FilterSheet from '#lib/components/FilterSheet/FilterSheet.svelte';
	import ListingDetail from '#lib/components/ListingDetail/ListingDetail.svelte';
	import DealCalc from '#lib/calculators/DealCalc.svelte';
	import AddPropertyForm from '#lib/components/AddPropertyForm/AddPropertyForm.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { pinPrice } from '#lib/listings/pinPrice.js';
	import {
		createListing,
		getListing,
		lookupProperty,
		uploadListingPhoto,
		listInfoViews,
		listListings,
		loadViewportInfoViews
	} from '#lib/listings/data.js';
	import {
		markets,
		allMarkets,
		compareMarkets,
		compareSource,
		listProfiles
	} from '#lib/market/markets.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { untrack } from 'svelte';
	import { userPlace } from '#lib/place.svelte.js';
	import { describeVisit } from '#lib/home/recent.svelte.js';
	import { useClerkContext } from 'svelte-clerk';
	import { wishlist } from '#lib/wishlist/wishlist.svelte.js';

	const viewport = viewportVariant();
	const ctx = useClerkContext();

	const priceMin = 250000;
	const priceMax = 650000;

	let searchValue = $state('');
	let listings = $state([]);
	let filterOpen = $state(false);
	let selectedIndex = $state(null);

	let priceLow = $state(priceMin);
	let priceHigh = $state(priceMax);
	let selectedStrategy = $state('');

	let infoViews = $state([]);
	let activeInfoView = $state(null);

	const DEFAULT_START_CENTER = { lat: 33.4152, lon: -111.8315 };
	const requestedMarket = markets.find((m) => m.code === page.url.searchParams.get('market'));
	const home = requestedMarket?.code ?? 'PHX';
	const START_CENTER = requestedMarket?.center ?? DEFAULT_START_CENTER;
	const START_SPAN = 16000;
	const SPAN_BUCKETS = [8000, 16000, 32000, 64000, 128000, 200000];
	const MAX_FIELD_SPAN = SPAN_BUCKETS.at(-1);
	const FIELD_PAD = 1.5;
	const FIELD_RELOAD_MS = 400;
	const METERS_PER_DEGREE_LAT = 110540;
	const METERS_PER_DEGREE_LON_AT_EQUATOR = 111320;

	let areaTimer;
	let areaSearch = 0;
	let fieldTimer;
	let fieldAbort;
	let fieldRequest = 0;
	let fieldPatch = null;
	let lastBounds = null;
	let searchMap = $state();
	let notice = $state('');
	let pausedView = null;

	const activeViewLabel = () => infoViews.find((v) => v.id === activeInfoView)?.label ?? 'map';

	const perDegreeLon = (lat) => METERS_PER_DEGREE_LON_AT_EQUATOR * Math.cos((lat * Math.PI) / 180);

	function patchAround(center, span) {
		const halfLat = span / 2 / METERS_PER_DEGREE_LAT;
		const halfLon = span / 2 / perDegreeLon(center.lat);
		return {
			center,
			span,
			south: center.lat - halfLat,
			north: center.lat + halfLat,
			west: center.lon - halfLon,
			east: center.lon + halfLon
		};
	}

	function fieldTargetFor(bounds) {
		const lat = (bounds.north + bounds.south) / 2;
		const lon = (bounds.east + bounds.west) / 2;
		const lonMeters = perDegreeLon(lat);
		const need =
			Math.max(
				(bounds.east - bounds.west) * lonMeters,
				(bounds.north - bounds.south) * METERS_PER_DEGREE_LAT
			) * FIELD_PAD;
		const span = SPAN_BUCKETS.find((bucket) => bucket >= need);
		if (!span) return null;
		const stepLat = span / 4 / METERS_PER_DEGREE_LAT;
		const stepLon = span / 4 / lonMeters;
		return {
			center: {
				lat: Math.round(lat / stepLat) * stepLat,
				lon: Math.round(lon / stepLon) * stepLon
			},
			span
		};
	}

	function patchCovers(patch, bounds) {
		return (
			!!patch &&
			bounds.south >= patch.south &&
			bounds.north <= patch.north &&
			bounds.west >= patch.west &&
			bounds.east <= patch.east
		);
	}

	function loadField(target, { fallbackToMarket = false } = {}) {
		fieldAbort?.abort();
		fieldAbort = new AbortController();
		const request = ++fieldRequest;
		loadViewportInfoViews({ ...target.center, spanMeters: target.span }, fieldAbort.signal).then(
			async (views) => {
				if (request !== fieldRequest) return;
				if (!views.length && fallbackToMarket) {
					infoViews = await listInfoViews();
					return;
				}
				fieldPatch = patchAround(target.center, target.span);
				infoViews = views;
			},
			() => {}
		);
	}

	function pauseOverlay() {
		const label = activeViewLabel().toLowerCase();
		pausedView = activeInfoView;
		activeInfoView = null;
		notice = `The ${label} overlay is off: this far out it can't show real detail. Zoom in to bring it back.`;
	}

	function resumeOverlay() {
		activeInfoView = pausedView;
		pausedView = null;
		notice = '';
	}

	function zoomInToOverlay() {
		notice = `Zoomed in so the ${activeViewLabel().toLowerCase()} overlay is visible.`;
		searchMap?.flyToSpan(MAX_FIELD_SPAN / FIELD_PAD);
	}

	function onFieldAreaChange(bounds) {
		lastBounds = bounds;
		const target = fieldTargetFor(bounds);
		if (pausedView !== null) {
			if (target) resumeOverlay();
			else return;
		}
		if (activeInfoView === null) return;
		if (!target) {
			pauseOverlay();
			return;
		}
		if (patchCovers(fieldPatch, bounds) && fieldPatch.span === target.span) return;
		clearTimeout(fieldTimer);
		fieldTimer = setTimeout(() => loadField(target), FIELD_RELOAD_MS);
	}

	$effect(() => {
		if (activeInfoView === null || !lastBounds) return;
		untrack(() => {
			pausedView = null;
			if (fieldTargetFor(lastBounds)) onFieldAreaChange(lastBounds);
			else zoomInToOverlay();
		});
	});

	function searchArea(bounds) {
		const bbox = [bounds.west, bounds.south, bounds.east, bounds.north]
			.map((v) => v.toFixed(4))
			.join(',');
		const search = ++areaSearch;
		listListings(nearestMarket(bounds).code, bbox).then((loaded) => {
			if (search !== areaSearch) return;
			listings = loaded;
			selectedIndex = null;
		});
	}

	function nearestMarket(bounds) {
		const lat = (bounds.north + bounds.south) / 2;
		const lon = (bounds.east + bounds.west) / 2;
		const gap = (m) => (m.center.lat - lat) ** 2 + (m.center.lon - lon) ** 2;
		return markets.reduce((best, m) => (gap(m) < gap(best) ? m : best));
	}

	let mapMarket = $state(requestedMarket ?? markets.find((m) => m.code === home));

	$effect(() => {
		const market = mapMarket;
		const title = selectedListing?.title ?? `Near ${market.place}`;
		describeVisit('/map', { title, href: `/map?market=${market.code}` });
	});

	function onAreaChange(bounds) {
		if (!bounds) return;
		mapMarket = nearestMarket(bounds);
		onFieldAreaChange(bounds);
		clearTimeout(areaTimer);
		areaTimer = setTimeout(() => searchArea(bounds), 450);
	}

	$effect(() => {
		if (!userPlace.place && userPlace.status === 'idle') userPlace.request();
	});

	$effect(() => {
		listListings(home).then((loaded) => (listings = loaded));
		loadField({ center: START_CENTER, span: START_SPAN }, { fallbackToMarket: true });
		return () => {
			clearTimeout(areaTimer);
			clearTimeout(fieldTimer);
			fieldAbort?.abort();
		};
	});

	let pins = $derived(
		listings.map((listing) => ({
			x: listing.x,
			y: listing.y,
			callout: pinPrice(listing.price),
			calloutDirection: listing.priceCut ? 'down' : undefined
		}))
	);

	let selectedListing = $derived(selectedIndex === null ? null : listings[selectedIndex]);
	let isDesktop = $derived(viewport.variant === 'desktop');

	$effect(() => {
		if (!ctx.isLoaded) return;
		if (ctx.auth?.userId) wishlist.load();
		else wishlist.reset();
	});

	async function setSaved(listing, saved) {
		if (!ctx.auth?.userId) {
			goto('/auth');
			return;
		}
		await wishlist.set(mapMarket.code, listing, saved);
		notice = wishlist.error;
	}

	/** "Run my numbers": the cash-flow calculator with this home's price and rent filled in. */
	async function runNumbers(listing) {
		// A third-party home's rent estimate is fetched on demand (see getListing).
		const rent = listing.rent ?? (await getListing(listing.id))?.rent;
		const params = new URLSearchParams({ price: String(listing.price) });
		if (rent) params.set('rent', String(rent));
		goto(`/analyze/cash-flow?${params}`);
	}

	// Map tools (canvas artboard 07): the map's Compare button opens one column on the left
	// with what to map (the info views) and what to compare (cities or homes). Desktop only.
	// ?compare=<code> is the market Phoenix is compared with, so a comparison can be linked:
	// it opens the tools on the Compare card, and the URL follows the chosen city.
	const others = markets.filter((m) => m.code !== home);
	const linkedCity = (() => {
		const code = page.url.searchParams.get('compare');
		return others.some((m) => m.code === code) ? code : null;
	})();

	let toolsOpen = $state(!!linkedCity);
	let toolsStage = $state(linkedCity ? 'compare' : 'metric');
	let compareLevel = $state('city');
	let cityOther = $state(linkedCity);
	let homeOther = $state(null);

	// The tools only exist on desktop; a ?compare link opened on a phone shows the plain map.
	let toolsShown = $derived(toolsOpen && isDesktop);

	let layers = $derived(
		infoViews.map((v) => ({ id: v.id, label: v.label, icon: v.icon ?? 'layers' }))
	);
	const levels = [
		{ id: 'city', label: 'City', icon: 'map', noun: 'city' },
		{ id: 'property', label: 'Property', icon: 'home', noun: 'home' }
	];

	// One layer is always on while the tools are open: the first, if none was picked.
	$effect(() => {
		const count = infoViews.length;
		if (!toolsShown || !count) return;
		untrack(() => {
			if (!activeInfoView && pausedView === null) activeInfoView = infoViews[0].id;
		});
	});

	// Market numbers, from /api/v1/markets; asked for once, when the tools first open.
	// A failed load returns {} and must not re-trigger this effect.
	let profiles = $state({});
	let profilesRequested = false;
	$effect(() => {
		if (!toolsShown || profilesRequested) return;
		profilesRequested = true;
		listProfiles().then((p) => (profiles = p));
	});

	// The URL carries the city comparison while the tools are open.
	$effect(() => {
		const want = toolsShown ? cityOther : null;
		untrack(() => {
			if ((page.url.searchParams.get('compare') ?? null) === want) return;
			const url = new URL(page.url);
			if (want) url.searchParams.set('compare', want);
			else url.searchParams.delete('compare');
			goto(url, { replace: true, reset: false });
		});
	});

	const money = (n) => `$${Math.round(n).toLocaleString('en-US')}`;
	/** Bars scale to the larger of the two; a row only shows when both sides have the number. */
	function row(label, a, b, fmt) {
		if (typeof a !== 'number' || typeof b !== 'number') return null;
		const max = Math.max(a, b) || 1;
		return {
			label,
			thisValue: fmt(a),
			otherValue: fmt(b),
			thisPercent: Math.round((a / max) * 100),
			otherPercent: Math.round((b / max) * 100)
		};
	}
	const homeName = (l) =>
		[money(l.price), l.specs?.split(' · ').at(-1)].filter(Boolean).join(' · ');
	const perSqFt = (l) => (l.squareFeet ? l.price / l.squareFeet : undefined);

	// "This home" is the one picked on the map, else the first in the list.
	let thisHome = $derived(selectedListing ?? listings[0] ?? null);
	let otherHome = $derived(
		listings.find((l) => l.id === homeOther && l.id !== thisHome?.id) ?? null
	);

	let compare = $derived.by(() => {
		if (compareLevel === 'property') {
			const a = thisHome;
			const b = otherHome;
			const rows =
				a && b
					? [
							row('Price', a.price, b.price, money),
							row('Original price', a.originalPrice, b.originalPrice, money),
							row('Est. rent', a.rent, b.rent, (v) => `${money(v)}/mo`),
							row('Price per sq ft', perSqFt(a), perSqFt(b), money),
							row('Days listed', a.daysListed, b.daysListed, String)
						].filter(Boolean)
					: [];
			const sites = [...new Set([a, b].map((l) => l?.listingSite).filter(Boolean))];
			return {
				thisName: a ? homeName(a) : '',
				options: listings
					.filter((l) => l !== a)
					.map((l) => ({ id: l.id, name: homeName(l), note: l.specs })),
				otherId: b?.id ?? null,
				rows,
				source: rows.length ? `Listed on ${sites.join(', ') || 'the listing sites'}` : '',
				emptyText: !listings.length
					? 'No homes to compare yet.'
					: b
						? 'These two homes share no numbers to compare yet.'
						: 'Pick a home to compare with.'
			};
		}
		const a = profiles[home];
		const b = cityOther ? profiles[cityOther] : null;
		const rows = compareMarkets(a, b);
		return {
			thisName: markets.find((m) => m.code === home)?.name ?? home,
			options: others.map((m) => ({
				id: m.code,
				name: m.name,
				note:
					typeof profiles[m.code]?.median_price === 'number'
						? `Median price ${money(profiles[m.code].median_price)}`
						: ''
			})),
			otherId: cityOther,
			rows,
			source: rows.length ? `Sources · ${compareSource(a, b)}` : '',
			emptyText: !cityOther
				? 'Pick a city to compare with.'
				: !a || !b
					? 'No market numbers to compare yet.'
					: 'These two cities share no numbers to compare yet.'
		};
	});

	function pickOther(id) {
		if (compareLevel === 'property') homeOther = id;
		else cityOther = id;
	}

	let listOpen = $state(false);
	let mapEl = $state();

	$effect(() => {
		if (!mapEl) return;
		const measure = () =>
			mapEl.style.setProperty(
				'--map-top',
				`${mapEl.getBoundingClientRect().top + window.scrollY}px`
			);
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(document.documentElement);
		window.addEventListener('resize', measure);
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', measure);
		};
	});

	function startListing() {
		if (!ctx.auth?.userId) {
			goto('/auth?next=/map');
			return;
		}
		listOpen = true;
	}

	async function saveListing(draft) {
		const market = nearestMarket({
			north: draft.latitude,
			south: draft.latitude,
			east: draft.longitude,
			west: draft.longitude
		});
		await createListing({ ...draft, market: draft.market || market.code });
		listOpen = false;
		if (lastBounds) searchArea(lastBounds);
		notify('Your home is on the map.');
	}

	function clearFilters() {
		priceLow = priceMin;
		priceHigh = priceMax;
		selectedStrategy = '';
	}
</script>

<svelte:head><title>Map · RealTalk</title></svelte:head>

{#snippet listingDetail(listing, detailVariant)}
	<ListingDetail
		variant={detailVariant}
		bind:isFavorite={() => wishlist.has(listing.id), (saved) => setSaved(listing, saved)}
		images={listing.photos ?? []}
		title={listing.title}
		specs={listing.specs}
		stats={listing.stats}
		postedByName={listing.postedByName}
		postedByMeta={listing.postedByMeta}
		postedByAvatarSrc={listing.postedByAvatarSrc}
		postedByVerified={listing.postedByVerified}
		verifiedCaption={listing.verifiedCaption}
		originalPrice={listing.originalPrice}
		price={listing.price}
		cutLabel={listing.cutLabel ?? ''}
		onback={() => (selectedIndex = null)}
		oncta={() => runNumbers(listing)}
	>
		{#snippet extra()}
			<DealCalc property={listing} />
		{/snippet}
	</ListingDetail>
{/snippet}

{#snippet desktopDetail()}
	{@render listingDetail(selectedListing, 'desktop')}
{/snippet}

{#snippet listHomeButton()}
	<Button variant="primary" onclick={startListing}><Icon name="plus" size={18} />List a home</Button
	>
{/snippet}

{#snippet filterSheet()}
	<FilterSheet
		variant={viewport.variant}
		{priceMin}
		{priceMax}
		bind:priceLow
		bind:priceHigh
		strategies={[
			{
				id: 'cashflow',
				icon: 'trend-up',
				title: 'Cash flow',
				subtitle: 'Rent covers every cost'
			},
			{
				id: 'appreciation',
				icon: 'poll',
				title: 'Appreciation',
				subtitle: 'Bet on the market rising'
			},
			{
				id: 'fixrefi',
				icon: 'wrench',
				title: 'Fix and refinance',
				subtitle: 'Buy, rehab, pull cash out'
			}
		]}
		bind:selectedStrategy
		homesCount={listings.length}
		onclose={() => (filterOpen = false)}
		onclearall={clearFilters}
		onshowhomes={() => (filterOpen = false)}
	/>
{/snippet}

{#snippet mapTools()}
	<MapTools
		{layers}
		bind:activeLayer={activeInfoView}
		bind:stage={toolsStage}
		{levels}
		bind:level={compareLevel}
		thisName={compare.thisName}
		options={compare.options}
		otherId={compare.otherId}
		onotherchange={pickOther}
		rows={compare.rows}
		source={compare.source}
		emptyText={compare.emptyText}
		layersEmptyText="No map layers for Phoenix yet."
		onclose={() => (toolsOpen = false)}
	/>
{/snippet}

<Sheet bind:open={listOpen} label="List a home" closeLabel="Close">
	{#if listOpen}
		<AddPropertyForm
			onlookup={lookupProperty}
			onuploadphoto={uploadListingPhoto}
			onsave={saveListing}
			oncancel={() => (listOpen = false)}
		/>
	{/if}
</Sheet>

<main class="map" bind:this={mapEl} class:map--full={isDesktop || !selectedListing}>
	{#if selectedListing && !isDesktop}
		{@render listingDetail(selectedListing, 'mobile')}
	{:else}
		<div class="map__stage">
			<div class="map__canvas">
				<SearchMap
					bind:this={searchMap}
					center={START_CENTER}
					{notice}
					onnoticeclose={() => (notice = '')}
					bind:searchValue
					placeholder="Search Phoenix, Mesa, Gilbert…"
					{pins}
					homesCount={listings.length}
					{listings}
					onfilter={() => (filterOpen = true)}
					bind:selectedPin={selectedIndex}
					onpinclick={(i) => (selectedIndex = i)}
					onlistingclick={(i) => (selectedIndex = i)}
					metros={allMarkets}
					onmetroclick={(metro) => goto(`/markets/${metro.code}`)}
					onareachange={onAreaChange}
					variant={viewport.variant}
					{infoViews}
					bind:activeInfoView
					detail={selectedListing ? desktopDetail : undefined}
					listFooter={isDesktop ? listHomeButton : undefined}
					tools={mapTools}
					bind:toolsOpen
				/>
				<a class="map__research" href="#research">
					<Icon name="chart" size={18} />
					Research markets
					<Icon name="chevron-down" size={16} />
				</a>
			</div>
		</div>
		{#if !isDesktop}
			<div class="map__list">
				{@render listHomeButton()}
			</div>
		{/if}
		{#if filterOpen}
			<div class="map__scrim"></div>
			<div class="map__filter-overlay">
				{@render filterSheet()}
			</div>
		{/if}
		<div class="map__peek-placeholder" aria-hidden="true"></div>
		<section id="research" class="map__more" aria-label="Research markets">
			<MarketResearch />
		</section>
	{/if}
</main>

<style>
	:global(.app-shell__content:has(> .map)) {
		max-width: none;
	}
	.map {
		--map-masthead-height: 7.75rem;
		--map-peek-height: 4rem;
		position: relative;
		width: 100%;
		box-sizing: border-box;
	}
	.map__canvas {
		position: relative;
		height: calc(100dvh - var(--map-top, 8rem) - var(--map-peek-height));
		overflow: hidden;
		isolation: isolate;
	}

	.map__stage {
		position: relative;
	}

	/* Market research, under the map: scroll down from the map to reach it. */
	.map__more {
		max-width: 100rem;
		margin: 0 auto;
		padding: var(--rt-space-7) var(--rt-gutter) var(--rt-space-8);
		box-sizing: border-box;
		scroll-margin-top: var(--map-masthead-height);
	}
	:global(html:has(#research)) {
		scroll-behavior: smooth;
	}
	@media (prefers-reduced-motion: reduce) {
		:global(html:has(#research)) {
			scroll-behavior: auto;
		}
	}

	/* Link to the market research tool, floating over the map on larger screens. */
	.map__research {
		position: absolute;
		left: 50%;
		bottom: var(--rt-space-5);
		transform: translateX(-50%);
		z-index: 5;
		display: none;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2) var(--rt-space-4);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		font-weight: var(--rt-title-weight);
		text-decoration: none;
		box-shadow: 0 4px 16px rgba(11, 18, 32, 0.18);
	}
	.map__research:hover {
		color: var(--rt-blue-text);
	}
	.map__research:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: 2px;
	}
	@media (min-width: 768px) {
		.map__research {
			display: inline-flex;
		}
	}

	.map__peek-placeholder {
		height: var(--map-peek-height);
	}

	@media (min-width: 768px) {
		.map--full .map__peek-placeholder {
			display: none;
		}
		.map--full .map__canvas {
			height: calc(100dvh - var(--map-top, var(--map-masthead-height)));
			min-height: 30rem;
		}
	}
	.map__list {
		position: absolute;
		left: 50%;
		bottom: calc(var(--app-bottom-space, 0px) + var(--map-peek-height) + var(--rt-space-4));
		transform: translateX(-50%);
		z-index: calc(var(--rt-z-raised) + 4);
	}
	@media (min-width: 768px) {
		.map__list {
			bottom: var(--rt-space-6);
		}
	}
	.map__scrim {
		position: fixed;
		inset: 0;
		background: var(--rt-ink);
		opacity: 0.4;
		z-index: calc(var(--rt-z-overlay) - 1);
	}
	.map__filter-overlay {
		position: fixed;
		inset: 0;
		display: flex;
		align-items: flex-end;
		justify-content: center;
		z-index: var(--rt-z-overlay);
	}

	@media (min-width: 768px) {
		.map--full .map__scrim,
		.map--full .map__filter-overlay {
			position: absolute;
		}
		.map--full .map__scrim {
			z-index: calc(var(--rt-z-raised) + 8);
		}
		.map--full .map__filter-overlay {
			z-index: calc(var(--rt-z-raised) + 9);
			align-items: center;
			padding: var(--rt-space-6);
		}
	}
</style>
