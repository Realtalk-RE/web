import { project } from './iso.js';

export const BLUE = {
	top: 'var(--rt-map-ramp-3)',
	front: 'var(--rt-map-ramp-4)',
	side: 'var(--rt-map-ramp-end)',
	hi: 'var(--rt-map-ramp-2)'
};
export const GOLD = {
	top: 'var(--rt-gold-2)',
	front: 'var(--rt-gold-3)',
	side: 'var(--rt-gold-4)',
	hi: 'var(--rt-gold-1)'
};
export const PAPER = {
	top: 'var(--rt-map-ramp-start)',
	front: 'var(--rt-map-ramp-2)',
	side: 'var(--rt-map-ramp-3)',
	hi: 'var(--rt-on-cta)'
};

const pt = (x, y, z) => project(x, y, z).map((n) => Math.round(n * 100) / 100);
const poly = (corners, fill) => ({
	points: corners.map((c) => pt(...c).join(',')).join(' '),
	fill
});

const overlay = (corners, kind, opacity = 1) => ({
	...poly(corners, `url(#{id}-${kind})`),
	overlay: true,
	opacity
});

const edge = (a, b, color, width = 0.1, opacity = 0.85) => ({
	path: `M ${pt(...a).join(',')} L ${pt(...b).join(',')}`,
	fill: 'none',
	stroke: color,
	width,
	opacity,
	round: true
});

export function cube(x, y, z, w, d, h, pal) {
	const [x1, y1, z1] = [x + w, y + d, z + h];
	const front = [
		[x, y1, z],
		[x1, y1, z],
		[x1, y1, z1],
		[x, y1, z1]
	];
	const side = [
		[x1, y, z],
		[x1, y1, z],
		[x1, y1, z1],
		[x1, y, z1]
	];
	const top = [
		[x, y, z1],
		[x1, y, z1],
		[x1, y1, z1],
		[x, y1, z1]
	];
	const bevel = Math.min(w, d, h) > 0.2;
	return [
		poly(front, pal.front),
		poly(side, pal.side),
		poly(top, pal.top),
		overlay(front, 'shade', 0.55),
		overlay(side, 'shade', 0.7),
		overlay(top, 'sheen', 0.9),
		...(bevel
			? [
					edge([x, y1, z1], [x1, y1, z1], pal.hi, 0.1, 0.95),
					edge([x1, y1, z1], [x1, y, z1], pal.hi, 0.08, 0.7),
					edge([x, y1, z1], [x, y1, z], pal.hi, 0.07, 0.55),
					edge([x1, y1, z1], [x1, y1, z], pal.hi, 0.06, 0.4)
				]
			: [])
	];
}

export function gable(x, y, z, w, d, rise, pal, wall = pal) {
	const over = 0.3;
	const thick = 0.2;
	const [x1, y1, xm, zr] = [x + w, y + d, x + w / 2, z + rise];
	const [xa, xb, ya, yb] = [x - over, x1 + over, y - over, y1 + over];
	const drop = (rise / (w / 2)) * (w / 2 + over);
	const ze = zr - drop;
	const gableEnd = [
		[x, y1, z],
		[x1, y1, z],
		[xm, y1, zr]
	];
	const leftTop = [
		[xa, ya, ze],
		[xm, ya, zr],
		[xm, yb, zr],
		[xa, yb, ze]
	];
	const rightTop = [
		[xm, ya, zr],
		[xb, ya, ze],
		[xb, yb, ze],
		[xm, yb, zr]
	];
	const leftLip = [
		[xa, yb, ze],
		[xm, yb, zr],
		[xm, yb, zr - thick],
		[xa, yb, ze - thick]
	];
	const rightLip = [
		[xm, yb, zr],
		[xb, yb, ze],
		[xb, yb, ze - thick],
		[xm, yb, zr - thick]
	];
	const eave = [
		[xb, ya, ze],
		[xb, yb, ze],
		[xb, yb, ze - thick],
		[xb, ya, ze - thick]
	];
	return [
		poly(gableEnd, wall.front),
		overlay(gableEnd, 'shade', 0.6),
		poly(leftTop, pal.front),
		overlay(leftTop, 'shade', 0.5),
		poly(leftLip, pal.side),
		poly(rightTop, pal.top),
		overlay(rightTop, 'sheen', 0.9),
		poly(rightLip, pal.side),
		poly(eave, pal.side),
		overlay(eave, 'shade', 0.6),
		edge([xm, yb, zr], [xb, yb, ze], pal.hi, 0.1, 0.9),
		edge([xm, ya, zr], [xm, yb, zr], pal.hi, 0.12, 0.9),
		edge([xb, yb, ze], [xb, ya, ze], pal.hi, 0.09, 0.8),
		edge([xa, yb, ze], [xm, yb, zr], pal.hi, 0.08, 0.6)
	];
}

