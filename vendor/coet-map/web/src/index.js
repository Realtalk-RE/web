/**
 * @coet/map — COET's map for the web: the ImmersiveMap look (a globe that flattens into a
 * tilted 3D city, terrain, extruded buildings, fog and sky) drawn by MapLibre GL JS from
 * OpenStreetMap world tiles. The same style and the same color roles drive the Android
 * library (MapLibre Native); iOS draws with the ImmersiveMap Swift engine itself.
 *
 * The library holds no colors. Apps pass a palette: one CSS color per role in
 * ../../shared/palette.roles.json (resolve design tokens with `resolveCssPalette`).
 *
 * Camera values follow ImmersiveMap: bearing and pitch in radians, bearing clockwise from
 * north, pitch from straight down.
 */
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import template from '../../shared/style.template.json';
import defaultSources from '../../shared/sources.json';
import roles from '../../shared/palette.roles.json';

const DEG = 180 / Math.PI;
export const PALETTE_ROLES = Object.keys(roles.roles);
export const DEFAULT_SOURCES = defaultSources;

const OVERLAY_PREFIX = 'coet-overlay-';
const INFO_PREFIX = 'coet-info-';
const STATION_PREFIX = 'coet-stations-';
const BASE_SOURCE = 'openmaptiles';
// The road layers an info view recolors, in the order the template draws them.
const INFO_ROADS = ['road-minor', 'road-path', 'road-major'];
// Below this zoom the data square is a few pixels wide and the tiles hold whole regions, so
// info coloring stops refreshing (and its layers hide) rather than chew through them.
const INFO_MIN_ZOOM = 10;
// How far (meters) colored building copies stand proud of the white originals, so the
// copy wins the depth test everywhere instead of flickering against it.
const INFO_INFLATE = 0.6;
// Roads come merged into long lines; they are cut into pieces about this long (meters) so
// each piece takes the color under its own midpoint.
const INFO_ROAD_PIECE = 60;
// Wait this long (ms) after tiles stop arriving before rebuilding the colored copies.
const INFO_DELAY = 300;

// ── Info view geometry ──────────────────────────────────────────────────────────────────

/**
 * The square an info grid covers, in meters from its north-west corner (x east, y south) —
 * the same frame as ImmersiveMap's overlays.js areaFrame.
 */
function infoFrame({ center, spanMeters }) {
	const kx = 111320 * Math.cos((center.lat * Math.PI) / 180);
	const ky = 110540;
	const half = spanMeters / 2;
	return {
		span: spanMeters,
		x: (lon) => (lon - center.lon) * kx + half,
		y: (lat) => (center.lat - lat) * ky + half,
		lon: (x) => center.lon + (x - half) / kx,
		lat: (y) => center.lat - (y - half) / ky
	};
}

/** Bilinear value between cell centers at (x, y) meters, clamped at the edges. */
function sampleGrid(values, span, x, y) {
	const rows = values.length;
	const cols = values[0].length;
	const fx = Math.max(0, Math.min(cols - 1, (x / span) * cols - 0.5));
	const fy = Math.max(0, Math.min(rows - 1, (y / span) * rows - 0.5));
	const c0 = Math.floor(fx);
	const r0 = Math.floor(fy);
	const c1 = Math.min(cols - 1, c0 + 1);
	const r1 = Math.min(rows - 1, r0 + 1);
	const tx = fx - c0;
	const ty = fy - r0;
	const top = values[r0][c0] + (values[r0][c1] - values[r0][c0]) * tx;
	const bottom = values[r1][c0] + (values[r1][c1] - values[r1][c0]) * tx;
	return Math.max(0, Math.min(1, top + (bottom - top) * ty));
}

/** A tile's extent in the info frame's meters. */
function tileBox(frame, { z, x, y }) {
	const n = 2 ** z;
	const lat = (ty) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * ty) / n))) * 180) / Math.PI;
	return {
		x0: frame.x((x / n) * 360 - 180),
		x1: frame.x(((x + 1) / n) * 360 - 180),
		y0: frame.y(lat(y)),
		y1: frame.y(lat(y + 1))
	};
}

