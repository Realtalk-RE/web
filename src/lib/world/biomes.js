export const BIOME = {
	GRASS: 1,
	URBAN: 2,
	FOREST: 3,
	SAND: 4,
	WATER: 5,
	FARM: 6,
	ROCK: 7,
	PARK: 8
};

const LANDCOVER = {
	grass: BIOME.GRASS,
	wood: BIOME.FOREST,
	sand: BIOME.SAND,
	rock: BIOME.ROCK,
	farmland: BIOME.FARM,
	wetland: BIOME.GRASS,
	ice: BIOME.ROCK
};

const URBAN_LANDUSE = new Set([
	'residential',
	'commercial',
	'industrial',
	'retail',
	'railway',
	'garages',
	'neighbourhood',
	'suburb',
	'quarter'
]);

const PARK_LANDUSE = new Set(['cemetery', 'playground', 'pitch', 'garden', 'recreation_ground']);

export function biomeOfLandcover(cls) {
	return LANDCOVER[cls] ?? BIOME.GRASS;
}

export function biomeOfLandUse(cls) {
	if (URBAN_LANDUSE.has(cls)) return BIOME.URBAN;
	if (PARK_LANDUSE.has(cls)) return BIOME.PARK;
	return null;
}

export function fillRings(grid, size, halfUnits, rings, value) {
	const cell = (halfUnits * 2) / size;
	let minZ = Infinity;
	let maxZ = -Infinity;
	for (const ring of rings) {
		for (const point of ring) {
			if (point.z < minZ) minZ = point.z;
			if (point.z > maxZ) maxZ = point.z;
		}
	}
	const firstRow = Math.max(0, Math.floor((minZ + halfUnits) / cell));
	const lastRow = Math.min(size - 1, Math.floor((maxZ + halfUnits) / cell));
	for (let row = firstRow; row <= lastRow; row++) {
		const z = (row + 0.5) * cell - halfUnits;
		const crossings = [];
		for (const ring of rings) {
			for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
				const a = ring[i];
				const b = ring[j];
				if (a.z > z === b.z > z) continue;
				crossings.push(a.x + ((z - a.z) / (b.z - a.z)) * (b.x - a.x));
			}
		}
		crossings.sort((p, q) => p - q);
		for (let k = 0; k + 1 < crossings.length; k += 2) {
			const from = Math.max(0, Math.ceil((crossings[k] + halfUnits) / cell - 0.5));
			const to = Math.min(size - 1, Math.floor((crossings[k + 1] + halfUnits) / cell - 0.5));
			for (let col = from; col <= to; col++) grid[row * size + col] = value;
		}
	}
}

export function buildBiomeGrid(data, size, halfUnits) {
	const grid = new Uint8Array(size * size).fill(BIOME.GRASS);
	for (const area of data.landcover) {
		fillRings(grid, size, halfUnits, area.rings, biomeOfLandcover(area.cls));
	}
	for (const area of data.landuse) {
		const biome = biomeOfLandUse(area.cls);
		if (biome) fillRings(grid, size, halfUnits, area.rings, biome);
	}
	for (const area of data.parks) {
		fillRings(grid, size, halfUnits, area.rings, BIOME.PARK);
	}
	for (const area of data.water) {
		fillRings(grid, size, halfUnits, area.rings, BIOME.WATER);
	}
	return addShoreline(grid, size);
}

export function addShoreline(grid, size) {
	const out = grid.slice();
	for (let row = 0; row < size; row++) {
		for (let col = 0; col < size; col++) {
			const at = row * size + col;
			if (grid[at] === BIOME.WATER || grid[at] === BIOME.ROCK) continue;
			const wet =
				(col > 0 && grid[at - 1] === BIOME.WATER) ||
				(col < size - 1 && grid[at + 1] === BIOME.WATER) ||
				(row > 0 && grid[at - size] === BIOME.WATER) ||
				(row < size - 1 && grid[at + size] === BIOME.WATER);
			if (wet) out[at] = BIOME.SAND;
		}
	}
	return out;
}

export function biomeAt(grid, size, halfUnits, x, z) {
	const cell = (halfUnits * 2) / size;
	const col = Math.floor((x + halfUnits) / cell);
	const row = Math.floor((z + halfUnits) / cell);
	if (col < 0 || row < 0 || col >= size || row >= size) return BIOME.GRASS;
	return grid[row * size + col];
}
