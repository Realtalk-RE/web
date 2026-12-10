const COS = Math.sqrt(3) / 2;
const SIN = 0.5;

export const LOT = 76;
export const STREET = 24;
export const PITCH = LOT + STREET;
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

const along = (axis, material, at, length, width, z, height, across = 0) =>
	axis === 'y'
		? box(material, across, at, z, width, length, height)
		: box(material, at, across, z, length, width, height);

const VEHICLES = {
	sedan: {
		length: 18,
		width: 9,
		build: (a) => [...a('car', 0, 18, 9, 1, 4), ...a('glassoff', 5, 8, 7, 5, 3, 1)]
	},
	truck: {
		length: 24,
		width: 10,
		build: (a) => [
			...a('wall', 0, 14, 10, 1, 9),
			...a('car', 14, 10, 10, 1, 6),
			...a('glassoff', 20, 3, 8, 5, 3, 1)
		]
	},
	van: {
		length: 20,
		width: 10,
		build: (a) => [...a('car', 0, 20, 10, 1, 8), ...a('glassoff', 15, 4, 8, 4, 3, 1)]
	},
	bus: {
		length: 32,
		width: 10,
		build: (a) => [...a('car', 0, 32, 10, 1, 9), ...a('glassoff', 2, 28, 10.6, 5, 3, -0.3)]
	}
};

export function vehicleOf(kind, axis) {
	const spec = VEHICLES[kind] ?? VEHICLES.sedan;
	const place = (...args) => along(axis, ...args);
	return { parts: spec.build(place), length: spec.length, width: spec.width };
}

const laneAt = (index) => STREET / 2 + index * PITCH;
const spanOf = (side) => side * PITCH + STREET;
const TRACK_WIDTH = 12;
const TRAIN_CAR = 16;
const TRAIN_GAP = 2;
const TRAIN_WIDTH = 9;
const VIEW_MARGIN = 40;
const PLANE_SLOPE = SIN / COS;
const PLANE_ALTITUDE = 0.95;
const SLIPS = [14, 33, 52];
const CACTUS_ODDS = 10;

export function trafficOf(side, scene) {
	const span = spanOf(side);
	const interior = Math.max(1, side - 1);
	return scene.vehicles.map((vehicle, i) => {
		const axis = i % 2 === 0 ? 'y' : 'x';
		const { parts, length, width } = vehicleOf(vehicle.kind, axis);
		const lead = laneAt(1 + (Math.floor(i / 2) % interior)) - width / 2;
		const end = span - 4 - length;
		const forward =
			axis === 'y'
				? [
						[lead, 4],
						[lead, end]
					]
				: [
						[4, lead],
						[end, lead]
					];
		const [from, to] = vehicle.reverse ? [...forward].reverse() : forward;
		return {
			key: `vehicle-${i}`,
			parts,
			tint: vehicle.tint,
			from: project(...from),
			to: project(...to),
			seconds: vehicle.seconds,
			delay: vehicle.delay
		};
	});
}

export function trainOf(side, train) {
	if (!train) return null;
	const span = spanOf(side);
	const centre = laneAt(side);
	const lead = centre - TRAIN_WIDTH / 2;
	const carriages = Array.from({ length: train.cars }, (_, i) => {
		const at = i * (TRAIN_CAR + TRAIN_GAP);
		return i === 0
			? [
					...along('x', 'car', at, TRAIN_CAR, TRAIN_WIDTH, 1, 8, lead),
					...along('x', 'glass', at + TRAIN_CAR - 5, 4, TRAIN_WIDTH - 2, 5, 3, lead + 1)
				]
			: [
					...along('x', 'wall', at, TRAIN_CAR, TRAIN_WIDTH, 1, 7, lead),
					...along('x', 'car', at, TRAIN_CAR, TRAIN_WIDTH, 8, 1, lead)
				];
	});
	const length = train.cars * (TRAIN_CAR + TRAIN_GAP);
	return {
		tint: train.tint,
		parts: carriages.flat(),
		track: box('rail', 0, centre - TRACK_WIDTH / 2, 0, span, TRACK_WIDTH, 0.6),
		from: project(-length, 0),
		to: project(span, 0)
	};
}

