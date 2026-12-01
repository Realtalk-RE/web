const COS = Math.sqrt(3) / 2;
const SIN = 0.5;

export const LOT = 76;
export const STREET = 24;
const PITCH = LOT + STREET;
const MIN_SIDE = 3;
const SLAB = 14;
const HEADROOM = 24;
const MARKER_REACH = 30;
const EDGE = 12;
const FLOOR = 13;
const MAX_FLOORS = 5;
const PAD_HEIGHT = 3;

const round = (n) => Math.round(n * 100) / 100;

export const project = (x, y, z = 0) => [round((x - y) * COS), round((x + y) * SIN - z)];

export const points = (corners) => corners.map((c) => project(...c).join(',')).join(' ');

const face = (material, side, corners) => ({
	material,
	side,
	points: points(corners)
});

export function box(material, x, y, z, w, d, h) {
	const top = z + h;
	return [
		face(material, 'left', [
			[x, y + d, z],
			[x + w, y + d, z],
			[x + w, y + d, top],
			[x, y + d, top]
		]),
		face(material, 'right', [
			[x + w, y, z],
			[x + w, y + d, z],
			[x + w, y + d, top],
			[x + w, y, top]
		]),
		face(material, 'top', [
			[x, y, top],
			[x + w, y, top],
			[x + w, y + d, top],
			[x, y + d, top]
		])
	];
}

export function gable(material, wall, x, y, z, w, d, rise) {
	const mid = y + d / 2;
	const peak = z + rise;
	return [
		face(material, 'top', [
			[x, y, z],
			[x + w, y, z],
			[x + w, mid, peak],
			[x, mid, peak]
		]),
		face(wall, 'right', [
			[x + w, y, z],
			[x + w, y + d, z],
			[x + w, mid, peak]
		]),
		face(material, 'left', [
			[x, y + d, z],
			[x + w, y + d, z],
			[x + w, mid, peak],
			[x, mid, peak]
		])
	];
}

const onFront = (material, x, y, z, w, h) =>
	face(material, 'flat', [
		[x, y, z],
		[x + w, y, z],
		[x + w, y, z + h],
		[x, y, z + h]
	]);

const onSide = (material, x, y, z, d, h) =>
	face(material, 'flat', [
		[x, y, z],
		[x, y + d, z],
		[x, y + d, z + h],
		[x, y, z + h]
	]);

const shadow = (x, y, w, d, reach) =>
	face('shadow', 'flat', [
		[x + w, y, PAD_HEIGHT],
		[x + w + reach, y + reach * 0.4, PAD_HEIGHT],
		[x + w + reach, y + d + reach * 0.4, PAD_HEIGHT],
		[x + reach * 0.5, y + d + reach * 0.4, PAD_HEIGHT],
		[x, y + d, PAD_HEIGHT]
	]);

function tree(x, y, size = 1) {
	const z = PAD_HEIGHT;
	return [
		shadow(x - 4 * size, y - 4 * size, 8 * size, 8 * size, 5 * size),
		...box('trunk', x - 1.5, y - 1.5, z, 3, 3, 6 * size),
		...box('leaf', x - 6 * size, y - 6 * size, z + 6 * size, 12 * size, 12 * size, 8 * size),
		...box('leaf', x - 4 * size, y - 4 * size, z + 14 * size, 8 * size, 8 * size, 6 * size)
	];
}

function house(x, y, w, d, wall, windows, roof) {
	const z = PAD_HEIGHT;
	const front = y + d;
	const side = x + w;
	return [
		...box(wall, x, y, z, w, d, 18),
		onFront('door', x + w * 0.4, front, z, 7, 11),
		onFront(windows, x + w * 0.1, front, z + 6, 7, 7),
		onFront(windows, x + w * 0.72, front, z + 6, 7, 7),
		onSide(windows, side, y + d * 0.18, z + 6, 7, 7),
		onSide(windows, side, y + d * 0.62, z + 6, 7, 7),
		...gable(roof, wall, x - 1, y - 2, z + 18, w + 2, d + 4, 14),
		...box(wall, x + w * 0.2, y + d * 0.24, z + 24, 5, 5, 11)
	];
}

