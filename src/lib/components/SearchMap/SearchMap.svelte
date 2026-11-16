<script>
	/**
	 * RealTalk SearchMap — the mobile search/map screen: search input + filter button over
	 * the real-world ImmersiveMap (flat to start; tilt it into 3D buildings with two
	 * fingers, a right-drag or the tilt button), house pins (one can carry a price-cut
	 * callout), and a bottom sheet with a horizontal listing carousel.
	 *
	 * pins: [{ x, y (0–100, across the area), callout?, calloutDirection?: 'up' | 'down' }]
	 *       or [{ lat, lon, … }] to place a pin at a real coordinate
	 * center: { lat, lon } the area is laid around
	 * variant: 'mobile' (default — rounded card, bottom sheet carousel) | 'desktop' (full
	 *          bleed, no radius; search + filters top left with the listings card under
	 *          them, map controls on the right, the info-view legend top center). Same convention as
	 *          PricingModal / SettingsList / SpacesRoom — the caller picks the variant.
	 * infoViews: [{ id, label, values: number[][] (rows of 0–1 over the search area),
	 *              ramp: [cssLow, cssHigh], low, high, source, look?, rampName?, stations? }]
	 *              — the layers button opens a picker; choosing one turns the city white and
	 *              paints that metric (an "info view"), with a legend chip and its source line
	 *              (rule 03). How it's painted:
	 *              look: 'haze' (default — uncertain data) a soft blurred color field on the
	 *                    ground, under the streets and buildings;
	 *                    'buildings' (certain data) the 3D buildings and roads in the area
	 *                    take the value's color, city-builder style — no ground field.
	 *              rampName: 'heat' | 'teal-red' | 'haze-red' — a named info-view ramp
	 *                    (ImmersiveMap/infoRamps.js); overrides `ramp`, and the legend shows
	 *                    all its stops. A haze uses its first and last stops.
	 *              stations: 'police' — those stations as glowing dots over the view.
	 * activeInfoView: bindable id of the info view on screen, or null for the normal map.
	 * detail: optional snippet (desktop only). When given, it takes the homes panel's place
	 *         — e.g. a ListingDetail variant="desktop" for the selected home — so the map
	 *         and the highlighted pin stay in view. Omit it to show the homes list again.
	 * tools: optional snippet (desktop only) — artboard 07's Map tools (a MapTools: layers +
	 *        comparison). When given, the control stack's top button is Compare instead of
	 *        layers; pressing it toggles `toolsOpen`, and while open the snippet takes the
	 *        homes panel's place (it wins over `detail`) with the map still on screen. Layer
	 *        choice then lives in the tools (bind activeInfoView to the MapTools' activeLayer).
	 * toolsOpen: bindable — whether the tools are showing.
	 * Desktop legend: artboard 07's top-center card (MapLegendChip variant="card") between the
	 *        left column and the controls; its × turns the info view off.
	 */
	import Icon from '../Icon/Icon.svelte';
	import Input from '../Input/Input.svelte';
	import SearchMapListingCard from './SearchMapListingCard.svelte';
	import ImmersiveMap from '../ImmersiveMap/ImmersiveMap.svelte';
	import MapPin from '../ImmersiveMap/MapPin.svelte';
	import MapControls from '../MapComparison/MapControls.svelte';
	import MapLegendChip from '../MapComparison/MapLegendChip.svelte';
	import { areaField, placeInArea, zoomToFit } from '../ImmersiveMap/overlays.js';
	import { infoRamp } from '../ImmersiveMap/infoRamps.js';

	let {
		searchValue = $bindable(''),
		placeholder = 'Search location',
		onfilter,
		pins = [], // [{ x, y (0-100), callout?, calloutDirection? }]
		homesCount = 0,
		listings = [],
		center = { lat: 33.4152, lon: -111.8315 },
		selectedPin = $bindable(null),
		onpinclick,
		onlistingclick,
		variant = 'mobile',
		infoViews = [],
		activeInfoView = $bindable(null),
		detail,
		tools,
		toolsOpen = $bindable(false)
	} = $props();

	let isDesktop = $derived(variant === 'desktop');
	// Desktop with Map tools: Compare replaces the layers button.
	let hasTools = $derived(isDesktop && !!tools);

	let layersOpen = $state(false);
	let info = $derived(infoViews.find((v) => v.id === activeInfoView) ?? null);

	/** A view's ramp stops: its named info-view ramp, else its [low, high] token pair. */
	const stopsOf = (view) => infoRamp(view?.rampName) ?? view?.ramp ?? null;
	const swatchOf = (view) => {
		const stops = stopsOf(view);
		return stops?.length ? `linear-gradient(135deg, ${stops.join(', ')})` : 'var(--rt-wash)';
	};
	let infoStops = $derived(stopsOf(info));
	let look = $derived(info?.look === 'buildings' ? 'buildings' : 'haze');

	// The metric grid covers the same area the pins are laid across.
	// Certain data: the buildings and roads in the area carry the color.
	let coloring = $derived(
		look === 'buildings' && info?.values?.length
			? {
					values: info.values,
					center,
					spanMeters: areaMeters,
					ramp: info.rampName ?? info.ramp,
					buildings: true,
					roads: true
				}
			: null
	);
	let stations = $derived(info?.stations ? { kind: info.stations } : null);

	// Uncertain data: a soft field on the ground.
	let overlays = $derived.by(() => {
		if (!info?.values?.length || look === 'buildings') return [];
		const rows = info.values.length;
		const cols = info.values[0].length;
		const field = areaField({
			center,
			rows,
			cols,
			cellMeters: areaMeters / cols,
			value: (r, c) => info.values[r][c]
		});
		// On the ground: under the roads, so streets and buildings stay white on top.
		const ramp = info.rampName && infoStops?.length ? [infoStops[0], infoStops.at(-1)] : info.ramp;
		return [{ id: 'info-view', type: 'area', field, ramp, opacity: 0.85, beneath: 'roads' }];
	});

	function chooseInfoView(id) {
		activeInfoView = id;
		layersOpen = false;
	}

	let map = $state();
	let bearing = $state(0);
	let pitched = $state(false);

	// x/y pins (0–100) spread across an area this many meters wide around `center`.
	const areaMeters = 9000;
	const startCamera = $derived({ ...center, zoom: zoomToFit(center.lat, areaMeters, variant === 'desktop' ? 760 : 380), bearing: 0, pitch: 0 });

	let markers = $derived(
		pins.map((pin, i) => {
			const at = pin.lat !== undefined ? { lat: pin.lat, lon: pin.lon } : placeInArea(center, areaMeters, pin.x, pin.y);
			return { id: i, ...at, pin };
		})
	);
