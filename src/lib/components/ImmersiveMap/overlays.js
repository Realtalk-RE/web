const M_PER_DEG_LAT = 110540;
const M_PER_DEG_LON_EQ = 111320;
const EARTH_CIRCUMFERENCE_M = 40075016.686;
const MAP_TILE_PX = 512;

function areaFrame(center, widthMeters, heightMeters) {
	const mPerDegLon = M_PER_DEG_LON_EQ * Math.cos((center.lat * Math.PI) / 180);
	return (x, y) => ({
		lon: center.lon + (x - widthMeters / 2) / mPerDegLon,
		lat: center.lat - (y - heightMeters / 2) / M_PER_DEG_LAT
	});
}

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

export function areaField(o) {
	const cell = o.cellMeters ?? 400;
	const emptyCellsForEdgeFade = o.pad ?? 1;
	const W = o.cols * cell;
	const H = o.rows * cell;
	const at = areaFrame(o.center, W, H);
	const values = [];
	for (let r = 0; r < o.rows; r++) {
		const row = [];
		for (let c = 0; c < o.cols; c++) row.push(Math.max(0, Math.min(1, o.value(r, c))));
		values.push(row);
	}
	const x0 = -emptyCellsForEdgeFade * cell;
	const y0 = -emptyCellsForEdgeFade * cell;
	const x1 = W + emptyCellsForEdgeFade * cell;
	const y1 = H + emptyCellsForEdgeFade * cell;
	const corner = (x, y) => {
		const p = at(x, y);
		return [p.lon, p.lat];
	};
	return {
		values,
		pad: emptyCellsForEdgeFade,
		coordinates: [corner(x0, y0), corner(x1, y0), corner(x1, y1), corner(x0, y1)],
		cellCenter: (row, col) => at((col + 0.5) * cell, (row + 0.5) * cell),
		bounds: { southWest: at(-cell, H + cell), northEast: at(W + cell, -cell) },
		spanMeters: Math.max(W, H)
	};
}

export function placeInArea(center, spanMeters, xPct, yPct) {
	return areaFrame(center, spanMeters, spanMeters)((xPct / 100) * spanMeters, (yPct / 100) * spanMeters);
}

export function zoomToFit(lat, meters, pixels = 600) {
	return Math.log2(
		(EARTH_CIRCUMFERENCE_M * Math.cos((lat * Math.PI) / 180) * pixels) / (MAP_TILE_PX * meters)
	);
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