function block(x, y, w, d, floors, windows, roof) {
	const z = PAD_HEIGHT;
	const height = floors * FLOOR + 4;
	const front = y + d;
	const side = x + w;
	const parts = [...box('wall', x, y, z, w, d, height)];
	for (let floor = 0; floor < floors; floor++) {
		const sill = z + 5 + floor * FLOOR;
		for (let column = 0; column < 3; column++) {
			const along = 5 + (column * (w - 10)) / 3;
			if (floor === 0 && column === 1) parts.push(onFront('door', x + along + 1, front, z, 8, 10));
			else parts.push(onFront(windows, x + along + 1, front, sill, 8, 7));
			parts.push(onSide(windows, side, y + 5 + (column * (d - 10)) / 3 + 1, sill, 7, 7));
		}
	}
	return [
		...parts,
		...box(roof, x - 2, y - 2, z + height, w + 4, d + 4, 4),
		...box('wall', x + 8, y + 8, z + height + 4, 12, 10, 7),
		...box('trunk', x + w - 14, y + 10, z + height + 4, 3, 3, 12)
	];
}

const floorsFor = (units) => Math.min(MAX_FLOORS, Math.max(2, Math.ceil(units / 2)));

const BUILDERS = {
	'single-family': ({ windows, roof }) => ({
		height: 38,
		parts: [
			shadow(16, 20, 36, 32, 16),
			...house(16, 20, 36, 32, 'wall', windows, roof),
			...tree(63, 62, 0.8)
		]
	}),
	duplex: ({ windows, roof }) => ({
		height: 38,
		parts: [
			shadow(8, 18, 60, 32, 12),
			...house(8, 18, 29, 32, 'wall', windows, roof),
			...house(40, 22, 28, 32, 'wall', windows, roof),
			...tree(14, 66, 0.6)
		]
	}),
	multifamily: ({ windows, roof, units }) => {
		const floors = floorsFor(units);
		return {
			height: floors * FLOOR + 22,
			parts: [
				shadow(14, 14, 46, 42, 14 + floors * 3),
				...block(14, 14, 46, 42, floors, windows, roof),
				...tree(66, 66, 0.6)
			]
		};
	},
	commercial: ({ windows, roof, units }) => {
		const floors = Math.min(3, floorsFor(units));
		return {
			height: floors * FLOOR + 22,
			parts: [
				shadow(10, 16, 56, 38, 18),
				...block(10, 16, 56, 38, floors, windows, roof),
				...box(roof, 12, 54, PAD_HEIGHT + 11, 52, 7, 2)
			]
		};
	},
	'short-term': ({ windows, roof }) => ({
		height: 38,
		parts: [
			shadow(14, 14, 32, 30, 14),
			...house(14, 14, 32, 30, 'wall', windows, roof),
			...box('water', 46, 50, PAD_HEIGHT, 22, 18, 1),
			...tree(62, 22, 0.9),
			...tree(14, 64, 0.6)
		]
	}),
	fixer: ({ windows, roof }) => ({
		height: 40,
		parts: [
			shadow(16, 18, 36, 32, 14),
			...house(16, 18, 36, 32, 'wall', windows, roof),
			...[18, 34, 50].flatMap((x) => box('crate', x, 56, PAD_HEIGHT, 2, 2, 28)),
			...box('crate', 16, 55, PAD_HEIGHT + 14, 38, 4, 2),
			...box('crate', 16, 55, PAD_HEIGHT + 27, 38, 4, 2),
			...box('crate', 60, 56, PAD_HEIGHT, 9, 9, 7)
		]
	}),
	land: () => ({
		height: 30,
		parts: [
			...box('soil', 10, 10, PAD_HEIGHT, 56, 56, 1),
			...[10, 28, 46, 64].flatMap((x) => box('crate', x, 64, PAD_HEIGHT, 2, 2, 9)),
			...[10, 28, 46].flatMap((y) => box('crate', 64, y, PAD_HEIGHT, 2, 2, 9)),
			...tree(24, 26, 1),
			...tree(46, 40, 0.7)
		]
	})
};

