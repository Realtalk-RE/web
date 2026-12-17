<script>
	import Icon from '../Icon/Icon.svelte';
	import Input from '../Input/Input.svelte';
	import SearchMapListingCard from './SearchMapListingCard.svelte';
	import ImmersiveMap from '../ImmersiveMap/ImmersiveMap.svelte';
	import MapPin from '../ImmersiveMap/MapPin.svelte';
	import MapControls from '../MapComparison/MapControls.svelte';
	import MapLegendChip from '../MapComparison/MapLegendChip.svelte';
	import Toast from '../Toast/Toast.svelte';
	import { areaField, circlePolygon, placeInArea, zoomToFit } from '../ImmersiveMap/overlays.js';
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
		metros = [],
		onmetroclick,
		onareachange,
		variant = 'mobile',
		infoViews = [],
		activeInfoView = $bindable(null),
		detail,
		listFooter,
		tools,
		toolsOpen = $bindable(false),
		filter,
		notice = '',
		onnoticeclose,
		target = null,
		targetPanel,
		onmapclick,
		results = [],
		onselectresult
	} = $props();

	let isDesktop = $derived(variant === 'desktop');
	// Desktop with Map tools: Compare replaces the layers button.
	let hasTools = $derived(isDesktop && !!tools);

	let layersOpen = $state(false);
	let info = $derived(infoViews.find((v) => v.id === activeInfoView) ?? null);

	/** A view's ramp stops: its named info-view ramp, else its [low, high] token pair. */
	const stopsOf = (view) => infoRamp(view?.rampName) ?? view?.ramp ?? null;
	let infoStops = $derived(stopsOf(info));
	let look = $derived(info?.look === 'buildings' ? 'buildings' : 'haze');

	// The metric grid covers the same area the pins are laid across.
	// Certain data: the buildings and roads in the area carry the color.
	let coloring = $derived(
		look === 'buildings' && info?.values?.length
			? {
					values: info.values,
					center: info.center ?? center,
					spanMeters: info.spanMeters ?? areaMeters,
					ramp: info.rampName ?? info.ramp,
					buildings: true,
					roads: true
				}
			: null
	);
	let stations = $derived(info?.stations ? { kind: info.stations } : null);

	// Uncertain data: a soft field on the ground.
	let targetOverlays = $derived(
		target
			? (() => {
					const ring = circlePolygon(target.center, target.radiusMeters);
					return [
						{ id: 'target-fill', type: 'fill', data: { type: 'FeatureCollection', features: [ring] }, paint: () => 'var(--rt-map-ramp-end)', opacity: 0.14 },
						{ id: 'target-line', type: 'line', data: { type: 'FeatureCollection', features: [ring] }, paint: () => 'var(--rt-ink)', opacity: 0.9 }
					];
				})()
			: []
	);

	let overlays = $derived([...fieldOverlays, ...targetOverlays]);
	let fieldOverlays = $derived.by(() => {
		if (!info?.values?.length) return [];
		const rows = info.values.length;
		const cols = info.values[0].length;
		const field = areaField({
			center: info.center ?? center,
			rows,
			cols,
			cellMeters: (info.spanMeters ?? areaMeters) / cols,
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

	const SHEET_SNAPS = ['collapsed', 'peek', 'full'];
	const SHEET_TOP_GAP = 80;
	const SHEET_TAP_SLOP = 6;
	const SHEET_FLICK_SPEED = 0.5;
	const SHEET_COLLAPSED_PAD = 16;
	const SHEET_BOTTOM_PAD = 20;

	let snap = $state('peek');
	let dragHeight = $state(null);
	let heights = $state({ collapsed: 0, peek: 0, full: 0 });
	let stageHeight = $state(0);
	let sheetEl = $state();
	let headEl = $state();
	let carouselEl = $state();
	let drag = null;

	let sheetHeight = $derived(dragHeight ?? (heights[snap] || undefined));
	let full = $derived(snap === 'full');

	function measureSheet() {
		if (!sheetEl || !headEl || !carouselEl) return;
		heights.collapsed = headEl.offsetTop + headEl.offsetHeight + SHEET_COLLAPSED_PAD;
		if (snap === 'peek' && dragHeight === null) {
			heights.peek = headEl.offsetTop + headEl.offsetHeight + carouselEl.offsetHeight + SHEET_BOTTOM_PAD;
		}
		heights.full = Math.max(heights.collapsed, stageHeight - SHEET_TOP_GAP);
	}

	$effect(() => {
		stageHeight;
		listings.length;
		measureSheet();
	});

	function nearestSnap(height) {
		return SHEET_SNAPS.reduce((best, name) =>
			Math.abs(heights[name] - height) < Math.abs(heights[best] - height) ? name : best
		);
	}

	function toggleSheet() {
		snap = snap === 'peek' ? 'collapsed' : 'peek';
	}

	function startDrag(event) {
		if (event.button > 0) return;
		drag = {
			y: event.clientY,
			height: sheetEl.offsetHeight,
			from: snap,
			lastY: event.clientY,
			lastT: event.timeStamp,
			velocity: 0,
			moved: false
		};
		event.currentTarget.setPointerCapture(event.pointerId);
	}

	function moveDrag(event) {
		if (!drag) return;
		const dy = event.clientY - drag.y;
		if (Math.abs(dy) > SHEET_TAP_SLOP) drag.moved = true;
		if (!drag.moved) return;
		const dt = event.timeStamp - drag.lastT;
		if (dt > 0) drag.velocity = (event.clientY - drag.lastY) / dt;
		drag.lastY = event.clientY;
		drag.lastT = event.timeStamp;
		dragHeight = Math.min(heights.full, Math.max(heights.collapsed, drag.height - dy));
	}

	function endDrag() {
		if (!drag) return;
		const { moved, velocity, from } = drag;
		drag = null;
		if (!moved) {
			toggleSheet();
			return;
		}
		if (Math.abs(velocity) > SHEET_FLICK_SPEED) {
			const step = velocity < 0 ? 1 : -1;
			const index = Math.min(SHEET_SNAPS.length - 1, Math.max(0, SHEET_SNAPS.indexOf(from) + step));
			snap = SHEET_SNAPS[index];
		} else {
			snap = nearestSnap(dragHeight);
		}
		dragHeight = null;
	}

	// x/y pins (0–100) spread across an area this many meters wide around `center`.
	const areaMeters = 9000;
	const startCamera = $derived({ ...center, zoom: zoomToFit(center.lat, areaMeters, variant === 'desktop' ? 760 : 380), bearing: 0, pitch: 0 });

	const overlayViewportPx = $derived(variant === 'desktop' ? 760 : 380);

	export function cameraCenter() {
		const here = map?.currentCameraPosition();
		return here ? { lat: here.lat, lon: here.lon } : null;
	}

	export function flyTo(place, spanMeters) {
		map?.fly({ lat: place.lat, lon: place.lon, zoom: zoomToFit(place.lat, spanMeters, overlayViewportPx), bearing: 0, pitch: 0 });
	}

	let typed = $derived(searchValue.trim());
	let listShown = $derived(typed.length >= 2);

	function choose(result) {
		onselectresult?.(result);
	}

	function submitSearch(event) {
		event.preventDefault();
		if (results[0]) choose(results[0]);
	}

	export function flyToSpan(spanMeters) {
		const here = map?.currentCameraPosition() ?? startCamera;
		map?.fly({ ...here, zoom: zoomToFit(here.lat, spanMeters, overlayViewportPx) });
	}

	const METRO_HIDE_ZOOM = 10;
	const METRO_LABEL_ZOOM = 5;
	let zoomLevel = $state(null);
	let metrosShown = $derived((zoomLevel ?? startCamera.zoom) < METRO_HIDE_ZOOM);
	let metrosLabeled = $derived((zoomLevel ?? startCamera.zoom) >= METRO_LABEL_ZOOM);

	let markers = $derived([
		...pins.map((pin, i) => {
			const at = pin.lat !== undefined ? { lat: pin.lat, lon: pin.lon } : placeInArea(center, areaMeters, pin.x, pin.y);
			return { id: i, ...at, pin };
		}),
		...(metrosShown
			? metros.map((metro) => ({
					id: `metro:${metro.code}`,
					lat: metro.center.lat,
					lon: metro.center.lon,
					metro
				}))
			: [])
	]);
</script>

<div class="rt-search-map rt-search-map--{variant}" bind:clientHeight={stageHeight}>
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
			onmapclick={(hit) => onmapclick?.(hit)}
			oncamerachange={(p) => {
				bearing = p.bearing;
				pitched = p.pitch > 0.1;
				zoomLevel = map?.currentCameraPosition()?.zoom ?? zoomLevel;
				onareachange?.(map?.currentBounds() ?? null);
			}}
		>
			{#snippet marker(m)}
				{#if m.metro}
					<MapPin
						variant="metro"
						label={m.metro.name}
						labeled={metrosLabeled}
						glyph={m.metro.landmark}
						tone={m.metro.tone}
						ariaLabel={`Open ${m.metro.place ?? m.metro.name} market`}
						onclick={() => onmetroclick?.(m.metro)}
					/>
				{:else}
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
				{/if}
			{/snippet}
		</ImmersiveMap>
	</div>

	<div class="rt-search-map__notice">
		<Toast message={notice ?? ''} onclose={onnoticeclose} />
	</div>

	<div class="rt-search-map__bar">
		<form class="rt-search-map__input" onsubmit={submitSearch}>
			<Input kind="search" {placeholder} bind:value={searchValue} />
		</form>
		<button type="button" class="rt-search-map__filter" onclick={onfilter} aria-label="Filters">
			<Icon name="sliders" size={20} />
		</button>
	</div>

	{#if listShown}
		<ul class="rt-search-map__results" aria-label="Search results">
			{#each results as result (result.id)}
				<li>
					<button type="button" class="rt-search-map__hit" onclick={() => choose(result)}>
						<span class="rt-search-map__hit-name">{result.label}</span>
						{#if result.meta}<span class="rt-search-map__hit-meta">{result.meta}</span>{/if}
					</button>
				</li>
			{:else}
				<li class="rt-search-map__none">No place matches “{typed}”.</li>
			{/each}
		</ul>
	{/if}

	{#snippet layerPicker()}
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
						<Icon name={view.icon ?? 'map'} size={20} />
						{view.label}
					</button>
				{/each}
			</div>
		{/if}
	{/snippet}

	{#if isDesktop}
		<div class="rt-search-map__side">
			<div class="rt-search-map__actions">
				<MapControls
					part="actions"
					oncompare={hasTools ? () => (toolsOpen = !toolsOpen) : undefined}
					compareOpen={hasTools && toolsOpen}
					onlayers={!hasTools && infoViews.length ? () => (layersOpen = !layersOpen) : undefined}
				/>
				{@render layerPicker()}
			</div>
			{#if filter}
				{@render filter()}
			{/if}
			{#if hasTools && toolsOpen}
				{@render tools()}
			{/if}
			{#if target && targetPanel}
				{@render targetPanel()}
			{/if}
		</div>
		<div class="rt-search-map__view">
			<MapControls
				part="view"
				onzoomin={() => map?.zoomIn()}
				onzoomout={() => map?.zoomOut()}
				ontilt={() => map?.toggleTilt()}
				oncompass={() => map?.resetNorth()}
				{bearing}
				{pitched}
			/>
		</div>
	{:else}
		<div class="rt-search-map__controls">
			<MapControls
				onlayers={infoViews.length ? () => (layersOpen = !layersOpen) : undefined}
				onzoomin={() => map?.zoomIn()}
				onzoomout={() => map?.zoomOut()}
				ontilt={() => map?.toggleTilt()}
				oncompass={() => map?.resetNorth()}
				{bearing}
				{pitched}
			/>
			{@render layerPicker()}
		</div>
	{/if}

	{#snippet legend()}
		{#if info}
			<div class="rt-search-map__legend">
				<MapLegendChip
					variant="card"
					label={info.label}
					unit={info.unit ?? ''}
					low={info.low}
					high={info.high}
					stops={infoStops ?? undefined}
				/>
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
		{#if detail}
			<section class="rt-search-map__panel rt-search-map__panel--detail" aria-label="Home details">
				{@render detail()}
			</section>
		{:else}
			<section class="rt-search-map__panel" aria-label="Homes in this area">
				<p class="rt-search-map__panel-title">{homesCount.toLocaleString()} homes in this area</p>
				{#if listings.length}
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
				{/if}
				{#if listFooter}
					<div class="rt-search-map__list-footer">{@render listFooter()}</div>
				{/if}
			</section>
		{/if}
	{:else}
		{@render legend()}
		{#if target && targetPanel}
			<div class="rt-search-map__target">{@render targetPanel()}</div>
		{/if}
		<div
			class="rt-search-map__sheet"
			class:rt-search-map__sheet--dragging={dragHeight !== null}
			style:height={sheetHeight !== undefined ? `${sheetHeight}px` : undefined}
			bind:this={sheetEl}
		>
			<div
				class="rt-search-map__head"
				bind:this={headEl}
				onpointerdown={startDrag}
				onpointermove={moveDrag}
				onpointerup={endDrag}
				onpointercancel={endDrag}
			>
				<button
					type="button"
					class="rt-search-map__handle"
					aria-expanded={snap !== 'collapsed'}
					aria-label={snap === 'collapsed' ? 'Show homes' : 'Hide homes'}
					onclick={(event) => event.detail === 0 && toggleSheet()}
				></button>
				<p class="rt-search-map__count">{homesCount.toLocaleString()} homes in this area</p>
			</div>
			<div class="rt-search-map__carousel" class:rt-search-map__carousel--list={full} bind:this={carouselEl}>
				{#each listings as listing, i (i)}
					<SearchMapListingCard
						{...listing}
						layout={full ? 'row' : 'card'}
						onclick={() => onlistingclick?.(i)}
					/>
				{/each}
			</div>
		</div>
		{#if full}
			<button type="button" class="rt-search-map__map-button" onclick={() => (snap = 'peek')}>
				<Icon name="map" size={20} />
				Map
			</button>
		{/if}
	{/if}
</div>

<style>
	.rt-search-map__target {
		position: absolute;
		top: var(--rt-space-4);
		left: var(--rt-gutter);
		right: var(--rt-gutter);
		z-index: calc(var(--rt-z-raised) + 4);
	}

	.rt-search-map {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 32rem;
		border-radius: 0;
		overflow: hidden;
		font-family: var(--rt-font-family);
	}

	.rt-search-map__notice {
		position: absolute;
		z-index: calc(var(--rt-z-raised) + 3);
		left: var(--rt-gutter);
		right: var(--rt-gutter);
		bottom: 5rem;
		display: flex;
		justify-content: center;
		pointer-events: none;
	}
	.rt-search-map__notice > :global(*) {
		pointer-events: auto;
	}
	.rt-search-map--desktop .rt-search-map__notice {
		bottom: var(--rt-gutter);
		left: calc(var(--rt-gutter) + 22rem + var(--rt-space-4));
		right: calc(var(--rt-gutter) + 22rem + var(--rt-space-4));
	}

	.rt-search-map__bar {
		position: absolute;
		top: var(--rt-gutter);
		left: var(--rt-gutter);
		right: var(--rt-gutter);
		z-index: calc(var(--rt-z-raised) + 2);
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.rt-search-map__input {
		flex: 1;
		margin: 0;
	}
	.rt-search-map__results {
		position: absolute;
		top: calc(var(--rt-gutter) + 3rem + var(--rt-space-2));
		left: var(--rt-gutter);
		right: var(--rt-gutter);
		z-index: calc(var(--rt-z-raised) + 5);
		list-style: none;
		margin: 0;
		padding: 0;
		max-height: 50%;
		overflow-y: auto;
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-search-map__results li + li {
		border-top: 1px solid var(--rt-line);
	}
	.rt-search-map__hit {
		width: 100%;
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--rt-space-4);
		padding: var(--rt-space-3) var(--rt-space-4);
		border: none;
		background: none;
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-search-map__hit:hover {
			background: var(--rt-wash);
		}
	}
	.rt-search-map__hit-name {
		font-weight: var(--rt-title-weight);
	}
	.rt-search-map__hit-meta,
	.rt-search-map__none {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-search-map__none {
		padding: var(--rt-space-3) var(--rt-space-4);
	}
	.rt-search-map--desktop .rt-search-map__results {
		top: calc(var(--rt-gutter) + 3rem + var(--rt-space-2));
		left: var(--rt-gutter);
		right: auto;
		width: 22rem;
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
		top: calc(var(--rt-gutter) * 2 + 3rem);
		right: var(--rt-gutter);
		z-index: calc(var(--rt-z-raised) + 2);
	}

	.rt-search-map__canvas {
		position: absolute;
		inset: 0;
	}

	.rt-search-map__sheet {
		position: absolute;
		left: 0;
		right: 0;
		bottom: var(--rt-search-map-sheet-bottom, 0px);
		z-index: calc(var(--rt-z-raised) + 2);
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		overflow: hidden;
		padding: 0.75rem var(--rt-space-5) var(--rt-space-5);
		border-radius: var(--rt-search-map-sheet-radius, var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		transition: height var(--rt-motion) ease;
	}
	.rt-search-map__sheet--dragging {
		transition: none;
	}

	.rt-search-map__head {
		flex-shrink: 0;
		touch-action: none;
		cursor: grab;
		user-select: none;
	}

	.rt-search-map__handle {
		display: block;
		width: 2.5rem;
		height: 0.25rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		margin: 0 auto 0.75rem;
		cursor: inherit;
	}
	.rt-search-map__handle:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-search-map__map-button {
		position: absolute;
		z-index: calc(var(--rt-z-raised) + 3);
		left: 50%;
		bottom: calc(var(--rt-search-map-sheet-bottom, 0px) + 1.25rem);
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		gap: 0.5rem;
		height: 3rem;
		padding: 0 var(--rt-space-5);
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		font-weight: 600;
		cursor: pointer;
	}
	.rt-search-map__map-button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-search-map__sheet {
			transition: none;
		}
	}

	.rt-search-map__count {
		margin: 0 0 0.75rem;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-search-map__carousel {
		display: flex;
		flex-shrink: 0;
		gap: 0.75rem;
		overflow-x: auto;
	}
	.rt-search-map__carousel--list {
		flex: 1;
		flex-direction: column;
		gap: 0.25rem;
		min-height: 0;
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding-bottom: var(--rt-space-8);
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
		margin: 0.25rem 0.5rem var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-search-map__layer {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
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
		transition: background-color var(--rt-motion-press) ease;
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

	.rt-search-map__legend {
		position: absolute;
		top: calc(var(--rt-gutter) + 3rem + var(--rt-space-2));
		left: var(--rt-gutter);
		right: 4.5rem;
		z-index: calc(var(--rt-z-raised) + 2);
	}
	.rt-search-map__legend > :global(*) {
		width: 100%;
		box-sizing: border-box;
	}
	.rt-search-map__legend :global(.rt-map-legend-card) {
		gap: 0.75rem;
		padding-right: var(--rt-space-5);
	}
	.rt-search-map__legend :global(.rt-map-legend-card__scale) {
		flex: 1 1 auto;
		width: auto;
	}

	/* Desktop — full bleed map. Left column: search + filters, then the homes card (or Map
	   tools) under it. Right edge: the control stack. Top center: the info-view legend. */
	.rt-search-map--desktop {
		border-radius: 0;
		min-height: 0;
	}
	.rt-search-map--desktop .rt-search-map__bar {
		top: var(--rt-gutter);
		left: var(--rt-gutter);
		right: auto;
		width: 22rem;
	}

	/* Desktop legend — centered in the space between the left column and the controls. */
	.rt-search-map__legend-slot {
		position: absolute;
		top: var(--rt-gutter);
		left: calc(var(--rt-gutter) + 22rem + var(--rt-space-4));
		right: calc(var(--rt-gutter) + 22rem + var(--rt-space-4));
		z-index: calc(var(--rt-z-raised) + 2);
		display: flex;
		justify-content: center;
		pointer-events: none;
	}
	.rt-search-map__legend-slot > :global(*) {
		pointer-events: auto;
		max-width: 100%;
		box-sizing: border-box;
	}

	.rt-search-map__side {
		position: absolute;
		top: var(--rt-gutter);
		right: var(--rt-gutter);
		bottom: var(--rt-gutter);
		z-index: calc(var(--rt-z-raised) + 2);
		width: 22rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-height: 0;
		pointer-events: none;
	}
	.rt-search-map__side > :global(*) {
		pointer-events: auto;
	}
	.rt-search-map__actions {
		position: relative;
		align-self: flex-end;
	}
	.rt-search-map__view {
		position: absolute;
		right: var(--rt-gutter);
		bottom: var(--rt-gutter);
		z-index: calc(var(--rt-z-raised) + 3);
	}

	.rt-search-map__panel {
		position: absolute;
		top: calc(var(--rt-gutter) + 3rem + var(--rt-space-4));
		left: var(--rt-gutter);
		z-index: calc(var(--rt-z-raised) + 2);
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
	.rt-search-map__panel--detail {
		width: 26rem;
		height: calc(100% - 7rem);
	}

	.rt-search-map__panel-title {
		margin: 0;
		padding: 1rem var(--rt-space-5) 0.75rem;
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
		min-height: 0;
		padding: 0.5rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
	}
	.rt-search-map__list-footer {
		display: flex;
		flex-direction: column;
		flex-shrink: 0;
		padding: var(--rt-space-3);
		border-top: 1px solid var(--rt-line);
	}
</style>
