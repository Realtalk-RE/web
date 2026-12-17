<script>
	/**
	 * RealTalk ImmersiveMap — the map on the web: COET's map library (@coet/map, in
	 * ~/COET/Libraries/COETMap) painted with RealTalk's tokens. The whole planet from
	 * OpenStreetMap: a globe when zoomed out that flattens into a tilted 3D city with
	 * extruded buildings, terrain, fog and sky. Re-themes when the page flips light/dark.
	 *
	 * Drag to pan, scroll or pinch to zoom, right-drag / Ctrl-drag / two-finger drag to tilt
	 * and rotate.
	 *
	 * camera:   { lat, lon, zoom, bearing, pitch } (radians) — where it starts
	 * overlays: [{ id, type: 'extrusion' | 'fill' | 'line' | 'circle', data: GeoJSON,
	 *             paint: (feature) => CSS color, opacity? }] — painted with tokens here
	 *           or [{ id, type: 'area', field: areaField(…), ramp: [cssLow, cssHigh],
	 *             opacity?, beneath?: 'roads' | 'buildings' }] — a metric grid drawn as one
	 *             smooth, blurred color field on the ground (the info-view look)
	 * infoView: true turns the base map neutral — the page background (white in light mode, the
	 *           dark background in dark mode) — so only the data carries color; hillshade and
	 *           building shading stay, so the city keeps its shape
	 * markers:  [{ id, lat, lon }] — each drawn by the `marker` snippet over its place
	 * coloring: { values: number[][] (0–1, rows north→south, cols west→east), center: { lat, lon },
	 *             spanMeters, ramp: 'heat' | 'teal-red' | [css…], buildings? = true, roads? = true }
	 *           | null — the city-builder look for certain data: the 3D buildings and roads inside
	 *             the area take the ramp color of the value under them (ramps: ./infoRamps.js)
	 * stations: { kind: 'police' } | null — those stations as glowing dots (color: ./infoRamps.js)
	 *           Both need the engine's setInfoColoring / setStations; without them they do nothing.
	 */
	import { onMount, untrack } from 'svelte';
	import { infoRamp, stationColor } from './infoRamps.js';

	const MAP_MIN_ZOOM = 2.1;
	const MAP_MAX_ZOOM = 18;
	const MAP_WHEEL_ZOOM_RATE = 1 / 1800;
	const MAP_TRACKPAD_ZOOM_RATE = 1 / 450;

	let {
		camera = { lat: 33.4152, lon: -111.8315, zoom: 12, bearing: 0, pitch: 0 },
		overlays = [],
		markers = [],
		coloring = null,
		stations = null,
		zoomRange = [MAP_MIN_ZOOM, MAP_MAX_ZOOM],
		pitchRange,
		bounds,
		globe = true,
		infoView = false,
		terrain = true,
		buildings = true,
		interactive = true,
		label = 'Map',
		marker,
		children,
		oncamerachange,
		onmapclick,
		oninteraction,
		onready
	} = $props();

	// Every palette role is a token or a mix of two tokens (the ramp: maps and scores only).
	const PALETTE_CSS = {
		sky: 'var(--rt-screen)',
		horizon: 'var(--rt-line)',
		land: 'var(--rt-wash)',
		residential: 'color-mix(in srgb, var(--rt-line) 45%, var(--rt-wash))',
		park: 'color-mix(in srgb, var(--rt-up) 22%, var(--rt-wash))',
		water: 'color-mix(in srgb, var(--rt-map-ramp-end) 32%, var(--rt-wash))',
		waterLabel: 'color-mix(in srgb, var(--rt-map-ramp-end) 40%, var(--rt-ink-2))',
		shade: 'color-mix(in srgb, var(--rt-ink) 25%, var(--rt-wash))',
		paper: 'var(--rt-paper)',
		roadMajor: 'var(--rt-paper)',
		roadMinor: 'color-mix(in srgb, var(--rt-wash) 30%, var(--rt-paper))',
		casing: 'var(--rt-line)',
		boundary: 'var(--rt-ink-2)',
		building: 'color-mix(in srgb, var(--rt-map-ramp-end) 10%, var(--rt-paper))',
		label: 'var(--rt-ink-2)',
		labelStrong: 'var(--rt-ink)',
		halo: 'var(--rt-paper)'
	};

	// Info view: the city in neutrals, so the data is the only color. The ground is the page's
	// own background (Screen: white in light mode, zinc in dark), so the map sits flush with the
	// page; buildings are Paper (a step lighter in dark) so the city keeps its shape. Shade keeps
	// a little Ink so hills and building sides still read.
	const INFO_PALETTE_CSS = {
		...PALETTE_CSS,
		land: 'var(--rt-screen)',
		residential: 'var(--rt-screen)',
		park: 'color-mix(in srgb, var(--rt-wash) 60%, var(--rt-screen))',
		water: 'color-mix(in srgb, var(--rt-line) 70%, var(--rt-screen))',
		waterLabel: 'var(--rt-ink-2)',
		shade: 'color-mix(in srgb, var(--rt-ink) 18%, var(--rt-screen))',
		roadMajor: 'var(--rt-wash)',
		roadMinor: 'color-mix(in srgb, var(--rt-wash) 50%, var(--rt-screen))',
		casing: 'var(--rt-line)',
		building: 'var(--rt-paper)'
	};
	const INFO_SWITCH_SETTLE_MS = 260;

	let shown = $state.raw({ overlays, coloring, stations, infoView });
	const paletteCss = () => (shown.infoView ? INFO_PALETTE_CSS : PALETTE_CSS);

	let host = $state();
	// Every palette role resolves against this element, so the map follows the page's light or
	// dark theme — info views included.
	const paletteHost = () => host;
	let lib = null; // @coet/map, loaded in the browser only (MapLibre needs WebGL and a window)
	let map = $state(null);
	let failed = $state(false);
	let themeTick = $state(0);
	const markerEls = $state({});
	const handles = new Map();

	/** Bakes each overlay's token paint into its features as a color MapLibre can read. */
	function resolveOverlays(list) {
		if (!host || !lib) return [];
		const cache = new Map();
		const resolve = (css) => {
			if (!cache.has(css)) cache.set(css, lib.resolveCssPalette(paletteHost(), { c: css }).c);
			return cache.get(css);
		};
		return list.map((ov) => (ov.type === 'area' ? resolveArea(ov, resolve) : {
			id: ov.id,
			type: ov.type,
			opacity: ov.opacity,
			interactive: ov.interactive,
			data: {
				...ov.data,
				features: ov.data.features.map((f) => ({
					...f,
					properties: { ...f.properties, color: ov.paint ? resolve(ov.paint(f)) : undefined }
				}))
			}
		}));
	}

	// ── Area fields: a value grid → one blurred, token-colored texture ──────────────────
	const AREA_PX = 24; // texture pixels per grid cell
	const areaCache = new Map();

	function resolveArea(ov, resolve) {
		const [low, high] = (ov.ramp ?? ['var(--rt-map-ramp-start)', 'var(--rt-map-ramp-end)']).map(resolve);
		const key = JSON.stringify([ov.field.values, low, high]);
		let url = areaCache.get(key);
		if (!url) {
			url = paintArea(ov.field, low, high);
			if (areaCache.size > 12) areaCache.clear();
			areaCache.set(key, url);
		}
		return {
			id: ov.id,
			type: 'image',
			url,
			coordinates: ov.field.coordinates,
			opacity: ov.opacity ?? 0.8,
			beneath: ov.beneath ?? 'roads',
			interactive: false
		};
	}

	function paintArea(field, low, high) {
		const { values, pad } = field;
		const rows = values.length;
		const cols = values[0]?.length ?? 0;
		const w = cols + pad * 2;
		const h = rows + pad * 2;
		// 1 px per cell, padding left transparent so the field fades out at its edges.
		const tiny = document.createElement('canvas');
		tiny.width = w;
		tiny.height = h;
		const t = tiny.getContext('2d');
		for (let r = 0; r < rows; r++) {
			for (let c = 0; c < cols; c++) {
				t.fillStyle = lib.mixRgb(low, high, values[r][c]);
				t.fillRect(c + pad, r + pad, 1, 1);
			}
		}
		// Upscale with smoothing, then blur, so neighbouring cells melt into each other.
		const out = document.createElement('canvas');
		out.width = w * AREA_PX;
		out.height = h * AREA_PX;
		const o = out.getContext('2d');
		o.imageSmoothingEnabled = true;
		o.imageSmoothingQuality = 'high';
		const blur = AREA_PX * 0.7;
		if ('filter' in o) o.filter = `blur(${blur}px)`;
		o.drawImage(tiny, 0, 0, out.width, out.height);
		return out.toDataURL('image/png');
	}

	onMount(() => {
		let disposed = false;
		let cleanup = () => {};
		Promise.all([
			import('@coet/map'),
			import('maplibre-gl'),
			import('maplibre-gl/dist/maplibre-gl-worker.mjs?url')
		])
			.then(([mod, maplibre, worker]) => {
				if (disposed) return;
				maplibre.setWorkerUrl(worker.default);
				lib = mod;
				map = new mod.COETMap(host, {
					camera,
					palette: mod.resolveCssPalette(paletteHost(), paletteCss()),
					overlays: resolveOverlays(shown.overlays),
					zoomRange,
					pitchRange,
					bounds,
					globe,
					terrain,
					buildings,
					interactive,
					onCameraChange: (p) => oncamerachange?.(p),
					onInteraction: () => oninteraction?.(),
					onClick: (hit) => onmapclick?.(hit),
					onLoad: (m) => onready?.(m)
				});
				map.map.scrollZoom.setWheelZoomRate(MAP_WHEEL_ZOOM_RATE);
				map.map.scrollZoom.setZoomRate(MAP_TRACKPAD_ZOOM_RATE);
				// Re-theme when data-theme or the OS color scheme changes.
				const bump = () => themeTick++;
				const observer = new MutationObserver(bump);
				observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });
				const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
				mq?.addEventListener?.('change', bump);
				cleanup = () => {
					observer.disconnect();
					mq?.removeEventListener?.('change', bump);
				};
			})
			.catch((error) => {
				console.warn('ImmersiveMap could not start', error);
				failed = true;
			});
		return () => {
			disposed = true;
			cleanup();
			for (const h of handles.values()) h.remove();
			handles.clear();
			map?.destroy();
			map = null;
		};
	});

	let fadeCanvas = $state();
	let fadePhase = $state('idle');

	const prefersReducedMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

	function captureFrame() {
		const engine = map?.map;
		const source = engine?.getCanvas?.();
		if (!source || !fadeCanvas) return Promise.resolve(false);
		if (fadeCanvas.previousElementSibling !== source) source.after(fadeCanvas);
		return new Promise((resolve) => {
			engine.once('render', () => {
				fadeCanvas.width = source.width;
				fadeCanvas.height = source.height;
				fadeCanvas.style.width = source.style.width;
				fadeCanvas.style.height = source.style.height;
				const context = fadeCanvas.getContext('2d');
				if (!context) return resolve(false);
				context.clearRect(0, 0, fadeCanvas.width, fadeCanvas.height);
				context.drawImage(source, 0, 0);
				resolve(true);
			});
			engine.triggerRepaint();
		});
	}

	const isDifferentView = (next, current) =>
		next.infoView !== current.infoView ||
		next.coloring !== current.coloring ||
		next.overlays !== current.overlays ||
		next.stations !== current.stations;

	function afterRepaintSettles(done) {
		let finished = false;
		const finish = () => {
			if (finished) return;
			finished = true;
			done();
		};
		map?.map?.once('idle', finish);
		setTimeout(finish, INFO_SWITCH_SETTLE_MS);
	}

	$effect(() => {
		const next = { overlays, coloring, stations, infoView };
		const switchingView = !!map && isDifferentView(next, untrack(() => shown));
		if (!switchingView || prefersReducedMotion()) {
			shown = next;
			return;
		}
		let superseded = false;
		captureFrame().then((captured) => {
			if (superseded) return;
			if (!captured) {
				shown = next;
				return;
			}
			fadePhase = 'hold';
			shown = next;
			afterRepaintSettles(() => {
				if (!superseded) fadePhase = 'fading';
			});
		});
		return () => {
			superseded = true;
		};
	});

	let lastTick = 0;
	let lastInfo = infoView;
	let firstRun = true;
	$effect(() => {
		const list = shown.overlays;
		const tick = themeTick;
		if (!map) return;
		if (firstRun) {
			firstRun = false;
			return;
		}
		const info = shown.infoView;
		if (tick !== lastTick || info !== lastInfo) {
			lastTick = tick;
			lastInfo = info;
			map.palette = lib.resolveCssPalette(paletteHost(), paletteCss());
		}
		map.setOverlays(resolveOverlays(list));
	});

	$effect(() => {
		const c = shown.coloring;
		const s = shown.stations;
		void themeTick;
		void shown.infoView;
		if (!map) return;
		if (typeof map.setInfoColoring === 'function') {
			try {
				map.setInfoColoring(resolveColoring(c));
			} catch (error) {
				console.warn('ImmersiveMap could not color the city', error);
			}
		}
		if (typeof map.setStations === 'function') {
			try {
				const color = s ? stationColor(s.kind) : null;
				map.setStations(color ? { kind: s.kind, color: resolveCss(color) } : null);
			} catch (error) {
				console.warn('ImmersiveMap could not show stations', error);
			}
		}
	});

	function resolveCss(css) {
		return lib.resolveCssPalette(paletteHost(), { c: css }).c;
	}

	/** coloring prop → the engine's setInfoColoring argument (null clears it). */
	function resolveColoring(c) {
		if (!c?.values?.length || !c.center || !c.spanMeters) return null;
		const stops = Array.isArray(c.ramp) ? c.ramp : infoRamp(c.ramp);
		if (!stops?.length) return null;
		return {
			area: { center: { lat: c.center.lat, lon: c.center.lon }, spanMeters: c.spanMeters },
			values: c.values,
			stops: stops.map(resolveCss),
			buildings: c.buildings ?? true,
			roads: c.roads ?? true
		};
	}

	// Keep one library marker per Svelte-rendered marker element.
	$effect(() => {
		if (!map) return;
		const live = new Set();
		for (const m of markers) {
			const key = String(m.id);
			live.add(key);
			const el = markerEls[key];
			if (!el) continue;
			const h = handles.get(key);
			if (h) h.move(m);
			else handles.set(key, map.addMarker({ lat: m.lat, lon: m.lon, element: el, anchor: 'center' }));
		}
		for (const [key, h] of handles) {
			if (!live.has(key)) {
				h.remove();
				handles.delete(key);
			}
		}
	});

	// The camera controller, for parents that hold this component with bind:this.
	export function zoomIn() {
		map?.zoomBy(1);
	}
	export function zoomOut() {
		map?.zoomBy(-1);
	}
	export function resetNorth() {
		map?.resetNorth();
	}
	export function toggleTilt() {
		map?.toggleTilt();
	}
	export function fly(position, options, done) {
		map?.fly(position, options, done);
	}
	export function jump(position) {
		map?.jump(position);
	}
	export function currentCameraPosition() {
		return map?.currentCameraPosition() ?? camera;
	}
	export function currentBounds() {
		const bounds = map?.map?.getBounds();
		if (!bounds) return null;
		return {
			west: bounds.getWest(),
			south: bounds.getSouth(),
			east: bounds.getEast(),
			north: bounds.getNorth()
		};
	}
