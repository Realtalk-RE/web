const COS = 0.866;

export const project = (x, y, z) => [(x - y) * COS, (x + y) * 0.5 - z];

const round = (n) => Math.round(n * 100) / 100;

export const points = (corners) =>
	corners.map(([x, y, z]) => project(x, y, z).map(round).join(',')).join(' ');

export const barge = (corners) => ({ points: points(corners), tone: 'edge', line: true });

export const face = (corners, tone, extra = {}) => ({ points: points(corners), tone, ...extra });

export const TONES = {
	wallFront: 'color-mix(in srgb, var(--rt-on-cta) 82%, var(--rt-gold-1))',
	wallSide: 'color-mix(in srgb, var(--rt-map-ramp-start) 74%, var(--rt-gold-4))',
	roofTop: 'color-mix(in srgb, var(--rt-map-ramp-end) 42%, var(--rt-gold-4))',
	roofSide: 'color-mix(in srgb, var(--rt-map-ramp-end) 30%, var(--rt-gold-5))',
	edge: 'color-mix(in srgb, var(--rt-map-ramp-end) 25%, var(--rt-gold-5))',
	glass: 'var(--rt-map-ramp-2)',
	glassSide: 'var(--rt-map-ramp-3)',
	lit: 'var(--rt-gold-2)',
	door: 'var(--rt-map-ramp-4)',
	woodTop: 'var(--rt-gold-2)',
	woodFront: 'var(--rt-gold-3)',
	woodSide: 'var(--rt-gold-4)',
	concreteTop: 'color-mix(in srgb, var(--rt-map-ramp-start) 85%, var(--rt-gold-3))',
	concreteFront: 'color-mix(in srgb, var(--rt-gold-1) 62%, var(--rt-gold-5))',
	concreteSide: 'color-mix(in srgb, var(--rt-gold-1) 46%, var(--rt-gold-5))',
	grass: 'color-mix(in srgb, var(--rt-up) 75%, var(--rt-gold-2))',
	grassFront: 'color-mix(in srgb, var(--rt-up) 60%, var(--rt-gold-5))',
	soil: 'var(--rt-gold-4)',
	soilSide: 'var(--rt-gold-5)',
	leaf: 'color-mix(in srgb, var(--rt-up) 80%, var(--rt-gold-1))',
	leafDark: 'color-mix(in srgb, var(--rt-up) 70%, var(--rt-gold-5))',
	shingleTop: 'color-mix(in srgb, var(--rt-gold-4) 70%, var(--rt-gold-5))',
	shingleSide: 'var(--rt-gold-5)',
	drywall: 'var(--rt-gold-1)',
	pipe: 'var(--rt-blue)',
	sky: 'color-mix(in srgb, var(--rt-blue) 45%, var(--rt-gold-1))',
	cloud: 'var(--rt-gold-1)',
	sun: 'var(--rt-gold-2)',
	awningA: 'var(--rt-on-cta)',
	awningB: 'var(--rt-blue)',
	sign: 'var(--rt-up)',
	signSide: 'color-mix(in srgb, var(--rt-up) 40%, var(--rt-gold-5))',
	metal: 'color-mix(in srgb, var(--rt-gold-1) 60%, var(--rt-gold-5))',
	metalSide: 'color-mix(in srgb, var(--rt-gold-1) 40%, var(--rt-gold-5))',
	mail: 'var(--rt-gold-3)',
	frame: 'var(--rt-blue)',
	frameSide: 'var(--rt-map-ramp-4)',
	trim: 'var(--rt-up)',
	trimSide: 'color-mix(in srgb, var(--rt-up) 70%, var(--rt-gold-5))',
	osb: 'color-mix(in srgb, var(--rt-gold-2) 55%, var(--rt-gold-4))',
	osbSide: 'color-mix(in srgb, var(--rt-gold-3) 50%, var(--rt-gold-5))',
	siding: 'color-mix(in srgb, var(--rt-map-ramp-2) 45%, var(--rt-on-cta))',
	sidingSide: 'color-mix(in srgb, var(--rt-map-ramp-3) 55%, var(--rt-map-ramp-start))',
	lap: 'color-mix(in srgb, var(--rt-map-ramp-3) 55%, var(--rt-map-ramp-2))',
	casing: 'var(--rt-on-cta)',
	casingSide: 'color-mix(in srgb, var(--rt-map-ramp-2) 60%, var(--rt-map-ramp-start))',
	recess: 'color-mix(in srgb, var(--rt-map-ramp-end) 70%, var(--rt-gold-5))',
	glassShine: 'color-mix(in srgb, var(--rt-map-ramp-start) 80%, var(--rt-map-ramp-2))',
	pipeEdge: 'var(--rt-map-ramp-end)',
	pipeDrain: 'var(--rt-map-ramp-3)',
	wire: 'var(--rt-gold-2)',
	wireEdge: 'var(--rt-gold-5)',
	ductTop: 'color-mix(in srgb, var(--rt-map-ramp-start) 82%, var(--rt-map-ramp-end))',
	ductFront: 'color-mix(in srgb, var(--rt-map-ramp-start) 66%, var(--rt-map-ramp-end))',
	ductSide: 'color-mix(in srgb, var(--rt-map-ramp-start) 48%, var(--rt-map-ramp-end))',
	insul: 'color-mix(in srgb, var(--rt-gold-2) 55%, var(--rt-on-cta))',
	insulSide: 'color-mix(in srgb, var(--rt-gold-2) 80%, var(--rt-gold-3))',
	insulSeam: 'color-mix(in srgb, var(--rt-gold-3) 60%, var(--rt-gold-2))',
	drywallSide: 'color-mix(in srgb, var(--rt-gold-1) 72%, var(--rt-gold-4))',
	drywallTape: 'color-mix(in srgb, var(--rt-gold-1) 88%, var(--rt-gold-4))',
	plank: 'color-mix(in srgb, var(--rt-gold-4) 70%, var(--rt-gold-5))',
	plankLine: 'color-mix(in srgb, var(--rt-gold-5) 75%, var(--rt-map-ramp-end))',
	counterTop: 'color-mix(in srgb, var(--rt-map-ramp-end) 45%, var(--rt-gold-5))',
	counterSide: 'color-mix(in srgb, var(--rt-map-ramp-end) 30%, var(--rt-gold-5))',
	porcelainIn: 'color-mix(in srgb, var(--rt-map-ramp-2) 70%, var(--rt-map-ramp-3))',
	shade: 'color-mix(in srgb, var(--rt-map-ramp-end) 55%, var(--rt-gold-5))'
};