/**
 * Pushes every vertex of a polygon's rings `d` meters outward (holes shrink), mitered.
 * Rings are closed [[x, y], …] in meters; the polygon's interior lies on the same side of
 * every ring's direction, so the outer ring's winding says which side "out" is.
 */
function inflatePolygon(rings, d) {
	let area = 0;
	const outer = rings[0];
	for (let i = 0; i < outer.length - 1; i++) area += outer[i][0] * outer[i + 1][1] - outer[i + 1][0] * outer[i][1];
	const s = area > 0 ? 1 : -1;
	return rings.map((ring) => {
		const n = ring.length - 1;
		if (n < 3) return ring;
		const normal = (a, b) => {
			const dx = b[0] - a[0];
			const dy = b[1] - a[1];
			const len = Math.hypot(dx, dy) || 1;
			return [(s * dy) / len, (-s * dx) / len];
		};
		const out = [];
		for (let i = 0; i < n; i++) {
			const p = ring[i];
			const n1 = normal(ring[(i - 1 + n) % n], p);
			const n2 = normal(p, ring[(i + 1) % n]);
			let mx = n1[0] + n2[0];
			let my = n1[1] + n2[1];
			const ml = Math.hypot(mx, my);
			if (ml < 1e-6) [mx, my] = n1;
			else [mx, my] = [mx / ml, my / ml];
			const k = d / Math.max(0.3, mx * n1[0] + my * n1[1]);
			out.push([p[0] + mx * k, p[1] + my * k]);
		}
		out.push(out[0]);
		return out;
	});
}

/** Line width, a little wider, so a colored copy hides the line under it. */
function widen(width) {
	if (typeof width === 'number') return width + 0.6;
	if (Array.isArray(width) && width[0] === 'interpolate')
		return width.map((v, i) => (i > 3 && i % 2 === 0 && typeof v === 'number' ? v * 1.04 + 0.6 : v));
	return width;
}

/** A paint expression mapping a feature's `v` (0..1) through evenly spread color stops. */
function rampExpression(stops) {
	if (stops.length === 1) return stops[0];
	return ['interpolate', ['linear'], ['get', 'v'], ...stops.flatMap((c, i) => [i / (stops.length - 1), c])];
}

const EMPTY = { type: 'FeatureCollection', features: [] };

// ── Style ────────────────────────────────────────────────────────────────────────────────

/**
 * Fills the shared style template with a palette and sources.
 * @param {Record<string, string>} palette one CSS color per role
 * @param {{ tiles: string, glyphs: string, terrain: string }} [sources]
 * @param {{ globe?: boolean, terrain?: boolean, buildings?: boolean, hillshade?: boolean, atmosphere?: boolean }} [features]
 */
export function buildStyle(palette, sources = DEFAULT_SOURCES, features = {}) {
	const missing = PALETTE_ROLES.filter((r) => !palette?.[r]);
	if (missing.length) throw new Error(`@coet/map: palette is missing ${missing.join(', ')}`);
	const values = { ...sources, ...palette };
	const style = JSON.parse(JSON.stringify(template), (_key, value) =>
		typeof value === 'string'
			? value.replace(/\{\{(\w+)\}\}/g, (_m, k) => {
					if (!(k in values)) throw new Error(`@coet/map: no value for {{${k}}}`);
					return values[k];
				})
			: value
	);
	if (features.globe === false) style.projection = { type: 'mercator' };
	if (features.terrain === false) delete style.terrain;
	if (features.buildings === false) style.layers = style.layers.filter((l) => l.id !== 'building-3d');
	if (features.atmosphere === false) style.sky = { ...style.sky, 'atmosphere-blend': 0 };
	if (features.hillshade === false) style.layers = style.layers.filter((l) => l.id !== 'hillshade');
	return style;
}

// ── Palette from CSS (design tokens) ─────────────────────────────────────────────────────

function toRgb(computed) {
	let m = computed.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)/);
	if (m) {
		const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4];
		return `rgba(${Math.round(+m[1])}, ${Math.round(+m[2])}, ${Math.round(+m[3])}, ${a})`;
	}
	m = computed.match(/color\(\s*srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.]+%?))?\s*\)/);
	if (m) {
		const a = m[4] === undefined ? 1 : m[4].endsWith('%') ? parseFloat(m[4]) / 100 : +m[4];
		const c = (v) => Math.round(Math.max(0, Math.min(1, +v)) * 255);
		return `rgba(${c(m[1])}, ${c(m[2])}, ${c(m[3])}, ${a})`;
	}
	return null;
}

