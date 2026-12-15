export const METERS_PER_UNIT = 10;
const METERS_PER_DEGREE_LAT = 110540;
const METERS_PER_DEGREE_LON_EQUATOR = 111320;

export function makeFrame(center, spanMeters) {
	const metersPerDegreeLon = METERS_PER_DEGREE_LON_EQUATOR * Math.cos((center.lat * Math.PI) / 180);
	const halfLat = spanMeters / 2 / METERS_PER_DEGREE_LAT;
	const halfLon = spanMeters / 2 / metersPerDegreeLon;
	return {
		center,
		spanMeters,
		spanUnits: spanMeters / METERS_PER_UNIT,
		bbox: {
			south: center.lat - halfLat,
			north: center.lat + halfLat,
			west: center.lon - halfLon,
			east: center.lon + halfLon
		},
		toLocal(lat, lon) {
			return {
				x: ((lon - center.lon) * metersPerDegreeLon) / METERS_PER_UNIT,
				z: ((center.lat - lat) * METERS_PER_DEGREE_LAT) / METERS_PER_UNIT
			};
		}
	};
}

export function insideFrame(frame, lat, lon) {
	const { south, north, west, east } = frame.bbox;
	return lat >= south && lat <= north && lon >= west && lon <= east;
}

export function tileOf(zoom, lat, lon) {
	const n = 2 ** zoom;
	const x = Math.floor(((lon + 180) / 360) * n);
	const sinLat = Math.sin((lat * Math.PI) / 180);
	const y = Math.floor((0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * n);
	return { x: Math.max(0, Math.min(n - 1, x)), y: Math.max(0, Math.min(n - 1, y)) };
}

export function tilePointToLonLat(zoom, tileX, tileY, px, py, extent) {
	const n = 2 ** zoom;
	const lon = ((tileX + px / extent) / n) * 360 - 180;
	const lat =
		(Math.atan(Math.sinh(Math.PI * (1 - (2 * (tileY + py / extent)) / n))) * 180) / Math.PI;
	return { lat, lon };
}

export function tileRange(frame, zoom) {
	const northWest = tileOf(zoom, frame.bbox.north, frame.bbox.west);
	const southEast = tileOf(zoom, frame.bbox.south, frame.bbox.east);
	const tiles = [];
	for (let x = northWest.x; x <= southEast.x; x++) {
		for (let y = northWest.y; y <= southEast.y; y++) tiles.push({ x, y });
	}
	return tiles;
}