export function box(x, y, z, w, d, h, tones = {}) {
	const [x1, y1, z1] = [x + w, y + d, z + h];
	const t = { front: 'wallFront', side: 'wallSide', top: 'roofTop', ...tones };
	return [
		face(
			[
				[x, y1, z],
				[x1, y1, z],
				[x1, y1, z1],
				[x, y1, z1]
			],
			t.front
		),
		face(
			[
				[x1, y, z],
				[x1, y1, z],
				[x1, y1, z1],
				[x1, y, z1]
			],
			t.side
		),
		face(
			[
				[x, y, z1],
				[x1, y, z1],
				[x1, y1, z1],
				[x, y1, z1]
			],
			t.top,
			{ edge: Boolean(t.edge) }
		)
	];
}

export function gableX(x, y, z, w, d, h, rise, tones = {}) {
	const [x1, y1, zh, zr, ym] = [x + w, y + d, z + h, z + h + rise, y + d / 2];
	const t = {
		front: 'wallFront',
		side: 'wallSide',
		roof: 'roofTop',
		roofBack: 'roofSide',
		...tones
	};
	return [
		face(
			[
				[x, y, zh],
				[x1, y, zh],
				[x1, ym, zr],
				[x, ym, zr]
			],
			t.roofBack
		),
		face(
			[
				[x, y1, z],
				[x1, y1, z],
				[x1, y1, zh],
				[x, y1, zh]
			],
			t.front
		),
		face(
			[
				[x1, y, z],
				[x1, y1, z],
				[x1, y1, zh],
				[x1, ym, zr],
				[x1, y, zh]
			],
			t.side
		),
		face(
			[
				[x - 0.2, ym, zr],
				[x1 + 0.2, ym, zr],
				[x1 + 0.2, y1 + 0.3, zh - 0.2],
				[x - 0.2, y1 + 0.3, zh - 0.2]
			],
			t.roof,
			{ edge: true }
		),
		barge([
			[x1 + 0.2, y - 0.05, zh - 0.1],
			[x1 + 0.2, ym, zr + 0.05],
			[x1 + 0.2, y1 + 0.3, zh - 0.2]
		])
	];
}

