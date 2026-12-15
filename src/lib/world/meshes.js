import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { BIOME } from './biomes.js';
import { CLAY, GROUND, GROUND_HEIGHT, KIND, SCENE } from './palette.js';

export const GROUND_TOP = 0.3;
const MAX_CITY_BUILDINGS = 3500;
const MAX_TREES = 7000;
const LISTING_CLEARANCE = 4;
export const LISTING_SCALE = 2.2;
const HEIGHT_BOOST = 1.8;

const standard = (color) =>
	new THREE.MeshStandardMaterial({ color, roughness: 1, metalness: 0, flatShading: true });

export function cellHash(a, b) {
	let h = (a * 374761393 + b * 668265263) | 0;
	h = (h ^ (h >>> 13)) * 1274126177;
	return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export function createGround({ grid, size, halfUnits }) {
	const mesh = new THREE.InstancedMesh(
		new THREE.BoxGeometry(1, 1, 1),
		new THREE.MeshStandardMaterial({ roughness: 1, flatShading: true }),
		size * size
	);
	mesh.receiveShadow = true;
	mesh.userData = { grid, size, halfUnits };
	paintGround(mesh, true);
	return mesh;
}

export function paintGround(mesh, biomesOn) {
	const { grid, size, halfUnits } = mesh.userData;
	const cell = (halfUnits * 2) / size;
	const matrix = new THREE.Matrix4();
	const color = new THREE.Color();
	const position = new THREE.Vector3();
	const scale = new THREE.Vector3();
	const rotation = new THREE.Quaternion();
	for (let row = 0; row < size; row++) {
		for (let col = 0; col < size; col++) {
			const at = row * size + col;
			const biome = grid[at];
			const isWater = biome === BIOME.WATER;
			const height = biomesOn || isWater ? GROUND_HEIGHT[biome] : GROUND_TOP;
			position.set(
				-halfUnits + (col + 0.5) * cell,
				height / 2 - 0.1,
				-halfUnits + (row + 0.5) * cell
			);
			scale.set(cell * 1.002, height + 0.2, cell * 1.002);
			matrix.compose(position, rotation, scale);
			mesh.setMatrixAt(at, matrix);
			color.set(biomesOn || isWater ? GROUND[biome] : CLAY.ground);
			mesh.setColorAt(at, color);
		}
	}
	mesh.instanceMatrix.needsUpdate = true;
	mesh.instanceColor.needsUpdate = true;
}

export function createSlab(halfUnits) {
	const edge = halfUnits * 2 + 2;
	const slab = new THREE.Mesh(new THREE.BoxGeometry(edge, 1.2, edge), standard(SCENE.slab));
	slab.position.y = -0.7;
	slab.receiveShadow = true;
	return slab;
}

export function createRoads(roads, halfUnits) {
	const limit = halfUnits * 1.02;
	const positions = [];
	const indices = [];
	let vertex = 0;
	for (const road of roads) {
		const lift = road.bridge ? 0.7 : GROUND_TOP + 0.04;
		for (let i = 0; i + 1 < road.line.length; i++) {
			const a = road.line[i];
			const b = road.line[i + 1];
			if (Math.max(Math.abs(a.x), Math.abs(a.z), Math.abs(b.x), Math.abs(b.z)) > limit) continue;
			const dx = b.x - a.x;
			const dz = b.z - a.z;
			const length = Math.hypot(dx, dz);
			if (length < 0.001) continue;
			const nx = (-dz / length) * (road.width / 2);
			const nz = (dx / length) * (road.width / 2);
			positions.push(
				a.x + nx,
				lift,
				a.z + nz,
				a.x - nx,
				lift,
				a.z - nz,
				b.x - nx,
				lift,
				b.z - nz,
				b.x + nx,
				lift,
				b.z + nz
			);
			indices.push(vertex, vertex + 2, vertex + 1, vertex, vertex + 3, vertex + 2);
			vertex += 4;
		}
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
	geometry.setIndex(indices);
	geometry.computeVertexNormals();
	const mesh = new THREE.Mesh(geometry, standard(SCENE.road));
	mesh.receiveShadow = true;
	return mesh;
}

function footprintShape(outer) {
	const points = outer.slice();
	const first = points[0];
	const last = points[points.length - 1];
	if (first.x === last.x && first.z === last.z) points.pop();
	if (points.length < 3) return null;
	return new THREE.Shape(points.map((p) => new THREE.Vector2(p.x, -p.z)));
}

export function createCityBuildings(buildings, listingSpots, halfUnits) {
	const limit = halfUnits * 1.02;
	const geometries = [];
	for (const building of buildings) {
		if (geometries.length >= MAX_CITY_BUILDINGS) break;
		const center = building.outer[0];
		if (Math.abs(center.x) > limit || Math.abs(center.z) > limit) continue;
		if (listingSpots.some((s) => Math.hypot(s.x - center.x, s.z - center.z) < LISTING_CLEARANCE)) {
			continue;
		}
		const shape = footprintShape(building.outer);
		if (!shape) continue;
		const depth = Math.max(1, (building.height / 10) * HEIGHT_BOOST - building.base / 10);
		const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
		geometry.rotateX(-Math.PI / 2);
		geometry.translate(0, GROUND_TOP + building.base / 10, 0);
		geometries.push(geometry);
	}
	if (!geometries.length) return null;
	const merged = mergeGeometries(geometries, true);
	geometries.forEach((g) => g.dispose());
	const mesh = new THREE.Mesh(merged, [standard(SCENE.cityRoof), standard(SCENE.cityBuilding)]);
	mesh.castShadow = true;
	mesh.receiveShadow = true;
	return mesh;
}

const TREE_DENSITY = {
	[BIOME.FOREST]: 0.75,
	[BIOME.PARK]: 0.3,
	[BIOME.GRASS]: 0.05,
	[BIOME.URBAN]: 0.04,
	[BIOME.FARM]: 0.01
};

export function createTrees({ grid, size, halfUnits }, listingSpots) {
	const cell = (halfUnits * 2) / size;
	const spots = [];
	for (let row = 0; row < size && spots.length < MAX_TREES; row++) {
		for (let col = 0; col < size && spots.length < MAX_TREES; col++) {
			const density = TREE_DENSITY[grid[row * size + col]] ?? 0;
			if (cellHash(row, col) > density) continue;
			const x = -halfUnits + (col + 0.15 + cellHash(col, row + 7) * 0.7) * cell;
			const z = -halfUnits + (row + 0.15 + cellHash(row + 3, col) * 0.7) * cell;
			if (listingSpots.some((s) => Math.hypot(s.x - x, s.z - z) < LISTING_CLEARANCE)) continue;
			spots.push({ x, z, tall: cellHash(row * 5, col * 3) > 0.45, forest: grid[row * size + col] });
		}
	}
	const group = new THREE.Group();
	const trunks = new THREE.InstancedMesh(
		new THREE.CylinderGeometry(0.1, 0.14, 0.5, 5),
		standard(SCENE.treeTrunk),
		spots.length
	);
	const crowns = new THREE.InstancedMesh(
		new THREE.ConeGeometry(0.55, 1.5, 6),
		standard(SCENE.treePine),
		spots.length
	);
	const matrix = new THREE.Matrix4();
	spots.forEach((spot, i) => {
		const scale = spot.tall ? 1.25 : 0.85;
		matrix.compose(
			new THREE.Vector3(spot.x, GROUND_TOP + 0.25 * scale, spot.z),
			new THREE.Quaternion(),
			new THREE.Vector3(scale, scale, scale)
		);
		trunks.setMatrixAt(i, matrix);
		matrix.compose(
			new THREE.Vector3(spot.x, GROUND_TOP + 0.5 * scale + 0.75 * scale, spot.z),
			new THREE.Quaternion(),
			new THREE.Vector3(scale, scale, scale)
		);
		crowns.setMatrixAt(i, matrix);
		crowns.setColorAt(
			i,
			new THREE.Color(spot.forest === BIOME.FOREST ? SCENE.treePine : SCENE.treeLeaf)
		);
	});
	[trunks, crowns].forEach((m) => {
		m.castShadow = true;
		group.add(m);
	});
	return group;
}

const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

function partsFor(kind, units) {
	switch (kind) {
		case 'townhouse':
			return [
				{ geometry: box(3, 1.5, 1.5), at: [0, 0.75, 0], role: 'body' },
				{ geometry: box(3.1, 0.18, 1.6), at: [0, 1.59, 0], role: 'roof' }
			];
		case 'condo': {
			const bands = [0.9, 1.7, 2.5, 3.3].map((y) => ({
				geometry: box(1.86, 0.1, 1.86),
				at: [0, y, 0],
				role: 'roof'
			}));
			return [
				{ geometry: box(1.8, 4.2, 1.8), at: [0, 2.1, 0], role: 'body' },
				{ geometry: box(1.9, 0.2, 1.9), at: [0, 4.3, 0], role: 'roof' },
				...bands
			];
		}
		case 'multifamily': {
			const height = Math.min(3.4, 1.4 + Math.max(2, units) * 0.15);
			return [
				{ geometry: box(3.4, height, 1.5), at: [0, height / 2, -0.75], role: 'body' },
				{ geometry: box(1.5, height, 2.6), at: [-0.95, height / 2, 1.3], role: 'body' },
				{ geometry: box(3.5, 0.18, 1.6), at: [0, height + 0.09, -0.75], role: 'roof' },
				{ geometry: box(1.6, 0.18, 2.7), at: [-0.95, height + 0.09, 1.3], role: 'roof' }
			];
		}
		case 'commercial':
			return [
				{ geometry: box(3.2, 1.1, 2.2), at: [0, 0.55, 0], role: 'body' },
				{ geometry: box(3.3, 0.14, 2.3), at: [0, 1.17, 0], role: 'roof' },
				{ geometry: box(3.2, 0.1, 0.7), at: [0, 0.8, 1.4], role: 'roof' }
			];
		case 'land':
			return [
				{ geometry: box(2.8, 0.1, 2.8), at: [0, 0.05, 0], role: 'body' },
				...[
					[-1.3, -1.3],
					[1.3, -1.3],
					[-1.3, 1.3],
					[1.3, 1.3]
				].map(([x, z]) => ({ geometry: box(0.12, 0.7, 0.12), at: [x, 0.35, z], role: 'roof' }))
			];
		default:
			return [
				{ geometry: box(2.2, 1.1, 1.8), at: [0, 0.55, 0], role: 'body' },
				{
					geometry: new THREE.ConeGeometry(1.75, 0.95, 4).rotateY(Math.PI / 4),
					at: [0, 1.57, 0],
					role: 'roof'
				}
			];
	}
}

export function createListingModel(listing, kind, spot) {
	const group = new THREE.Group();
	group.position.set(spot.x, GROUND_TOP, spot.z);
	group.scale.setScalar(LISTING_SCALE);
	const body = standard(KIND[kind].body);
	const roof = standard(KIND[kind].roof);
	for (const part of partsFor(kind, listing.units)) {
		const mesh = new THREE.Mesh(part.geometry, part.role === 'body' ? body : roof);
		mesh.position.set(...part.at);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		group.add(mesh);
	}
	const flag = new THREE.Group();
	const pole = new THREE.Mesh(
		new THREE.CylinderGeometry(0.05, 0.05, 2.2, 5),
		standard(SCENE.neutral)
	);
	pole.position.y = 1.1;
	const cloth = new THREE.Mesh(box(0.9, 0.55, 0.06), standard(SCENE.flag));
	cloth.position.set(0.45, 1.95, 0);
	flag.add(pole, cloth);
	flag.position.set(1.6, 0, 1.2);
	flag.visible = false;
	group.add(flag);
	const topHeight = new THREE.Box3().setFromObject(group).max.y - GROUND_TOP;
	return { group, body, roof, flag, kind, topHeight };
}