</script>

<div class="rt-immersive-map">
	<div class="rt-immersive-map__surface" bind:this={host} role="region" aria-label={label}></div>

	<canvas
		class="rt-immersive-map__fade"
		class:rt-immersive-map__fade--hold={fadePhase === 'hold'}
		class:rt-immersive-map__fade--fading={fadePhase === 'fading'}
		bind:this={fadeCanvas}
		aria-hidden="true"
		ontransitionend={() => (fadePhase = 'idle')}
	></canvas>

	<div class="rt-immersive-map__marker-holder">
		{#each markers as m (m.id)}
			<div class="rt-immersive-map__marker" bind:this={markerEls[String(m.id)]}>
				{@render marker?.(m)}
			</div>
		{/each}
	</div>

	{#if failed}
		<p class="rt-immersive-map__fallback">This map needs WebGL 2, which this browser has turned off.</p>
	{/if}

	{@render children?.()}
</div>

<style>
	.rt-immersive-map {
		position: relative;
		width: 100%;
		height: 100%;
		min-height: 16rem;
		overflow: hidden;
		isolation: isolate;
		background: var(--rt-screen);
		font-family: var(--rt-font-family);
	}

	.rt-immersive-map__surface {
		position: absolute;
		inset: 0;
	}

	.rt-immersive-map__fade {
		position: absolute;
		top: 0;
		left: 0;
		pointer-events: none;
		opacity: 0;
		visibility: hidden;
	}
	.rt-immersive-map__fade--hold {
		opacity: 1;
		visibility: visible;
	}
	.rt-immersive-map__fade--fading {
		opacity: 0;
		visibility: visible;
		transition: opacity var(--rt-motion-slow) var(--rt-motion-ease);
	}

	.rt-immersive-map__marker-holder {
		position: absolute;
		width: 0;
		height: 0;
		overflow: hidden;
	}
	.rt-immersive-map__marker {
		width: 0;
		height: 0;
		overflow: visible;
	}

	.rt-immersive-map :global(.maplibregl-ctrl-attrib) {
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		background: var(--rt-paper);
		color: var(--rt-ink-2);
		border-radius: var(--rt-radius-pill);
		box-shadow: var(--rt-shadow-lift);
		overflow: hidden;
	}
	.rt-immersive-map :global(.maplibregl-ctrl-attrib.maplibregl-compact:not(.maplibregl-compact-show)) {
		width: 2.25rem;
		height: 2.25rem;
		margin: 0 0 var(--rt-gutter) var(--rt-gutter);
		padding: 0;
	}
	.rt-immersive-map :global(.maplibregl-ctrl-attrib-button) {
		width: 2.25rem;
		height: 2.25rem;
		margin: 0;
		border-radius: 0;
		background-color: var(--rt-ink);
		background-image: none;
		-webkit-mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill-rule='evenodd'%3E%3Cpath d='M4 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0m5-3a1 1 0 1 0 2 0 1 1 0 1 0-2 0m0 3a1 1 0 1 1 2 0v3a1 1 0 1 1-2 0'/%3E%3C/svg%3E") center / 1rem no-repeat;
		mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20' fill-rule='evenodd'%3E%3Cpath d='M4 10a6 6 0 1 0 12 0 6 6 0 1 0-12 0m5-3a1 1 0 1 0 2 0 1 1 0 1 0-2 0m0 3a1 1 0 1 1 2 0v3a1 1 0 1 1-2 0'/%3E%3C/svg%3E") center / 1rem no-repeat;
	}
	.rt-immersive-map :global(.maplibregl-ctrl-attrib a) {
		color: var(--rt-ink-2);
	}

	.rt-immersive-map__fallback {
		position: absolute;
		inset: auto 1rem 1rem;
		margin: 0;
		padding: 0.75rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		background: var(--rt-paper);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		box-shadow: var(--rt-shadow-lift);
	}
</style>