/**
 * Resolves CSS color expressions (custom properties, color-mix(), …) in the context of an
 * element into colors MapLibre can read.
 * @param {HTMLElement} host
 * @param {Record<string, string>} cssByRole e.g. { land: 'var(--rt-wash)', … }
 */
export function resolveCssPalette(host, cssByRole) {
	const probe = document.createElement('span');
	probe.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
	host.appendChild(probe);
	const out = {};
	for (const [role, css] of Object.entries(cssByRole)) {
		probe.style.color = '';
		probe.style.color = css;
		out[role] = toRgb(getComputedStyle(probe).color) ?? css;
	}
	probe.remove();
	return out;
}

/** Linear sRGB mix of two resolved colors (for ramps): t = 0 → a, 1 → b. */
export function mixRgb(a, b, t) {
	const pa = a.match(/[\d.]+/g).map(Number);
	const pb = b.match(/[\d.]+/g).map(Number);
	const k = Math.max(0, Math.min(1, t));
	const ch = (i) => Math.round(pa[i] + (pb[i] - pa[i]) * k);
	const al = (pa[3] ?? 1) + ((pb[3] ?? 1) - (pa[3] ?? 1)) * k;
	return `rgba(${ch(0)}, ${ch(1)}, ${ch(2)}, ${al})`;
}

// ── The map ──────────────────────────────────────────────────────────────────────────────

/**
 * @typedef {{ lat: number, lon: number, zoom: number, bearing?: number, pitch?: number }} CameraPosition
 * @typedef {{ id: string, type: 'extrusion' | 'fill' | 'line' | 'circle' | 'image', data?: object,
 *   url?: string, coordinates?: [number, number][], opacity?: number, interactive?: boolean }} Overlay
 *   Overlay features carry their own paint in properties: `color`, and for extrusions
 *   `height` / `base` (meters); for lines `width` (px); for circles `radius` (px).
 *   An `image` overlay drapes a picture (any URL, e.g. a canvas data URL) over the ground
 *   between four [lon, lat] corners (top-left, top-right, bottom-right, bottom-left) — the
 *   cheap way to paint a smooth, blurred data field (one texture, no per-feature geometry).
 *   `beneath: 'buildings' | 'roads'` lays it on the ground under the 3D buildings (or under
 *   the roads too, so streets stay clean) instead of over everything.
 */
