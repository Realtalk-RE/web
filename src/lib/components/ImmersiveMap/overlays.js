/**
 * RealTalk map overlays — turns RealTalk's map data into GeoJSON the map library draws over
 * the real city: a metric grid as extruded 3D blocks, and percentage positions as places.
 * No colors here: each feature carries a `value` (0..1) the caller paints with the ramp.
 */

const M_PER_DEG_LAT = 110540;
const M_PER_DEG_LON_EQ = 111320;

/** Local meters (x east, y south from the area's north-west corner) → { lat, lon }. */
function areaFrame(center, widthMeters, heightMeters) {
	const mPerDegLon = M_PER_DEG_LON_EQ * Math.cos((center.lat * Math.PI) / 180);
	return (x, y) => ({
		lon: center.lon + (x - widthMeters / 2) / mPerDegLon,
		lat: center.lat - (y - heightMeters / 2) / M_PER_DEG_LAT
	});
}

/**
 * A rows × cols grid of city blocks around `center`, each a square extrusion whose height
 * follows its value.
 * @param {{ center: {lat:number, lon:number}, rows: number, cols: number, cellMeters?: number,
 *   gapMeters?: number, value: (row:number, col:number) => number, maxHeight?: number }} o
 */
export function blockGrid(o) {
	const cell = o.cellMeters ?? 400;
	const gap = o.gapMeters ?? 60;
	const maxHeight = o.maxHeight ?? 260;
	const W = o.cols * cell;
	const H = o.rows * cell;
	const at = areaFrame(o.center, W, H);
	const ring = (x0, y0, x1, y1) =>
		[at(x0, y0), at(x1, y0), at(x1, y1), at(x0, y1), at(x0, y0)].map((p) => [p.lon, p.lat]);
	const features = [];
	for (let r = 0; r < o.rows; r++) {
		for (let c = 0; c < o.cols; c++) {
			const value = Math.max(0, Math.min(1, o.value(r, c)));
			features.push({
				type: 'Feature',
				properties: { row: r, col: c, value, height: 20 + value * maxHeight, base: 0 },
				geometry: {
					type: 'Polygon',
					coordinates: [ring(c * cell + gap / 2, r * cell + gap / 2, (c + 1) * cell - gap / 2, (r + 1) * cell - gap / 2)]
				}
			});
		}
	}
	const sw = at(-cell, H + cell);
	const ne = at(W + cell, -cell);
	return {
		data: { type: 'FeatureCollection', features },
		cellCenter: (row, col) => at((col + 0.5) * cell, (row + 0.5) * cell),
		bounds: { southWest: sw, northEast: ne },
		spanMeters: Math.max(W, H)
	};
}

/**
 * A rows × cols metric grid as one smooth field (the "info view" look): a padded value grid
 * plus the four ground corners ImmersiveMap drapes it over. ImmersiveMap's `area` overlay
 * renders it to a small blurred texture colored on a token ramp — no per-cell geometry.
 * @param {{ center: {lat:number, lon:number}, rows: number, cols: number, cellMeters?: number,
 *   pad?: number, value: (row:number, col:number) => number }} o
 */
export function areaField(o) {
	const cell = o.cellMeters ?? 400;
	const pad = o.pad ?? 1; // empty cells around the grid so the edges blur out to nothing
	const W = o.cols * cell;
	const H = o.rows * cell;
	const at = areaFrame(o.center, W, H);
	const values = [];
	for (let r = 0; r < o.rows; r++) {
		const row = [];
		for (let c = 0; c < o.cols; c++) row.push(Math.max(0, Math.min(1, o.value(r, c))));
		values.push(row);
	}
	const x0 = -pad * cell;
	const y0 = -pad * cell;
	const x1 = W + pad * cell;
	const y1 = H + pad * cell;
	const corner = (x, y) => {
		const p = at(x, y);
		return [p.lon, p.lat];
	};
	return {
		values,
		pad,
		coordinates: [corner(x0, y0), corner(x1, y0), corner(x1, y1), corner(x0, y1)],
		cellCenter: (row, col) => at((col + 0.5) * cell, (row + 0.5) * cell),
		bounds: { southWest: at(-cell, H + cell), northEast: at(W + cell, -cell) },
		spanMeters: Math.max(W, H)
	};
}

/** A place given as percentages (0–100) across an area `spanMeters` wide around `center`. */
export function placeInArea(center, spanMeters, xPct, yPct) {
	return areaFrame(center, spanMeters, spanMeters)((xPct / 100) * spanMeters, (yPct / 100) * spanMeters);
}

/** The zoom at which `meters` fill about `pixels` at a latitude (512 px tiles). */
export function zoomToFit(lat, meters, pixels = 600) {
	return Math.log2((40075016.686 * Math.cos((lat * Math.PI) / 180) * pixels) / (512 * meters));
}

export function circlePolygon(center, radiusMeters, steps = 72) {
	const mPerDegLon = M_PER_DEG_LON_EQ * Math.cos((center.lat * Math.PI) / 180);
	const ring = [];
	for (let i = 0; i <= steps; i++) {
		const angle = (i / steps) * Math.PI * 2;
		ring.push([
			center.lon + (Math.cos(angle) * radiusMeters) / mPerDegLon,
			center.lat + (Math.sin(angle) * radiusMeters) / M_PER_DEG_LAT
		]);
	}
	return { type: 'Feature', properties: {}, geometry: { type: 'Polygon', coordinates: [ring] } };
}

export function distanceMeters(a, b) {
	const mPerDegLon = M_PER_DEG_LON_EQ * Math.cos((a.lat * Math.PI) / 180);
	return Math.hypot((a.lon - b.lon) * mPerDegLon, (a.lat - b.lat) * M_PER_DEG_LAT);
}