export function gableY(x, y, z, w, d, h, rise, tones = {}) {
	const [x1, y1, zh, zr, xm] = [x + w, y + d, z + h, z + h + rise, x + w / 2];
	const t = {
		front: 'wallFront',
		side: 'wallSide',
		roof: 'roofTop',
		roofBack: 'roofSide',
		...tones
	};
	return [
		face(
			[
				[x, y, zh],
				[xm, y, zr],
				[xm, y1, zr],
				[x, y1, zh]
			],
			t.roofBack
		),
		face(
			[
				[x1, y, z],
				[x1, y1, z],
				[x1, y1, zh],
				[x1, y, zh]
			],
			t.side
		),
		face(
			[
				[x, y1, z],
				[x1, y1, z],
				[x1, y1, zh],
				[xm, y1, zr],
				[x, y1, zh]
			],
			t.front
		),
		face(
			[
				[xm, y - 0.2, zr],
				[x1 + 0.3, y - 0.2, zh - 0.2],
				[x1 + 0.3, y1 + 0.2, zh - 0.2],
				[xm, y1 + 0.2, zr]
			],
			t.roof,
			{ edge: true }
		),
		barge([
			[x - 0.05, y1 + 0.2, zh - 0.1],
			[xm, y1 + 0.2, zr + 0.05],
			[x1 + 0.3, y1 + 0.2, zh - 0.2]
		])
	];
}

export const frontPane = (x0, x1, y, z0, z1, tone = 'glass') =>
	face(
		[
			[x0, y, z0],
			[x1, y, z0],
			[x1, y, z1],
			[x0, y, z1]
		],
		tone
	);

export const sidePane = (x, y0, y1, z0, z1, tone = 'glassSide') =>
	face(
		[
			[x, y0, z0],
			[x, y1, z0],
			[x, y1, z1],
			[x, y0, z1]
		],
		tone
	);

export const archPane = (x0, x1, y, z0, z1, tone = 'glass') =>
	face(
		[
			[x0, y, z0],
			[x1, y, z0],
			[x1, y, z1],
			[(x0 + x1) / 2, y, z1 + (x1 - x0) / 2],
			[x0, y, z1]
		],
		tone
	);

export function grid(cols, rows, place) {
	const out = [];
	for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) out.push(place(c, r));
	return out;
}

export function plant(x, y, z = 0, size = 1) {
	const [cx, cy] = project(x + 0.3 * size, y + 0.3 * size, z + 0.6 * size);
	return [
		...box(x, y, z, 0.6 * size, 0.6 * size, 0.6 * size, {
			front: 'woodFront',
			side: 'woodSide',
			top: 'soil'
		}),
		{ circle: [cx, cy - 0.55 * size, 0.55 * size], tone: 'leafDark' },
		{ circle: [cx - 0.12 * size, cy - 0.7 * size, 0.38 * size], tone: 'leaf' }
	];
}

export function tree(x, y, z = 0, size = 1) {
	const [bx, by] = project(x, y, z);
	return [
		{
			points: `${bx - 0.08},${by} ${bx + 0.08},${by} ${bx + 0.08},${by - 1.4 * size} ${bx - 0.08},${by - 1.4 * size}`,
			tone: 'woodSide'
		},
		{ circle: [bx, by - 2 * size, 0.95 * size], tone: 'leafDark' },
		{ circle: [bx - 0.22 * size, by - 2.2 * size, 0.7 * size], tone: 'leaf' }
	];
}

export function awning(x0, x1, y, z, depth = 0.9, drop = 0.6, stripes = 8) {
	const out = [];
	const step = (x1 - x0) / stripes;
	for (let i = 0; i < stripes; i++) {
		const a = x0 + i * step;
		const b = a + step;
		const tone = i % 2 ? 'awningB' : 'awningA';
		out.push(
			face(
				[
					[a, y, z],
					[b, y, z],
					[b, y + depth, z - drop],
					[a, y + depth, z - drop]
				],
				tone
			),
			face(
				[
					[a, y + depth, z - drop],
					[b, y + depth, z - drop],
					[b, y + depth, z - drop - 0.25],
					[a, y + depth, z - drop - 0.25]
				],
				tone
			)
		);
	}
	out.push(
		face(
			[
				[x1, y, z],
				[x1, y + depth, z - drop],
				[x1, y + depth, z - drop - 0.25]
			],
			'awningB'
		)
	);
	return out;
}

export function parapet(x, y, z, w, d, rim = 0.28) {
	const [x1, y1] = [x + w, y + d];
	return [
		face(
			[
				[x, y, z],
				[x1, y, z],
				[x1, y1, z],
				[x, y1, z]
			],
			'wallFront',
			{ edge: true }
		),
		face(
			[
				[x + rim, y + rim, z],
				[x1 - rim, y + rim, z],
				[x1 - rim, y1 - rim, z],
				[x + rim, y1 - rim, z]
			],
			'roofSide'
		),
		face(
			[
				[x + rim, y + rim, z],
				[x1 - rim, y + rim, z],
				[x1 - rim, y + rim + 0.2, z],
				[x + rim, y + rim + 0.2, z]
			],
			'edge'
		)
	];
}