export class COETMap {
	/**
	 * @param {HTMLElement} container
	 * @param {object} o
	 * @param {CameraPosition} o.camera
	 * @param {Record<string, string>} o.palette
	 * @param {object} [o.sources]
	 * @param {boolean} [o.globe=true] [o.terrain=true] [o.buildings=true] [o.interactive=true]
	 * @param {'collapsed' | 'expanded'} [o.attribution='collapsed'] data credits as the ⓘ button, or open
	 * @param {[number, number]} [o.zoomRange] [o.pitchRange] (pitch in radians)
	 * @param {{ southWest: {lat:number, lon:number}, northEast: {lat:number, lon:number} }} [o.bounds]
	 * @param {Overlay[]} [o.overlays]
	 * @param {(p: CameraPosition) => void} [o.onCameraChange]
	 * @param {() => void} [o.onInteraction]
	 * @param {(hit: { lat: number, lon: number, x: number, y: number, feature: object | null, overlay: string | null }) => void} [o.onClick]
	 * @param {(map: COETMap) => void} [o.onLoad]
	 */
	constructor(container, o) {
		this.options = { globe: true, terrain: true, buildings: true, interactive: true, ...o };
		this.palette = o.palette;
		this.sources = o.sources ?? DEFAULT_SOURCES;
		this.overlays = o.overlays ?? [];
		this._flightToken = 0;
		this._info = null; // the setInfoColoring spec
		this._infoData = null; // its colored copies: { buildings, roads } FeatureCollections
		this._infoKey = null; // what the copies were built from, to skip needless rebuilds
		this._infoTimer = 0;
		this._stations = null; // the setStations spec
		const cam = { bearing: 0, pitch: 0, ...o.camera };
		const [minZoom, maxZoom] = o.zoomRange ?? [0, 20];
		const [, maxPitch] = o.pitchRange ?? [0, 1.48];
		this.map = new maplibregl.Map({
			container,
			style: this._composeStyle(),
			center: [cam.lon, cam.lat],
			zoom: cam.zoom,
			bearing: cam.bearing * DEG,
			pitch: cam.pitch * DEG,
			minZoom,
			maxZoom,
			maxPitch: Math.min(85, maxPitch * DEG),
			interactive: this.options.interactive,
			maxBounds: o.bounds
				? [
						[o.bounds.southWest.lon, o.bounds.southWest.lat],
						[o.bounds.northEast.lon, o.bounds.northEast.lat]
					]
				: undefined,
			attributionControl: false
		});
		this.map.addControl(new maplibregl.AttributionControl({ compact: true }), this.options.attributionPosition ?? 'bottom-left');
		this.map.on('move', () => this.options.onCameraChange?.(this.currentCameraPosition()));
		this.map.on('movestart', (e) => {
			if (e.originalEvent) this.options.onInteraction?.();
		});
		this.map.on('click', (e) => {
			const layers = this.overlays
				.filter((ov) => ov.interactive !== false && ov.type !== 'image')
				.map((ov) => OVERLAY_PREFIX + ov.id);
			const hits = layers.length ? this.map.queryRenderedFeatures(e.point, { layers }) : [];
			const top = hits[0];
			this.options.onClick?.({
				lat: e.lngLat.lat,
				lon: e.lngLat.lng,
				x: e.point.x,
				y: e.point.y,
				feature: top ?? null,
				overlay: top ? top.layer.id.slice(OVERLAY_PREFIX.length) : null
			});
		});
		// Data credits are required by the licenses (OpenStreetMap, OpenMapTiles,
		// Mapterhorn), so they stay on the map, but collapsed to the ⓘ button: one click
		// shows them. MapLibre expands a compact control on wide maps, so collapse it again
		// after load and every resize. attribution: 'expanded' keeps MapLibre's behavior.
		if (this.options.attribution !== 'expanded') {
			// MapLibre re-expands the control whenever attribution data arrives, so collapse
			// on every update until the user opens it with the ⓘ button themselves.
			let userToggled = false;
			const collapse = () => {
				if (userToggled) return;
				const el = container.querySelector('.maplibregl-ctrl-attrib.maplibregl-compact-show');
				if (!el) return;
				el.classList.remove('maplibregl-compact-show');
				el.removeAttribute('open');
			};
			container.addEventListener(
				'click',
				(e) => {
					if (e.target instanceof Element && e.target.closest('.maplibregl-ctrl-attrib-button')) userToggled = true;
				},
				true
			);
			for (const type of ['load', 'styledata', 'sourcedata', 'idle']) this.map.on(type, collapse);
			this.map.on('resize', () => requestAnimationFrame(collapse));
		}
		// Info coloring is rebuilt from the tiles on screen, so refresh it as tiles arrive
		// while the user pans and zooms (batched: a burst of tiles is one rebuild).
		const refreshInfo = (e) => {
			if (e?.sourceId && e.sourceId !== BASE_SOURCE) return;
			this._scheduleInfo();
		};
		this.map.on('sourcedata', refreshInfo);
		this.map.on('idle', refreshInfo);
		this.map.once('load', () => this.options.onLoad?.(this));
	}

	// ── Camera (the ImmersiveMapCameraController API) ───────────────────────────────────

	/** @returns {CameraPosition} */
	currentCameraPosition() {
		const c = this.map.getCenter();
		return {
			lat: c.lat,
			lon: c.lng,
			zoom: this.map.getZoom(),
			bearing: this.map.getBearing() / DEG,
			pitch: this.map.getPitch() / DEG
		};
	}

	_target(position) {
		const p = { ...this.currentCameraPosition(), ...position };
		return { center: [p.lon, p.lat], zoom: p.zoom, bearing: p.bearing * DEG, pitch: p.pitch * DEG };
	}

	/** Moves the camera at once. */
	jump(position) {
		this.cancelFlight();
		this.map.jumpTo(this._target(position));
	}

