import test from 'node:test';
import assert from 'node:assert/strict';
import {
	BIOME,
	addShoreline,
	biomeAt,
	buildBiomeGrid,
	fillRings
} from '../../src/lib/world/biomes.js';
import { makeFrame, tileOf, tilePointToLonLat, tileRange } from '../../src/lib/world/geo.js';
import {
	grossYield,
	heatColor,
	heatPosition,
	propertyKind,
	rampColor
} from '../../src/lib/world/layers.js';
import { cellHash } from '../../src/lib/world/meshes.js';

const square = (x0, z0, x1, z1) => [
	[
		{ x: x0, z: z0 },
		{ x: x1, z: z0 },
		{ x: x1, z: z1 },
		{ x: x0, z: z1 }
	]
];

test('fillRings paints only the cells inside the polygon', () => {
	const size = 10;
	const grid = new Uint8Array(size * size);
	fillRings(grid, size, 10, square(-10, -10, 0, 0), 7);
	assert.equal(grid[0], 7);
	assert.equal(grid[4 * size + 4], 7);
	assert.equal(grid[5 * size + 5], 0);
	assert.equal(grid[9 * size + 9], 0);
});

test('fillRings leaves a hole where an inner ring sits', () => {
	const size = 10;
	const grid = new Uint8Array(size * size);
	const rings = [...square(-10, -10, 10, 10), ...square(-2, -2, 2, 2)];
	fillRings(grid, size, 10, rings, 3);
	assert.equal(grid[0], 3);
	assert.equal(grid[5 * size + 5], 0);
});

test('buildBiomeGrid layers water over land and rims it with sand', () => {
	const size = 20;
	const data = {
		landcover: [{ cls: 'wood', rings: square(-10, -10, 10, 10) }],
		landuse: [{ cls: 'residential', rings: square(-10, -10, -5, 10) }],
		parks: [],
		water: [{ rings: square(0, -10, 10, 10) }]
	};
	const grid = buildBiomeGrid(data, size, 10);
	assert.equal(biomeAt(grid, size, 10, -8, 0), BIOME.URBAN);
	assert.equal(biomeAt(grid, size, 10, 5, 0), BIOME.WATER);
	assert.equal(biomeAt(grid, size, 10, -0.2, 0), BIOME.SAND);
	assert.equal(biomeAt(grid, size, 10, -3, 0), BIOME.FOREST);
});

test('addShoreline never turns rock or water into sand', () => {
	const grid = new Uint8Array([BIOME.WATER, BIOME.ROCK, BIOME.GRASS, BIOME.GRASS]);
	const out = addShoreline(grid, 2);
	assert.equal(out[0], BIOME.WATER);
	assert.equal(out[1], BIOME.ROCK);
	assert.equal(out[2], BIOME.SAND);
	assert.equal(out[3], BIOME.GRASS);
});

test('frame puts the center at the origin and north at negative z', () => {
	const frame = makeFrame({ lat: 33.4, lon: -111.8 }, 4000);
	const origin = frame.toLocal(33.4, -111.8);
	assert.ok(Math.abs(origin.x) < 1e-9 && Math.abs(origin.z) < 1e-9);
	assert.ok(frame.toLocal(33.41, -111.8).z < 0);
	assert.ok(frame.toLocal(33.4, -111.79).x > 0);
	assert.equal(frame.spanUnits, 400);
});

test('tile math round trips a coordinate through its tile', () => {
	const tile = tileOf(14, 33.4152, -111.8315);
	const corner = tilePointToLonLat(14, tile.x, tile.y, 0, 0, 4096);
	const far = tilePointToLonLat(14, tile.x, tile.y, 4096, 4096, 4096);
	assert.ok(corner.lon <= -111.8315 && far.lon >= -111.8315);
	assert.ok(corner.lat >= 33.4152 && far.lat <= 33.4152);
});

test('tileRange covers the whole frame', () => {
	const frame = makeFrame({ lat: 33.4152, lon: -111.8315 }, 4000);
	const tiles = tileRange(frame, 14);
	assert.ok(tiles.length >= 1 && tiles.length <= 9);
});

test('propertyKind maps listing types to building shapes', () => {
	assert.equal(propertyKind('Multi-Family'), 'multifamily');
	assert.equal(propertyKind('Condo'), 'condo');
	assert.equal(propertyKind('Townhouse'), 'townhouse');
	assert.equal(propertyKind('Land'), 'land');
	assert.equal(propertyKind('Single Family'), 'house');
	assert.equal(propertyKind(''), 'house');
});

test('deal heat reads rent against price and skips homes without rent', () => {
	assert.equal(grossYield({ price: 300000, rent: 2500 }), 0.1);
	assert.equal(heatPosition({ price: 300000, rent: 2500 }), 1);
	assert.equal(heatPosition({ price: 300000, rent: 1000 }), 0);
	assert.equal(heatPosition({ price: 300000 }), null);
	assert.equal(heatColor({ price: 300000 }), null);
	assert.equal(heatColor({ price: 300000, rent: 2500 }), '#1a9850');
});

test('rampColor blends between stops', () => {
	assert.equal(rampColor(['#000000', '#ffffff'], 0), '#000000');
	assert.equal(rampColor(['#000000', '#ffffff'], 1), '#ffffff');
	assert.equal(rampColor(['#000000', '#ffffff'], 0.5), '#808080');
});

test('cellHash is stable and spread over 0 to 1', () => {
	assert.equal(cellHash(3, 9), cellHash(3, 9));
	const values = Array.from({ length: 200 }, (_, i) => cellHash(i, i * 7));
	assert.ok(values.every((v) => v >= 0 && v <= 1));
	assert.ok(Math.max(...values) - Math.min(...values) > 0.5);
});