const PARKS = [
	() => [...tree(24, 28, 1), ...tree(52, 46, 0.8)],
	() => [...tree(50, 22, 0.7), ...tree(22, 52, 0.9), ...tree(56, 58, 0.6)],
	() => [...box('water', 18, 22, PAD_HEIGHT, 38, 30, 1), ...tree(60, 60, 0.7)],
	() => [...box('crate', 24, 36, PAD_HEIGHT, 26, 7, 5), ...tree(56, 20, 0.9), ...tree(18, 62, 0.6)]
];

export const kindOf = (type) => (type in BUILDERS ? type : 'single-family');

export function buildingOf({ type, units = 1, rented = false }) {
	const windows = rented ? 'glass' : 'glassoff';
	const roof = rented ? 'roof' : 'roofoff';
	return BUILDERS[kindOf(type)]({ units, windows, roof });
}

export function sideFor(count) {
	return Math.max(MIN_SIDE, Math.ceil(Math.sqrt(count)));
}

const fromBack = (a, b) => a.column + a.row - (b.column + b.row) || a.column - b.column;

function cellsOf(side) {
	return Array.from({ length: side * side }, (_, i) => ({
		column: i % side,
		row: Math.floor(i / side)
	}));
}

function centralCells(side, count) {
	const middle = (side - 1) / 2;
	const spread = (c) => Math.hypot(c.column - middle, c.row - middle);
	return cellsOf(side)
		.sort((a, b) => spread(a) - spread(b) || fromBack(b, a))
		.slice(0, count)
		.sort(fromBack);
}

const cellKey = (c) => `${c.column}:${c.row}`;

export function layoutCity(properties, { addLot = true } = {}) {
	const wanted = properties.length + (addLot ? 1 : 0);
	const side = sideFor(wanted);
	const taken = centralCells(side, wanted);
	const addCell = addLot ? taken[taken.length - 1] : null;
	const homes = addLot ? taken.slice(0, -1) : taken;
	const built = properties
		.map((property) => ({ property, building: buildingOf(property) }))
		.sort((a, b) => b.building.height - a.building.height);
	const occupants = new Map(
		homes.map((cell, i) => [cellKey(cell), { kind: 'property', ...built[i] }])
	);
	if (addCell) occupants.set(cellKey(addCell), { kind: 'add' });
	const lots = cellsOf(side)
		.sort(fromBack)
		.map((cell) => {
			const x = STREET + cell.column * PITCH;
			const y = STREET + cell.row * PITCH;
			const [left, top] = project(x, y);
			const occupant = occupants.get(cellKey(cell));
			const park = PARKS[(cell.column * 3 + cell.row * 5) % PARKS.length];
			return {
				key: cellKey(cell),
				kind: occupant?.kind ?? 'park',
				property: occupant?.property ?? null,
				height: occupant?.building?.height ?? 0,
				parts: occupant?.building?.parts ?? (occupant ? [] : park()),
				offset: [left, top]
			};
		});
	const reach = lots
		.filter((lot) => lot.kind === 'property')
		.map((lot) => lot.height + MARKER_REACH - lot.offset[1] - lotCentre()[1]);
	return { side, lots, ...groundOf(side, Math.max(HEADROOM, ...reach)) };
}

export const lotPad = () => box('pad', 0, 0, 0, LOT, LOT, PAD_HEIGHT);

export const lotCentre = (z = 0) => project(LOT / 2, LOT / 2, z);

export function groundOf(side, headroom = HEADROOM) {
	const span = side * PITCH + STREET;
	const half = span * COS;
	const lanes = Array.from({ length: side + 1 }, (_, i) => STREET / 2 + i * PITCH);
	return {
		slab: box('road', 0, 0, -SLAB, span, span, SLAB),
		lanes: lanes.flatMap((at) => [
			[project(at, 4), project(at, span - 4)],
			[project(4, at), project(span - 4, at)]
		]),
		drive: {
			from: project(lanes[1] - 5, 0, 0),
			to: project(lanes[1] - 5, span - 22, 0)
		},
		car: [...box('car', 0, 0, 1, 9, 18, 6), ...box('glassoff', 1, 5, 7, 7, 8, 4)],
		viewBox: [-half - EDGE, -headroom, half * 2 + EDGE * 2, span + SLAB + headroom + EDGE].map(
			round
		)
	};
}