	/**
	 * Animates to a position. options: { duration = 1.35 (s), altitudeStyle: 'direct' |
	 * 'overviewFirst' } — overviewFirst rises over the map and dives at the target.
	 * done(finished) is false when a gesture or another command interrupted the flight.
	 */
	fly(position, options = {}, done) {
		const token = ++this._flightToken;
		const duration = (options.duration ?? 1.35) * 1000;
		const target = this._target(position);
		this.map.once('moveend', () => done?.(token === this._flightToken));
		if (options.altitudeStyle === 'overviewFirst') this.map.flyTo({ ...target, duration, essential: true });
		else this.map.easeTo({ ...target, duration, essential: true });
	}

	cancelFlight() {
		this._flightToken++;
		this.map.stop();
	}

	zoomBy(delta) {
		this.fly({ zoom: this.map.getZoom() + delta }, { duration: 0.3 });
	}
	resetNorth() {
		this.fly({ bearing: 0 }, { duration: 0.5 });
	}
	/** Between straight down and a tilted view (radians). */
	toggleTilt(tilted = 1.0) {
		this.fly({ pitch: this.map.getPitch() > 6 ? 0 : tilted }, { duration: 0.6 });
	}

	// ── Content ───────────────────────────────────────────────────────────────────────────

	/** Replaces the overlays (see the Overlay typedef). */
	setOverlays(overlays) {
		this.overlays = overlays ?? [];
		this._restyle();
	}

	/**
	 * Colors the 3D buildings and/or roads inside a square area by a value grid, or clears
	 * it (null) — a city-builder "info view": ground stays as the palette draws it, buildings
	 * and streets inside the square take the data color, everything outside stays put.
	 *
	 * spec = { area, values, stops, buildings = true, roads = true }
	 * - area: { center: { lat, lon }, spanMeters } — a square spanMeters wide around center.
	 * - values: number[][] in 0..1, rows north→south, columns west→east, covering the square.
	 *   Cell (r, c) sits at ((c + 0.5) / cols, (r + 0.5) / rows) of the square from its
	 *   north-west corner (ImmersiveMap's overlays.js areaFrame). Between cell centers the
	 *   value is bilinear, clamped at the edges.
	 * - stops: CSS colors spread evenly over 0..1; values blend linearly between them.
	 * - buildings / roads: which to color. A building is in when its footprint's center is
	 *   in the square; a road is cut into ~60 m pieces, each in when its midpoint is.
	 *
	 * Why copies and not feature-state: OpenFreeMap merges buildings into a few large
	 * multipolygons per tile and roads into long lines, so one feature id spans many
	 * buildings or blocks. Instead the map reads the loaded tiles, splits them into single
	 * footprints and road pieces, and draws colored copies over the white originals —
	 * footprints pushed out by 0.6 m and roofs raised as much so the copy always wins the
	 * depth test, lines a hair wider. Base layers are untouched, so null restores the map
	 * exactly. The copies follow the tiles on screen (rebuilt shortly after new tiles land).
	 */
	setInfoColoring(spec) {
		const ok = spec?.area && spec.values?.length && spec.values[0]?.length && spec.stops?.length;
		this._info = ok ? { ...spec, buildings: spec.buildings !== false, roads: spec.roads !== false } : null;
		this._infoData = this._info ? { buildings: EMPTY, roads: EMPTY } : null;
		this._infoKey = null;
		this._restyle();
		if (this._info && this.map.isStyleLoaded()) this._updateInfo();
	}

	/**
	 * Shows glowing station dots for an OpenStreetMap POI kind, or clears them (null).
	 * spec = { kind: 'police', color } — kind matches the OpenMapTiles poi class (or
	 * subclass); color paints the dot and its glow. A solid ~7 px dot sits on a soft halo
	 * of the same color (fully blurred, so it reads ~18 px across), drawn above the
	 * buildings so it reads as light.
	 * The tiles only carry most POIs (police stations included) at zoom 14 and up, so the
	 * dots appear from there.
	 */
	setStations(spec) {
		this._stations = spec?.kind && spec.color ? { ...spec } : null;
		this._restyle();
	}

	/** Re-themes the map, e.g. when the page switches between light and dark. */
	setPalette(palette) {
		this.palette = palette;
		this._restyle();
	}