</script>

<div class="rt-search-map rt-search-map--{variant}">
	<div class="rt-search-map__canvas">
		<ImmersiveMap
			bind:this={map}
			label={info ? `Homes for sale, map colored by ${info.label.toLowerCase()}` : 'Homes for sale on the map'}
			camera={startCamera}
			{markers}
			{overlays}
			{coloring}
			{stations}
			infoView={!!info}
			oncamerachange={(p) => {
				bearing = p.bearing;
				pitched = p.pitch > 0.1;
			}}
		>
			{#snippet marker(m)}
				{@const i = m.id}
				<MapPin
					variant="house"
					selected={selectedPin === i}
					ariaLabel={m.pin.callout ? `View home, ${m.pin.callout}` : 'View home'}
					onclick={() => {
						selectedPin = i;
						onpinclick?.(i);
					}}
				/>
				{#if m.pin.callout}
					<MapPin
						label={m.pin.callout}
						direction={m.pin.calloutDirection}
						selected={selectedPin === i}
						lift={18}
						ariaLabel={`View home, ${m.pin.callout}${m.pin.calloutDirection === 'down' ? ', price cut' : ''}`}
						onclick={() => {
							selectedPin = i;
							onpinclick?.(i);
						}}
					/>
				{/if}
			{/snippet}
		</ImmersiveMap>
	</div>

	<div class="rt-search-map__bar">
		<div class="rt-search-map__input"><Input kind="search" {placeholder} bind:value={searchValue} /></div>
		<button type="button" class="rt-search-map__filter" onclick={onfilter} aria-label="Filters">
			<Icon name="sliders" size={20} />
		</button>
	</div>

	<div class="rt-search-map__controls">
		<MapControls
			oncompare={hasTools ? () => (toolsOpen = !toolsOpen) : undefined}
			compareOpen={hasTools && toolsOpen}
			onlayers={!hasTools && infoViews.length ? () => (layersOpen = !layersOpen) : undefined}
			onzoomin={() => map?.zoomIn()}
			onzoomout={() => map?.zoomOut()}
			ontilt={() => map?.toggleTilt()}
			oncompass={() => map?.resetNorth()}
			{bearing}
			{pitched}
		/>

		{#if layersOpen && !hasTools}
			<div class="rt-search-map__layers" role="radiogroup" aria-label="Map layers">
				<p class="rt-search-map__layers-title">Info view</p>
				{#each [{ id: null, label: 'Standard map' }, ...infoViews] as view (view.id ?? 'standard')}
					<button
						type="button"
						role="radio"
						aria-checked={activeInfoView === view.id}
						class="rt-search-map__layer"
						class:rt-search-map__layer--on={activeInfoView === view.id}
						onclick={() => chooseInfoView(view.id)}
					>
						<span class="rt-search-map__swatch" style:background={swatchOf(view)}></span>
						{view.label}
					</button>
				{/each}
			</div>
		{/if}
	</div>

	{#snippet legend()}
		{#if info}
			<div class="rt-search-map__legend">
				<MapLegendChip
					label={info.label}
					low={info.low}
					high={info.high}
					stops={infoStops ?? undefined}
				/>
				{#if info.source}<p class="rt-search-map__source">Sources · {info.source}</p>{/if}
			</div>
		{/if}
	{/snippet}

	{#if variant === 'desktop'}
		{#if info}
			<div class="rt-search-map__legend-slot">
				<MapLegendChip
					variant="card"
					label={info.label}
					unit={info.unit ?? ''}
					low={info.low}
					high={info.high}
					stops={infoStops ?? undefined}
					source={info.source ?? ''}
					sourceHref={info.sourceUrl ?? ''}
					closeLabel="Hide {info.label.toLowerCase()} on the map"
					onclose={() => (activeInfoView = null)}
				/>
			</div>
		{/if}
		{#if hasTools && toolsOpen}
			<div class="rt-search-map__tools">
				{@render tools()}
			</div>
		{:else if detail}
			<section class="rt-search-map__panel rt-search-map__panel--detail" aria-label="Home details">
				{@render detail()}
			</section>
		{:else}
			<section class="rt-search-map__panel" aria-label="Homes in this area">
				<p class="rt-search-map__panel-title">{homesCount.toLocaleString()} homes in this area</p>
				<div class="rt-search-map__list">
					{#each listings as listing, i (i)}
						<SearchMapListingCard
							{...listing}
							layout="row"
							selected={selectedPin === i}
							onclick={() => {
								selectedPin = i;
								onlistingclick?.(i);
							}}
						/>
					{/each}
				</div>
			</section>
		{/if}
	{:else}
		<div class="rt-search-map__sheet">
			{@render legend()}
			<div class="rt-search-map__handle"></div>
			<p class="rt-search-map__count">{homesCount.toLocaleString()} homes in this area</p>
			<div class="rt-search-map__carousel">
				{#each listings as listing, i (i)}
					<SearchMapListingCard {...listing} onclick={() => onlistingclick?.(i)} />
				{/each}
			</div>
		</div>
	{/if}
</div>

<style>
	.rt-search-map {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 32rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
		font-family: var(--rt-font-family);
	}

	.rt-search-map__bar {
		position: absolute;
		top: 1rem;
		left: 1rem;
		right: 1rem;
		z-index: 3;
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.rt-search-map__input {
		flex: 1;
	}
	.rt-search-map__input :global(.rt-input__field) {
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-search-map__filter {
		width: 3rem;
		height: 3rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--rt-radius-pill);
		border: none;
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
		cursor: pointer;
	}

	.rt-search-map__controls {
		position: absolute;
		top: 5rem;
		right: 1rem;
		z-index: 3;
	}

	.rt-search-map__canvas {
		position: absolute;
		inset: 0;
	}

	.rt-search-map__sheet {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 3;
		padding: 0.75rem 1.25rem 1.25rem;
		border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
	}

	.rt-search-map__handle {
		width: 2.5rem;
		height: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		margin: 0 auto 0.75rem;
	}

	.rt-search-map__count {
		margin: 0 0 0.75rem;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-search-map__carousel {
		display: flex;
		gap: 0.75rem;
		overflow-x: auto;
	}

	/* Layers picker — a small card beside the control stack. */
	.rt-search-map__layers {
		position: absolute;
		top: 0;
		right: calc(100% + 0.75rem);
		width: 13rem;
		padding: 0.5rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-search-map__layers-title {
		margin: 0.25rem 0.5rem 0.375rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-search-map__layer {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		width: 100%;
		padding: 0.5rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: transparent;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-align: left;
		cursor: pointer;
		transition: background-color 0.15s ease;
	}
	.rt-search-map__layer:hover,
	.rt-search-map__layer--on {
		background: var(--rt-wash);
	}
	.rt-search-map__layer--on {
		font-weight: 600;
	}
	.rt-search-map__layer:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.rt-search-map__swatch {
		width: 1.25rem;
		height: 1.25rem;
		flex-shrink: 0;
		border-radius: var(--rt-radius-pill);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}

	/* Legend — floats just above the sheet on mobile, bottom left on desktop. */
	.rt-search-map__legend {
		position: absolute;
		left: 1rem;
		bottom: calc(100% + 0.75rem);
		z-index: 3;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.25rem;
	}
	.rt-search-map__source {
		margin: 0;
		padding: 0.125rem 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	/* Desktop — full bleed map. Left column: search + filters, then the homes card (or Map
	   tools) under it. Right edge: the control stack. Top center: the info-view legend. */
	.rt-search-map--desktop {
		border-radius: 0;
		min-height: 0;
	}
	.rt-search-map--desktop .rt-search-map__bar {
		top: 1.5rem;
		left: 1.5rem;
		right: auto;
		width: 22rem;
	}
	.rt-search-map--desktop .rt-search-map__controls {
		top: 1.5rem;
		right: 1.5rem;
	}

	/* Desktop legend — centered in the space between the left column and the controls. */
	.rt-search-map__legend-slot {
		position: absolute;
		top: 1.5rem;
		left: calc(1.5rem + 22rem + 1rem);
		right: calc(1.5rem + 2.75rem + 1rem);
		z-index: 3;
		display: flex;
		justify-content: center;
		pointer-events: none;
	}
	.rt-search-map__legend-slot > :global(*) {
		pointer-events: auto;
		max-width: 100%;
		box-sizing: border-box;
	}

	/* Map tools — the left column under the search bar, down to the bottom edge. */
	.rt-search-map__tools {
		position: absolute;
		top: 5.5rem;
		left: 1.5rem;
		bottom: 1.5rem;
		z-index: 3;
		width: 22rem;
		display: flex;
		flex-direction: column;
		min-height: 0;
	}

	.rt-search-map__panel {
		position: absolute;
		top: 5.5rem;
		left: 1.5rem;
		z-index: 3;
		width: 22rem;
		max-height: calc(100% - 7rem);
		display: flex;
		flex-direction: column;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		overflow: hidden;
	}
	/* Showing one home: a wider card that runs the height of the map. */
	.rt-search-map__panel--detail {
		width: 26rem;
		height: calc(100% - 7rem);
	}

	.rt-search-map__panel-title {
		margin: 0;
		padding: 1rem 1.25rem 0.75rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink);
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-search-map__list {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 0.5rem;
		overflow-y: auto;
		overscroll-behavior: contain;
	}
</style>