export function coin(x, y, z, r, h, pal) {
	const [cx, cyTop] = pt(x, y, z + h);
	const [, cyBot] = pt(x, y, z);
	const rx = r * 1.2247;
	const ry = r * 0.7071;
	return [
		{ ellipse: [cx, cyBot, rx, ry], fill: pal.side },
		{ rect: [cx - rx, cyTop, rx * 2, cyBot - cyTop], fill: pal.side },
		{ rect: [cx - rx, cyTop, rx * 2, cyBot - cyTop], fill: `url(#{id}-roundX)`, overlay: true },
		{ ellipse: [cx, cyTop, rx, ry], fill: pal.top },
		{ ellipse: [cx, cyTop, rx, ry], fill: `url(#{id}-sheen)`, overlay: true },
		{ ellipse: [cx, cyTop, rx * 0.7, ry * 0.7], fill: 'none', stroke: pal.front, width: 0.16 },
		{
			ellipse: [cx, cyTop, rx * 0.97, ry * 0.97],
			fill: 'none',
			stroke: pal.hi,
			width: 0.09,
			opacity: 0.8
		}
	];
}

export function ball(x, y, z, r, pal) {
	const [cx, cy] = pt(x, y, z);
	return [
		{ circle: [cx, cy, r], fill: pal.front },
		{ circle: [cx - r * 0.12, cy - r * 0.16, r * 0.8], fill: pal.top },
		{ circle: [cx, cy, r], fill: `url(#{id}-orb)`, overlay: true },
		{
			ellipse: [cx - r * 0.36, cy - r * 0.42, r * 0.26, r * 0.17],
			fill: pal.hi,
			opacity: 0.95,
			blur: 'soft'
		}
	];
}

export function extrude(d, dx, dy, pal) {
	return [
		{ path: d, fill: pal.side, offset: [dx, dy] },
		{ path: d, fill: pal.front },
		{ path: d, fill: `url(#{id}-sheen)`, overlay: true, opacity: 0.8 },
		{ path: d, fill: 'none', stroke: pal.hi, width: 0.12, opacity: 0.55, round: true }
	];
}

const floor = (x, y, w, d) => ({
	...poly(
		[
			[x + 0.3, y + 0.3, 0],
			[x + w, y + 0.3, 0],
			[x + w, y + d, 0],
			[x + 0.3, y + d, 0]
		],
		'shadow'
	),
	blur: 'blur'
});