	/**
	 * Pins a DOM element to a coordinate. It follows the map every frame and fades behind
	 * the globe's horizon. anchor: where on the element the coordinate sits.
	 */
	addMarker({ lat, lon, element, anchor = 'bottom', offset = [0, 0] }) {
		const marker = new maplibregl.Marker({ element, anchor, offset, opacityWhenCovered: '0' })
			.setLngLat([lon, lat])
			.addTo(this.map);
		return {
			move: (next) => marker.setLngLat([next.lon, next.lat]),
			remove: () => marker.remove()
		};
	}

	project(lat, lon) {
		const p = this.map.project([lon, lat]);
		return { x: p.x, y: p.y };
	}
	unproject(x, y) {
		const ll = this.map.unproject([x, y]);
		return { lat: ll.lat, lon: ll.lng };
	}

	resize() {
		this.map.resize();
	}

	destroy() {
		clearTimeout(this._infoTimer);
		this._info = null;
		this.map.remove();
	}

	// ── Internals ─────────────────────────────────────────────────────────────────────────

	_restyle() {
		this.map.setStyle(this._composeStyle(), { diff: true });
	}

	_scheduleInfo() {
		if (!this._info || this._infoTimer) return;
		this._infoTimer = setTimeout(() => {
			this._infoTimer = 0;
			this._updateInfo();
		}, INFO_DELAY);
	}

	/**
	 * Rebuilds the colored copies from the base tiles on screen. Skips the work when the
	 * same tiles are loaded as last time (idle and tile events fire far more often than the
	 * tile set changes).
	 */
	_updateInfo() {
		const spec = this._info;
		const map = this.map;
		if (!spec || !map.isStyleLoaded() || !map.getSource(BASE_SOURCE)) return;
		if (map.getZoom() < INFO_MIN_ZOOM) return;
		const frame = infoFrame(spec.area);
		const span = frame.span;
		const query = (sourceLayer, on) => (on ? map.querySourceFeatures(BASE_SOURCE, { sourceLayer }) : []);
		const buildingFeatures = query('building', spec.buildings && map.getLayer('building-3d'));
		const roadFeatures = query('transportation', spec.roads);

		// Only tiles that touch the square matter; their ids say whether anything changed.
		const boxes = new Map();
		const boxFor = (t) => {
			const key = `${t.z}/${t.x}/${t.y}`;
			let box = boxes.get(key);
			if (box === undefined) {
				const b = tileBox(frame, t);
				box = b.x1 < 0 || b.x0 > span || b.y1 < 0 || b.y0 > span ? null : b;
				boxes.set(key, box);
			}
			return box;
		};
		const live = (f) => f.tile && boxFor(f.tile);
		const buildingsIn = buildingFeatures.filter(live);
		const roadsIn = roadFeatures.filter(live);
		const key = [...boxes].filter(([, b]) => b).map(([k]) => k).sort().join(' ') + `|${buildingsIn.length}|${roadsIn.length}`;
		if (key === this._infoKey) return;
		this._infoKey = key;

		// A feature crossing a tile edge is repeated (clipped) in its neighbor; keep each
		// piece only from the tile that holds its center, so nothing is drawn twice.
		const inTile = (b, x, y) => x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1;
		const inSquare = (x, y) => x >= 0 && x <= span && y >= 0 && y <= span;
		const toXY = ([lon, lat]) => [frame.x(lon), frame.y(lat)];
		const toLonLat = ([x, y]) => [frame.lon(x), frame.lat(y)];

		const buildings = [];
		for (const f of buildingsIn) {
			const box = boxFor(f.tile);
			const g = f.geometry;
			const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
			const h = f.properties.render_height ?? 6;
			const base = f.properties.render_min_height ?? 0;
			for (const poly of polys) {
				const rings = poly.map((ring) => ring.map(toXY));
				const outer = rings[0];
				let cx = 0;
				let cy = 0;
				const n = outer.length - 1;
				if (n < 3) continue;
				for (let i = 0; i < n; i++) {
					cx += outer[i][0];
					cy += outer[i][1];
				}
				cx /= n;
				cy /= n;
				if (!inSquare(cx, cy) || !inTile(box, cx, cy)) continue;
				buildings.push({
					type: 'Feature',
					properties: { v: sampleGrid(spec.values, span, cx, cy), h, b: base > 0 ? Math.max(0, base - INFO_INFLATE) : 0 },
					geometry: { type: 'Polygon', coordinates: inflatePolygon(rings, INFO_INFLATE).map((r) => r.map(toLonLat)) }
				});
			}
		}

		const roads = [];
		for (const f of roadsIn) {
			const box = boxFor(f.tile);
			const g = f.geometry;
			const lines = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
			const cls = f.properties.class;
			for (const line of lines) {
				// Walk the line, cutting it every INFO_ROAD_PIECE meters (mid-segment too, so
				// one long straight segment doesn't carry a single color out of the square).
				let piece = [line[0]];
				let prev = toXY(line[0]);
				let from = prev;
				let length = 0;
				const flush = (end) => {
					const mx = (from[0] + end[0]) / 2;
					const my = (from[1] + end[1]) / 2;
					if (piece.length > 1 && inSquare(mx, my) && inTile(box, mx, my))
						roads.push({
							type: 'Feature',
							properties: { class: cls, v: sampleGrid(spec.values, span, mx, my) },
							geometry: { type: 'LineString', coordinates: piece }
						});
				};
				for (let i = 1; i < line.length; i++) {
					const p = toXY(line[i]);
					let seg = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
					while (length + seg >= INFO_ROAD_PIECE) {
						const t = (INFO_ROAD_PIECE - length) / seg;
						const cut = [prev[0] + (p[0] - prev[0]) * t, prev[1] + (p[1] - prev[1]) * t];
						const cutLonLat = toLonLat(cut);
						piece.push(cutLonLat);
						flush(cut);
						piece = [cutLonLat];
						from = cut;
						prev = cut;
						seg = Math.hypot(p[0] - prev[0], p[1] - prev[1]);
						length = 0;
					}
					length += seg;
					piece.push(line[i]);
					prev = p;
				}
				if (length > 0) flush(prev);
			}
		}

		this._infoData = {
			buildings: { type: 'FeatureCollection', features: buildings },
			roads: { type: 'FeatureCollection', features: roads }
		};
		map.getSource(INFO_PREFIX + 'buildings')?.setData(this._infoData.buildings);
		map.getSource(INFO_PREFIX + 'roads')?.setData(this._infoData.roads);
	}

