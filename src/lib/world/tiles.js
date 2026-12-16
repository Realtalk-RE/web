import { VectorTile } from '@mapbox/vector-tile';
import { PbfReader } from 'pbf';
import sources from '../../../vendor/coet-map/shared/sources.json';
import { METERS_PER_UNIT, tilePointToLonLat, tileRange } from './geo.js';

export const TILE_ZOOM = 14;
const MIN_BUILDING_AREA = 6;
const DEFAULT_BUILDING_HEIGHT = 9;
const ROAD_WIDTH = { motorway: 1.6, trunk: 1.5, primary: 1.3, secondary: 1.1, tertiary: 0.9 };
const MINOR_ROAD_WIDTH = 0.6;
const ROAD_CLASSES = new Set([
	'motorway',
	'trunk',
	'primary',
	'secondary',
	'tertiary',
	'minor',
	'service'
]);

let templateRequest;

function tileTemplate() {
	templateRequest ??= fetch(sources.tiles)
		.then((res) => res.json())
		.then((json) => json.tiles[0]);
	return templateRequest;
}

function ringArea(ring) {
	let sum = 0;
	for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
		sum += (ring[j].x - ring[i].x) * (ring[j].z + ring[i].z);
	}
	return sum / 2;
}

function localRings(feature, frame, tile) {
	const extent = feature.extent ?? 4096;
	return feature.loadGeometry().map((ring) =>
		ring.map((p) => {
			const { lat, lon } = tilePointToLonLat(TILE_ZOOM, tile.x, tile.y, p.x, p.y, extent);
			return frame.toLocal(lat, lon);
		})
	);
}

export function emptyWorld() {
	return { water: [], landcover: [], landuse: [], parks: [], buildings: [], roads: [] };
}

export function decodeTile(buffer, tile, frame, into = emptyWorld()) {
	const vt = new VectorTile(new PbfReader(buffer));
	const read = (name, take) => {
		const layer = vt.layers[name];
		if (!layer) return;
		for (let i = 0; i < layer.length; i++) take(layer.feature(i));
	};
	read('water', (f) => {
		if (f.type === 3) into.water.push({ rings: localRings(f, frame, tile) });
	});
	read('landcover', (f) => {
		if (f.type === 3) {
			into.landcover.push({ cls: f.properties.class, rings: localRings(f, frame, tile) });
		}
	});
	read('landuse', (f) => {
		if (f.type === 3) {
			into.landuse.push({ cls: f.properties.class, rings: localRings(f, frame, tile) });
		}
	});
	read('park', (f) => {
		if (f.type === 3) into.parks.push({ rings: localRings(f, frame, tile) });
	});
	read('building', (f) => {
		if (f.type !== 3) return;
		const rings = localRings(f, frame, tile);
		const outer = rings[0];
		if (!outer || Math.abs(ringArea(outer)) * METERS_PER_UNIT ** 2 < MIN_BUILDING_AREA) return;
		const height = Number(f.properties.render_height) || DEFAULT_BUILDING_HEIGHT;
		const base = Number(f.properties.render_min_height) || 0;
		into.buildings.push({ outer, height, base });
	});
	read('transportation', (f) => {
		if (f.type !== 2 || !ROAD_CLASSES.has(f.properties.class)) return;
		const width = ROAD_WIDTH[f.properties.class] ?? MINOR_ROAD_WIDTH;
		for (const line of localRings(f, frame, tile)) {
			if (line.length > 1)
				into.roads.push({ line, width, bridge: f.properties.brunnel === 'bridge' });
		}
	});
	return into;
}

export async function loadWorldTiles(frame, signal) {
	const template = await tileTemplate();
	const tiles = tileRange(frame, TILE_ZOOM);
	const buffers = await Promise.all(
		tiles.map(async (tile) => {
			const url = template.replace('{z}', TILE_ZOOM).replace('{x}', tile.x).replace('{y}', tile.y);
			const res = await fetch(url, { signal });
			if (!res.ok) return null;
			return res.arrayBuffer();
		})
	);
	const world = emptyWorld();
	buffers.forEach((buffer, i) => {
		if (buffer) decodeTile(buffer, tiles[i], frame, world);
	});
	return world;
}