const ART = {
	house: () => [
		floor(-0.4, -0.4, 4.2, 4.2),
		...cube(0, 0, 0, 3.4, 3.4, 2.4, BLUE),
		...cube(0.85, 3.4, 0, 1.1, 0.14, 1.6, GOLD),
		poly(
			[
				[1.0, 3.54, 0],
				[1.75, 3.54, 0],
				[1.75, 3.54, 1.35],
				[1.0, 3.54, 1.35]
			],
			BLUE.side
		),
		{ circle: [...pt(1.62, 3.54, 0.7).slice(0, 2), 0.09], fill: GOLD.hi },
		...cube(2.3, 3.4, 0.9, 0.8, 0.14, 0.8, PAPER),
		...cube(3.4, 0.9, 1.0, 0.14, 1.3, 0.95, PAPER),
		poly(
			[
				[3.54, 1.05, 1.1],
				[3.54, 2.15, 1.1],
				[3.54, 2.15, 1.85],
				[3.54, 1.05, 1.85]
			],
			BLUE.top
		),
		overlay(
			[
				[3.54, 1.05, 1.1],
				[3.54, 2.15, 1.1],
				[3.54, 2.15, 1.85],
				[3.54, 1.05, 1.85]
			],
			'sheen',
			0.9
		),
		...gable(0, 0, 2.4, 3.4, 3.4, 1.8, GOLD, BLUE)
	],
	key: () => [
		floor(-0.5, -0.5, 5, 3),
		...cube(1.6, 0.6, 0, 3.2, 0.8, 0.5, GOLD),
		...cube(3.6, 1.4, 0, 0.5, 0.7, 0.5, GOLD),
		...cube(4.3, 1.4, 0, 0.5, 0.5, 0.5, GOLD),
		...coin(0.8, 1.0, 0, 1.4, 0.5, GOLD),
		...coin(0.8, 1.0, 0.5, 0.55, 0.02, BLUE)
	],
	shield: () => [
		floor(-0.6, -0.6, 4, 4),
		...extrude(
			'M 0,-4.6 L 3.4,-3.4 L 3.4,-0.6 Q 3.4,2.2 0,3.6 Q -3.4,2.2 -3.4,-0.6 L -3.4,-3.4 Z',
			0.9,
			0.6,
			BLUE
		),
		{ path: 'M 0,-3.7 L 2.55,-2.8 L 2.55,-0.6 Q 2.55,1.5 0,2.7 Z', fill: BLUE.top },
		{ path: 'M 0,-3.7 L -2.55,-2.8 L -2.55,-0.6 Q -2.55,1.5 0,2.7 Z', fill: BLUE.hi },
		{
			path: 'M 0,-3.7 L 2.55,-2.8 L 2.55,-0.6 Q 2.55,1.5 0,2.7 Z',
			fill: 'url(#{id}-shade)',
			overlay: true,
			opacity: 0.5
		},
		{
			path: 'M -1.5,-0.2 L -0.3,1.1 L 1.8,-1.4',
			fill: 'none',
			stroke: GOLD.side,
			width: 0.95,
			offset: [0.25, 0.3]
		},
		{ path: 'M -1.5,-0.4 L -0.3,0.9 L 1.8,-1.6', fill: 'none', stroke: GOLD.top, width: 0.85 },
		{
			path: 'M -1.5,-0.55 L -0.3,0.75 L 1.8,-1.75',
			fill: 'none',
			stroke: GOLD.hi,
			width: 0.2,
			opacity: 0.8
		}
	],
	bank: () => [
		floor(-0.4, -0.4, 4.6, 3.6),
		...cube(0, 0, 0, 3.8, 2.8, 0.5, BLUE),
		...coin(0.7, 2.1, 0.5, 0.35, 2, PAPER),
		...coin(1.9, 2.1, 0.5, 0.35, 2, PAPER),
		...coin(3.1, 2.1, 0.5, 0.35, 2, PAPER),
		...cube(0, 0, 2.5, 3.8, 2.8, 0.4, BLUE),
		...gable(0, 0, 2.9, 3.8, 2.8, 1.2, GOLD, BLUE)
	],
	coins: () => [
		floor(-0.6, -0.6, 4.6, 3.6),
		...coin(2.8, 1.2, 0, 1.2, 0.45, BLUE),
		...coin(1.0, 1.4, 0, 1.2, 0.45, GOLD),
		...coin(1.0, 1.4, 0.45, 1.2, 0.45, GOLD),
		...coin(1.0, 1.4, 0.9, 1.2, 0.45, GOLD),
		...coin(2.8, 1.2, 0.45, 1.2, 0.45, BLUE)
	],
	chart: () => [
		floor(-0.4, -0.4, 4.6, 2),
		...cube(0, 0, 0, 1, 1, 1.4, BLUE),
		...cube(1.4, 0, 0, 1, 1, 2.6, BLUE),
		...cube(2.8, 0, 0, 1, 1, 3.8, GOLD),
		{
			path: 'M -2.6,-2.6 L 0.4,-4.6 L 1.2,-3.4 L 3.4,-6.2',
			fill: 'none',
			stroke: GOLD.top,
			width: 0.55
		},
		{ path: 'M 3.9,-6.9 L 3.6,-5.1 L 2.4,-5.9 Z', fill: GOLD.top },
		{ path: 'M 3.9,-6.9 L 3.6,-5.1', fill: 'none', stroke: GOLD.hi, width: 0.12, opacity: 0.8 }
	],
	loop: () => [
		floor(-0.6, -0.6, 4.4, 4.4),
		{ ellipse: [0, 1.6, 3.4, 2.0], fill: 'none', stroke: BLUE.side, width: 1.3, offset: [0, 0.5] },
		{ ellipse: [0, 1.6, 3.4, 2.0], fill: 'none', stroke: BLUE.top, width: 1.3 },
		{ path: 'M 3.4,0.1 L 4.6,1.9 L 2.2,1.9 Z', fill: GOLD.top },
		{ path: 'M -3.4,3.1 L -4.6,1.3 L -2.2,1.3 Z', fill: GOLD.top },
		...ball(1.6, 1.6, 0.9, 0.9, GOLD)
	],
	layers: () => [
		floor(-0.4, -0.4, 4, 4),
		...cube(0, 0, 0, 3.2, 3.2, 0.5, BLUE),
		...cube(0, 0, 0.9, 3.2, 3.2, 0.5, GOLD),
		...cube(0, 0, 1.8, 3.2, 3.2, 0.5, BLUE)
	],
	people: () => [
		floor(-0.6, -0.6, 4.4, 2.6),
		...coin(0.8, 0.8, 0, 0.8, 1.6, BLUE),
		...ball(0.8, 0.8, 2.6, 0.9, BLUE),
		...coin(2.6, 1.2, 0, 0.8, 1.3, GOLD),
		...ball(2.6, 1.2, 2.2, 0.85, GOLD)
	],
	calendar: () => [
		floor(-0.4, -0.4, 4.2, 2),
		...cube(0, 0, 0, 3.4, 0.7, 3.2, BLUE),
		poly(
			[
				[0.3, 0.7, 0.3],
				[3.1, 0.7, 0.3],
				[3.1, 0.7, 2.4],
				[0.3, 0.7, 2.4]
			],
			PAPER.top
		),
		...[0.6, 1.4, 2.2].flatMap((x) =>
			cube(x + 0.2, 0.3, 0.6, 0.5, 0.05, 0.5, { front: BLUE.hi, side: BLUE.hi, top: BLUE.hi })
		),
		...coin(0.9, 0.35, 3.2, 0.22, 0.5, GOLD),
		...coin(2.5, 0.35, 3.2, 0.22, 0.5, GOLD)
	],
	clock: () => [
		floor(-0.6, -0.6, 4, 4),
		...coin(1.4, 1.4, 0, 2.1, 0.7, BLUE),
		{
			path: 'M 0,-0.8 L 0,-2.2 M 0,-0.8 L 1.4,-0.4',
			fill: 'none',
			stroke: GOLD.top,
			width: 0.45,
			at: [1.4, 1.4, 0.7]
		},
		...ball(1.4, 1.4, 0.95, 0.25, GOLD)
	],
	book: () => [
		floor(-0.4, -0.4, 4.2, 3.4),
		...cube(0, 0, 0, 3.4, 2.6, 0.3, BLUE),
		...cube(0.1, 0.1, 0.3, 3.2, 2.4, 0.6, PAPER),
		...cube(0, 0, 0.9, 3.4, 2.6, 0.3, BLUE),
		...cube(1.4, 0, 1.2, 0.5, 2.6, 0.08, GOLD)
	],
	pin: () => [
		floor(-0.4, -0.4, 4.4, 3.6),
		...cube(0, 0, 0, 3.6, 2.8, 0.25, PAPER),
		poly(
			[
				[0.4, 0.4, 0.26],
				[2.2, 0.4, 0.26],
				[3.2, 2.4, 0.26],
				[1.2, 2.4, 0.26]
			],
			BLUE.hi
		),
		{ path: 'M -0.55,-2.1 L 0,0 L 0.55,-2.1 Z', fill: GOLD.side, at: [1.8, 1.4, 0.25] },
		...ball(1.8, 1.4, 3.2, 1.0, GOLD)
	],
	sheet: () => [
		floor(-0.4, -0.4, 4.2, 2),
		...cube(0, 0, 0, 3, 0.4, 3.8, PAPER),
		...[0, 1, 2, 3].map((r) =>
			poly(
				[
					[0.4, 0.4, 3.1 - r * 0.7],
					[2.6 - (r % 2) * 0.8, 0.4, 3.1 - r * 0.7],
					[2.6 - (r % 2) * 0.8, 0.4, 2.85 - r * 0.7],
					[0.4, 0.4, 2.85 - r * 0.7]
				],
				BLUE.front
			)
		),
		...coin(3.1, 1.6, 0, 0.9, 0.35, GOLD)
	],
	star: () => [
		floor(-0.6, -0.6, 4, 4),
		...extrude(
			'M 0,-4.2 L 1.2,-1.4 L 4.2,-1.2 L 1.9,0.8 L 2.6,3.8 L 0,2.2 L -2.6,3.8 L -1.9,0.8 L -4.2,-1.2 L -1.2,-1.4 Z',
			0.7,
			0.55,
			GOLD
		),
		{ path: 'M 0,-4.2 L 1.2,-1.4 L 0,-0.6 Z', fill: GOLD.hi }
	],
	search: () => [
		floor(-0.6, -0.6, 4.4, 3.6),
		...cube(2.2, 1.6, 0, 2.2, 0.7, 0.6, GOLD),
		...coin(1.2, 1.0, 0, 1.7, 0.6, BLUE),
		{ ellipse: [0, 0, 1.25, 0.72], fill: BLUE.hi, at: [1.2, 1.0, 0.6] }
	],
	scale: () => [
		floor(-0.6, -0.6, 4.4, 3),
		...coin(1.8, 1.2, 0, 1.2, 0.3, BLUE),
		...cube(1.6, 1.0, 0.3, 0.4, 0.4, 2.8, BLUE),
		...cube(-0.6, 1.0, 3.0, 4.8, 0.4, 0.3, GOLD),
		...coin(-0.2, 1.2, 1.9, 0.9, 0.2, GOLD),
		...coin(3.8, 1.2, 1.5, 0.9, 0.2, GOLD),
		...ball(3.8, 1.2, 2.2, 0.5, BLUE)
	],
	briefcase: () => [
		floor(-0.4, -0.4, 4.4, 2.4),
		...cube(1.2, 0.6, 2.6, 1.2, 0.3, 0.6, GOLD),
		...cube(0, 0, 0, 3.6, 1.6, 2.6, BLUE),
		...cube(1.5, 1.6, 1.2, 0.6, 0.08, 0.5, GOLD)
	],
	calculator: () => [
		floor(-0.4, -0.4, 3.6, 4.2),
		...cube(0, 0, 0, 2.8, 3.4, 0.5, BLUE),
		poly(
			[
				[0.3, 0.3, 0.51],
				[2.5, 0.3, 0.51],
				[2.5, 1.1, 0.51],
				[0.3, 1.1, 0.51]
			],
			PAPER.top
		),
		...[0, 1, 2].flatMap((c) =>
			[0, 1].flatMap((r) =>
				cube(0.3 + c * 0.8, 1.5 + r * 0.9, 0.5, 0.5, 0.6, 0.25, r === 1 && c === 2 ? GOLD : PAPER)
			)
		)
	],
	mail: () => [
		floor(-0.4, -0.4, 4.4, 2),
		...cube(0, 0, 0, 3.6, 0.5, 2.4, PAPER),
		poly(
			[
				[0, 0.5, 2.4],
				[1.8, 0.5, 1.1],
				[3.6, 0.5, 2.4]
			],
			BLUE.front
		),
		...coin(3.1, 0.3, 2.0, 0.5, 0.15, GOLD)
	],
	help: () => [
		floor(-0.6, -0.6, 4, 3),
		...extrude(
			'M -3.4,-3.6 Q -3.4,-5 -2,-5 L 2,-5 Q 3.4,-5 3.4,-3.6 L 3.4,-0.4 Q 3.4,1 2,1 L -0.6,1 L -2.2,2.6 L -2,1 Q -3.4,1 -3.4,-0.4 Z',
			0.6,
			0.5,
			BLUE
		),
		{
			path: 'M -0.9,-3 Q -0.9,-4 0.1,-4 Q 1.1,-4 1.1,-3.1 Q 1.1,-2.4 0.1,-2.1 L 0.1,-1.3',
			fill: 'none',
			stroke: GOLD.top,
			width: 0.6
		},
		{ circle: [0.1, -0.3, 0.38], fill: GOLD.top }
	],
	sliders: () => [
		floor(-0.4, -0.4, 4.2, 3.2),
		...cube(0, 0, 0, 3.4, 2.4, 0.4, BLUE),
		...[0.5, 1.2, 1.9].flatMap((y, i) => [
			...cube(0.3, y, 0.4, 2.8, 0.15, 0.05, { front: BLUE.side, side: BLUE.side, top: BLUE.side }),
			...cube(0.6 + i * 0.9, y - 0.12, 0.4, 0.5, 0.4, 0.45, i === 1 ? GOLD : PAPER)
		])
	],
	grid: () => [
		floor(-0.4, -0.4, 4, 4),
		...cube(0, 0, 0, 1.4, 1.4, 1.4, BLUE),
		...cube(1.7, 0, 0, 1.4, 1.4, 0.9, GOLD),
		...cube(0, 1.7, 0, 1.4, 1.4, 0.9, GOLD),
		...cube(1.7, 1.7, 0, 1.4, 1.4, 1.8, BLUE)
	],
	block: () => [
		floor(-0.6, -0.6, 4, 4),
		...cube(0, 0, 0, 2.8, 2.8, 2.8, BLUE),
		poly(
			[
				[0.6, 2.8, 1.1],
				[2.2, 2.8, 1.1],
				[2.2, 2.8, 1.7],
				[0.6, 2.8, 1.7]
			],
			GOLD.top
		)
	],
	wrench: () => [
		floor(-0.6, -0.6, 4.4, 3),
		...cube(2.4, 0.2, 0, 1.6, 1.6, 1.6, BLUE),
		...extrude(
			'M -3.8,1.6 L 0.6,-2.8 Q 0.2,-4.4 1.6,-5.2 L 2.4,-4.4 L 2.2,-3.6 L 3,-3.4 L 3.8,-4.2 Q 4,-2.4 2.4,-2 L -2,2.4 Q -2.9,3.2 -3.8,2.4 Z',
			0.5,
			0.45,
			GOLD
		)
	],
	eye: () => [
		floor(-0.6, -0.6, 4, 3),
		...extrude('M -4,0 Q 0,-4.4 4,0 Q 0,4.4 -4,0 Z', 0.5, 0.5, PAPER),
		{ circle: [0, 0, 1.7], fill: BLUE.front },
		{ circle: [0, 0, 0.8], fill: BLUE.side },
		{ circle: [-0.5, -0.6, 0.4], fill: PAPER.hi }
	]
};

const ALIAS = {
	home: 'house',
	'house-split': 'house',
	refresh: 'loop',
	growth: 'chart',
	tag: 'coins',
	percent: 'coins',
	'currency-dollar': 'coins',
	map: 'pin',
	navigation: 'pin',
	verify: 'shield',
	'shield-warning': 'shield',
	receipt: 'sheet',
	spreadsheet: 'sheet',
	rows: 'sheet',
	today: 'calendar',
	'columns-plus-right': 'grid',
	perspective: 'layers',
	'graduation-cap': 'book',
	chat: 'help'
};

export const artFor = (icon) => ART[ALIAS[icon] ?? icon] ?? ART.block;