	/** Adds the info view's colored copies and the station dots to a composed style. */
	_composeInfoAndStations(style) {
		const info = this._info;
		if (info) {
			const color = rampExpression(info.stops);
			const after = (id, layer) => {
				const at = style.layers.findIndex((l) => l.id === id);
				if (at >= 0) style.layers.splice(at + 1, 0, layer);
			};
			const building = style.layers.find((l) => l.id === 'building-3d');
			if (info.buildings && building) {
				const id = INFO_PREFIX + 'buildings';
				// No simplification: a simplified copy could cut inside the original's walls.
				style.sources[id] = { type: 'geojson', data: this._infoData.buildings, tolerance: 0, buffer: 8 };
				after('building-3d', {
					id,
					type: 'fill-extrusion',
					source: id,
					minzoom: Math.max(building.minzoom ?? 0, INFO_MIN_ZOOM),
					paint: {
						'fill-extrusion-color': color,
						'fill-extrusion-height': [
							'interpolate',
							['linear'],
							['zoom'],
							13,
							INFO_INFLATE,
							14.5,
							['+', ['get', 'h'], INFO_INFLATE]
						],
						'fill-extrusion-base': ['get', 'b'],
						'fill-extrusion-opacity': building.paint?.['fill-extrusion-opacity'] ?? 0.92,
						'fill-extrusion-vertical-gradient': true
					}
				});
			}
			if (info.roads) {
				const id = INFO_PREFIX + 'roads';
				style.sources[id] = { type: 'geojson', data: this._infoData.roads, tolerance: 0.2 };
				const casing = style.layers.find((l) => l.id === 'road-casing');
				for (const baseId of INFO_ROADS) {
					const base = style.layers.find((l) => l.id === baseId);
					if (!base) continue;
					// Major roads take their casing's width too, so the whole street is colored.
					const width = baseId === 'road-major' && casing ? casing.paint['line-width'] : base.paint['line-width'];
					after(baseId, {
						id: INFO_PREFIX + baseId,
						type: 'line',
						source: id,
						minzoom: Math.max(base.minzoom ?? 0, INFO_MIN_ZOOM),
						filter: base.filter,
						layout: base.layout ?? {},
						paint: { ...base.paint, 'line-color': color, 'line-width': widen(width) }
					});
				}
			}
		}

		const st = this._stations;
		if (st) {
			const filter = ['any', ['==', ['get', 'class'], st.kind], ['==', ['get', 'subclass'], st.kind]];
			const dot = (suffix, paint) => ({
				id: STATION_PREFIX + suffix,
				type: 'circle',
				source: BASE_SOURCE,
				'source-layer': 'poi',
				filter,
				paint: { 'circle-color': st.color, 'circle-pitch-alignment': 'viewport', ...paint }
			});
			// Above the buildings and overlays, under the labels.
			const at = style.layers.findIndex((l) => l.type === 'symbol');
			style.layers.splice(at < 0 ? style.layers.length : at, 0,
				dot('halo', { 'circle-radius': 12, 'circle-blur': 1, 'circle-opacity': 0.7 }),
				dot('dot', { 'circle-radius': 3.5, 'circle-opacity': 1 })
			);
		}
		return style;
	}