export function planeOf(viewBox, plane) {
	if (!plane) return null;
	const [left, top, width, height] = viewBox;
	const reach = width + VIEW_MARGIN * 2;
	const startY = top + height * PLANE_ALTITUDE;
	return {
		tint: plane.tint,
		parts: [
			...box('wall', 0, 0, 0, 5, 26, 5),
			...box('glass', 0.5, 0, 3, 4, 3, 2),
			...box('roof', -10, 9, 1, 25, 8, 1),
			...box('roof', 0, 22, 1, 5, 4, 7),
			...box('wall', 1.5, 20, 4, 2, 6, 6)
		],
		from: [left - VIEW_MARGIN, startY].map(round),
		to: [left + width + VIEW_MARGIN, startY - reach * PLANE_SLOPE].map(round)
	};
}

function yacht(x, size, sail) {
	const y = 10;
	const z = PAD_HEIGHT + 1;
	return [
		...box('wall', x, y, z, 9, 22 * size, 4),
		...box('roof', x - 0.4, y + 4 * size, z + 3, 9.8, 2, 1),
		...(sail
			? [
					...box('trunk', x + 4, y + 9 * size, z + 4, 1.5, 1.5, 22),
					...box('sail', x + 4.2, y + 9 * size, z + 8, 1, 10 * size, 16)
				]
			: [
					...box('glass', x + 1.5, y + 8 * size, z + 4, 6, 9 * size, 4),
					...box('roof', x + 1, y + 7 * size, z + 8, 7, 11 * size, 1)
				])
	];
}

function marinaLot(marina) {
	const docks = [
		...box('water', 6, 6, PAD_HEIGHT, 64, 64, 1),
		...box('dock', 6, 64, PAD_HEIGHT, 64, 6, 2),
		...[SLIPS[0] + 10, SLIPS[1] + 10].flatMap((x) => box('dock', x, 8, PAD_HEIGHT + 1, 2, 56, 1))
	];
	return {
		kind: 'marina',
		tint: marina.tint,
		parts: docks,
		yachts: marina.yachts.slice(0, SLIPS.length).map((boat, i) => ({
			key: `yacht-${i}`,
			parts: yacht(SLIPS[i], boat.size, boat.sail),
			order: i
		}))
	};
}

function cactus(x, y, size = 1) {
	const z = PAD_HEIGHT;
	return [
		shadow(x - 3 * size, y - 3 * size, 6 * size, 6 * size, 4 * size),
		...box('cactus', x - 2, y - 2, z, 4, 4, 16 * size),
		...box('cactus', x - 8 * size, y - 2, z + 7 * size, 6 * size, 4, 3 * size),
		...box('cactus', x - 8 * size, y - 2, z + 7 * size, 3 * size, 4, 9 * size)
	];
}

const CACTUS_PARKS = [
	() => [...cactus(24, 28, 1), ...cactus(52, 46, 0.8)],
	() => [
		...box('soil', 14, 20, PAD_HEIGHT, 48, 40, 1),
		...cactus(30, 36, 1.1),
		...cactus(54, 24, 0.7)
	],
	() => [...cactus(50, 22, 0.8), ...cactus(22, 52, 1), ...cactus(56, 58, 0.6)]
];

const cactusShare = (cell) => ((cell.column * 7 + cell.row * 11) % CACTUS_ODDS) / CACTUS_ODDS;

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

export function layoutCity(properties, { addLot = true, scene = null } = {}) {
	const occupied = properties.length + (addLot ? 1 : 0);
	const side = sideFor(occupied + (scene?.marinas.length ?? 0));
	const taken = centralCells(side, occupied);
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
			const pool = scene && scene.cactusShare > cactusShare(cell) ? CACTUS_PARKS : PARKS;
			const park = pool[(cell.column * 3 + cell.row * 5) % pool.length];
			return {
				tint: occupant?.property ? (scene?.tints[occupant.property.market] ?? null) : null,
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
	const ground = groundOf(side, Math.max(HEADROOM, ...reach));
	return { side, lots, ...ground, ...sceneOf(side, lots, ground, scene) };
}

function sceneOf(side, lots, ground, scene) {
	if (!scene) return {};
	const parks = lots.filter((lot) => lot.kind === 'park');
	scene.marinas.forEach((marina, i) => {
		const lot = parks[Math.floor((parks.length * (i + 1)) / (scene.marinas.length + 1))];
		if (lot) Object.assign(lot, marinaLot(marina));
	});
	return {
		traffic: trafficOf(side, scene),
		train: trainOf(side, scene.train),
		plane: planeOf(ground.viewBox, scene.plane)
	};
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