	_composeStyle() {
		const o = this.options;
		const style = buildStyle(this.palette, this.sources, o);
		const firstLabel = style.layers.findIndex((l) => l.type === 'symbol');
		const insertAt = firstLabel < 0 ? style.layers.length : firstLabel;
		const added = [];
		const under = []; // image overlays with `beneath`: drawn on the ground, under roads or buildings
		for (const ov of this.overlays) {
			const id = OVERLAY_PREFIX + ov.id;
			if (ov.type === 'image') {
				style.sources[id] = { type: 'image', url: ov.url, coordinates: ov.coordinates };
				(ov.beneath ? under : added).push({
					id,
					type: 'raster',
					source: id,
					paint: {
						'raster-opacity': ov.opacity ?? 0.75,
						'raster-fade-duration': 0,
						'raster-resampling': 'linear'
					}
				});
				continue;
			}
			style.sources[id] = { type: 'geojson', data: ov.data };
			const color = ['coalesce', ['get', 'color'], this.palette.roadMajor];
			if (ov.type === 'extrusion') {
				added.push({
					id,
					type: 'fill-extrusion',
					source: id,
					paint: {
						'fill-extrusion-color': color,
						'fill-extrusion-height': ['coalesce', ['get', 'height'], 20],
						'fill-extrusion-base': ['coalesce', ['get', 'base'], 0],
						'fill-extrusion-opacity': ov.opacity ?? 0.9,
						'fill-extrusion-vertical-gradient': true
					}
				});
			} else if (ov.type === 'fill') {
				added.push({ id, type: 'fill', source: id, paint: { 'fill-color': color, 'fill-opacity': ov.opacity ?? 0.6 } });
			} else if (ov.type === 'line') {
				added.push({
					id,
					type: 'line',
					source: id,
					layout: { 'line-cap': 'round', 'line-join': 'round' },
					paint: { 'line-color': color, 'line-width': ['coalesce', ['get', 'width'], 3], 'line-opacity': ov.opacity ?? 1 }
				});
			} else if (ov.type === 'circle') {
				added.push({
					id,
					type: 'circle',
					source: id,
					paint: {
						'circle-color': color,
						'circle-radius': ['coalesce', ['get', 'radius'], 5],
						'circle-opacity': ov.opacity ?? 1,
						'circle-stroke-color': this.palette.halo,
						'circle-stroke-width': 1.5
					}
				});
			}
		}
		style.layers.splice(insertAt, 0, ...added);
		for (const layer of under) {
			const ov = this.overlays.find((o) => OVERLAY_PREFIX + o.id === layer.id);
			const target = ov.beneath === 'roads' ? 'road-casing' : 'building-3d';
			const at = style.layers.findIndex((l) => l.id === target);
			style.layers.splice(at < 0 ? insertAt : at, 0, layer);
		}
		return this._composeInfoAndStations(style);
	}
}

export default COETMap;
