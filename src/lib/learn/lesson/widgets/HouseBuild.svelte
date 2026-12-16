<script module>
	import { box, face, points, project, TONES } from '../iso/iso.js';

	const W = 5.2;
	const D = 4.6;
	const H = 3.2;
	const T = 0.28;
	const ST = 0.1;
	const Z0 = 0.35;
	const DECK = 0.34;
	const FT = Z0 + DECK;
	const WT = FT + H;
	const RISE = 2;
	const SLOPE = RISE / (W / 2);
	const RT = 0.16;
	const OX = 0.35;
	const OY = 0.3;
	const XM = W / 2;
	const LOT = { x0: -2.4, x1: 8, y0: -1.8, y1: 7.4, depth: 0.8 };
	const SIDING_Y = D + 0.07;
	const DOOR = { a: 0.6, b: 1.5, z0: FT + 0.1, z1: FT + 2.25 };
	const WINDOWS = [
		{ a: 2.1, b: 3.1, z0: FT + 0.95, z1: FT + 2.25 },
		{ a: 3.7, b: 4.7, z0: FT + 0.95, z1: FT + 2.25 }
	];
	const OPENINGS = [DOOR, ...WINDOWS];

	export const LIFT = { slab: 1.0, walls: 2.2, roof: 5.6, windows: 0.9 };

	const roofZ = (x) => WT + SLOPE * (x <= XM ? x : W - x);

	const top = (x0, y0, x1, y1, z, tone, extra) =>
		face(
			[
				[x0, y0, z],
				[x1, y0, z],
				[x1, y1, z],
				[x0, y1, z]
			],
			tone,
			extra
		);
	const front = (x0, x1, y, z0, z1, tone, extra) =>
		face(
			[
				[x0, y, z0],
				[x1, y, z0],
				[x1, y, z1],
				[x0, y, z1]
			],
			tone,
			extra
		);
	const side = (x, y0, y1, z0, z1, tone, extra) =>
		face(
			[
				[x, y0, z0],
				[x, y1, z0],
				[x, y1, z1],
				[x, y0, z1]
			],
			tone,
			extra
		);
	const line = (pts, tone, width = 0.03) => ({ line: points(pts), tone, width });
	const dot = (x, y, z, r, tone) => ({ circle: [...project(x, y, z), r], tone });
	const disc = (x, y, z, r, tone) => {
		const [cx, cy] = project(x, y, z);
		return { ellipse: [cx, cy, r * 1.22, r * 0.71], tone };
	};
	const lumber = (x, y, z, w, d, h) =>
		box(x, y, z, w, d, h, { front: 'woodFront', side: 'woodSide', top: 'woodTop' });
	const concrete = (x, y, z, w, d, h) =>
		box(x, y, z, w, d, h, { front: 'concreteFront', side: 'concreteSide', top: 'concreteTop' });
	const metal = (x, y, z, w, d, h) =>
		box(x, y, z, w, d, h, { front: 'metalSide', side: 'metal', top: 'metal' });
	const casing = (x, y, z, w, d, h) =>
		box(x, y, z, w, d, h, { front: 'casing', side: 'casingSide', top: 'casing' });

	const RUN = {
		supply: ['pipeEdge', 'pipe', 0.07],
		drain: ['pipeEdge', 'pipeDrain', 0.13],
		wire: ['wireEdge', 'wire', 0.045],
		service: ['wireEdge', 'wire', 0.08]
	};

	function run(pts, kind) {
		const [edge, core, width] = RUN[kind];
		const p = points(pts);
		return [
			{ line: p, tone: edge, width: width + 0.045 },
			{ line: p, tone: core, width }
		];
	}

	function studRow(from, to) {
		const out = [];
		for (let v = from; v < to - ST - 0.05; v += 0.6) out.push(Math.round(v * 100) / 100);
		out.push(to - ST);
		return out;
	}

	const baysOf = (posts) => posts.slice(0, -1).map((p, i) => [p + ST, posts[i + 1]]);

	function merge(list) {
		const out = [];
		for (const item of list) {
			const last = out.at(-1);
			if (last && last.stage === item.stage && last.part === item.part)
				last.shapes.push(...item.shapes);
			else out.push({ stage: item.stage, part: item.part, shapes: [...item.shapes] });
		}
		return out;
	}

	function sequence(bays) {
		const items = [];
		const add = (key, stage, part, shapes) =>
			items.push({ key, n: items.length, stage, part, shapes });
		const bayAt = (c) => bays.find(([a, b]) => c >= a && c <= b) ?? bays[0];
		return {
			add,
			span(from, to, at, stage, part, kind) {
				for (const [a, b] of bays) {
					const lo = Math.max(a, from);
					const hi = Math.min(b, to);
					if (hi > lo) add(a + 2e-4, stage, part, run(at(lo, hi), kind));
				}
			},
			drop(c, pts, stage, part, kind) {
				add(bayAt(c)[0] + 2e-4, stage, part, run(pts, kind));
			},
			fixture(c, stage, part, shapes) {
				add(bayAt(c)[0] + 3e-4, stage, part, shapes);
			},
			pieces: () => merge(items.sort((p, q) => p.key - q.key || p.n - q.n))
		};
	}

	function battFront(a, b, y) {
		const [z0, z1] = [FT + 0.1, WT - 0.2];
		const zig = [];
		for (let z = z0 + 0.1, i = 0; z < z1 - 0.1; z += 0.22, i++)
			zig.push([i % 2 ? a + 0.14 : b - 0.14, y, z]);
		return [
			front(a, b, y, z0, z1, 'insul'),
			front(a, a + 0.05, y, z0, z1, 'insulSide'),
			front(a, b, y, z1 - 0.06, z1, 'insulSide'),
			line(zig, 'insulSeam', 0.02),
			line(
				[
					[a + 0.05, y, FT + 1.55],
					[b, y, FT + 1.55]
				],
				'insulSide',
				0.04
			)
		];
	}

	function battSide(a, b, x) {
		const [z0, z1] = [FT + 0.1, WT - 0.2];
		return [
			side(x, a, b, z0, z1, 'insulSide'),
			side(x, a, b, z1 - 0.06, z1, 'insulSeam'),
			line(
				[
					[x, a, FT + 1.55],
					[x, b, FT + 1.55]
				],
				'insulSeam',
				0.04
			)
		];
	}

	function deck() {
		const h = DECK - 0.04;
		const joists = [];
		for (let y = 0.5; y < D - 0.3; y += 0.5) joists.push(...lumber(0.1, y, Z0, W - 0.2, 0.1, h));
		return [
			{
				stage: 1,
				part: 'framing',
				shapes: [
					...lumber(0, 0, Z0, W, 0.1, h),
					...lumber(0, 0.1, Z0, 0.1, D - 0.2, h),
					...joists,
					...lumber(W - 0.1, 0.1, Z0, 0.1, D - 0.2, h),
					...lumber(0, D - 0.1, Z0, W, 0.1, h)
				]
			},
			{
				stage: 2,
				part: '',
				shapes: [
					...box(0, 0, FT - 0.04, W, D, 0.04, { front: 'osbSide', side: 'osbSide', top: 'osb' }),
					line(
						[
							[2.4, 0, FT],
							[2.4, D, FT]
						],
						'osbSide',
						0.025
					),
					line(
						[
							[4.8, 0, FT],
							[4.8, D, FT]
						],
						'osbSide',
						0.025
					),
					line(
						[
							[0, 2.3, FT],
							[W, 2.3, FT]
						],
						'osbSide',
						0.025
					)
				]
			}
		];
	}

	function planks() {
		const z = FT + 0.012;
		const shapes = [top(T, T, W - T, D - T, z, 'plank')];
		for (let y = T + 0.2, i = 0; y < D - T; y += 0.2, i++) {
			shapes.push(
				line(
					[
						[T, y, z],
						[W - T, y, z]
					],
					'plankLine',
					0.018
				)
			);
			for (let x = T + ((i * 0.73) % 1.5) + 0.3; x < W - T - 0.1; x += 1.5)
				shapes.push(
					line(
						[
							[x, y, z],
							[x, y + 0.2, z]
						],
						'plankLine',
						0.015
					)
				);
		}
		return { stage: 5, part: 'flooring', shapes };
	}

	function backWall() {
		const posts = studRow(0, W);
		const bays = baysOf(posts);
		const q = sequence(bays);
		const y = T - 0.03;
		const along = (z) => (lo, hi) => [
			[lo, y, z],
			[hi, y, z]
		];
		const up = (x, z0, z1) => [
			[x, y, z0],
			[x, y, z1]
		];

		q.add(-1, 1, 'framing', lumber(0, 0, FT, W, T, 0.1));
		for (const x of posts) q.add(x, 1, 'framing', lumber(x, 0, FT + 0.1, ST, T, H - 0.3));
		for (const [a, b] of bays) q.add(a + 1e-4, 4, 'insulation-drywall', battFront(a, b, T - 0.05));
		q.add(1000, 1, 'framing', [
			...lumber(0, 0, WT - 0.2, W, T, 0.1),
			...lumber(0, 0, WT - 0.1, W, T, 0.1)
		]);

		q.drop(3.35, up(3.35, FT, WT - 0.2), 3, 'plumbing', 'drain');
		q.span(1.47, 3.35, along(FT + 0.32), 3, 'plumbing', 'drain');
		q.span(2.72, 3.35, along(FT + 0.42), 3, 'plumbing', 'drain');
		q.span(3.35, 4.4, along(FT + 0.14), 3, 'plumbing', 'drain');
		q.span(1.4, W, along(FT + 0.48), 3, 'plumbing', 'supply');
		q.span(1.55, W, along(FT + 0.62), 3, 'plumbing', 'supply');
		q.drop(4.62, up(4.62, FT, FT + 0.62), 3, 'plumbing', 'supply');
		q.drop(1.4, up(1.4, FT + 0.48, FT + 0.8), 3, 'plumbing', 'supply');
		q.drop(2.62, up(2.62, FT + 0.48, FT + 0.66), 3, 'plumbing', 'supply');
		q.drop(2.82, up(2.82, FT + 0.62, FT + 0.66), 3, 'plumbing', 'supply');
		q.drop(1.55, up(1.55, FT + 0.62, FT + 0.8), 3, 'plumbing', 'supply');

		const wy = T - 0.08;
		q.drop(
			5.0,
			[
				[5.0, wy, WT - 0.2],
				[5.0, wy, FT + 1.35]
			],
			3,
			'electrical',
			'wire'
		);
		q.span(
			2.92,
			5.0,
			(lo, hi) => [
				[lo, wy, FT + 1.35],
				[hi, wy, FT + 1.35]
			],
			3,
			'electrical',
			'wire'
		);
		q.fixture(2.8, 3, 'electrical', metal(2.78, T - 0.13, FT + 1.22, 0.2, 0.13, 0.24));

		const screws = [];
		for (const x of [0.6, 1.8, 2.4])
			for (const z of [0.5, 1.3, 2.1, 2.9])
				screws.push(dot(x + 0.05, T + 0.04, FT + z, 0.016, 'drywallSide'));
		q.add(1500, 4, 'insulation-drywall', [
			...box(0, T, FT, 3.05, 0.04, H - 0.02, {
				front: 'drywall',
				side: 'drywallSide',
				top: 'drywallSide'
			}),
			front(1.17, 1.33, T + 0.04, FT, WT - 0.02, 'drywallTape'),
			front(2.37, 2.53, T + 0.04, FT, WT - 0.02, 'drywallTape'),
			...screws
		]);

		const out = T + 0.2;
		const stubs = [
			[1.4, FT + 0.8],
			[1.55, FT + 0.8],
			[2.62, FT + 0.66],
			[2.82, FT + 0.66]
		];
		q.add(
			2000,
			3,
			'plumbing',
			stubs.flatMap(([x, z]) => [
				...run(
					[
						[x, y, z],
						[x, out, z]
					],
					'supply'
				),
				dot(x, out, z, 0.05, 'metal')
			])
		);
		return q.pieces();
	}

	function leftWall() {
		const posts = studRow(T, D - T);
		const bays = baysOf(posts);
		const q = sequence(bays);
		q.add(-1, 1, 'framing', lumber(0, T, FT, T, D - 2 * T, 0.1));
		for (const y of posts) q.add(y, 1, 'framing', lumber(0, y, FT + 0.1, T, ST, H - 0.3));
		for (const [a, b] of bays) q.add(a + 1e-4, 4, 'insulation-drywall', battSide(a, b, T - 0.05));
		q.add(1000, 1, 'framing', [
			...lumber(0, T, WT - 0.2, T, D - 2 * T, 0.1),
			...lumber(0, T, WT - 0.1, T, D - 2 * T, 0.1)
		]);
		q.add(
			1500,
			4,
			'insulation-drywall',
			box(T, T, FT, 0.04, D - 2 * T, H - 0.02, {
				front: 'drywallSide',
				side: 'drywall',
				top: 'drywallSide'
			})
		);
		return q.pieces();
	}

	const cabinetRow = (x0, x1, y, z0, z1, doorCount, pullZ) => {
		const w = (x1 - x0) / doorCount;
		const out = [];
		for (let i = 1; i < doorCount; i++)
			out.push(
				line(
					[
						[x0 + i * w, y, z0],
						[x0 + i * w, y, z1]
					],
					'casingSide',
					0.025
				)
			);
		for (let i = 0; i < doorCount; i++)
			for (const px of [x0 + i * w + 0.1, x0 + (i + 1) * w - 0.1])
				if ((i % 2 === 0 && px > x0 + i * w + w / 2) || (i % 2 === 1 && px < x0 + i * w + w / 2))
					out.push(
						line(
							[
								[px, y, pullZ],
								[px, y, pullZ + 0.1]
							],
							'metalSide',
							0.035
						)
					);
		return out;
	};

	const faucet = (x, y, z) =>
		run(
			[
				[x, y, z],
				[x, y, z + 0.28],
				[x, y + 0.2, z + 0.28],
				[x, y + 0.2, z + 0.2]
			],
			'supply'
		).map((s) => ({ ...s, tone: s.tone === 'pipe' ? 'metal' : 'metalSide' }));

	const white = { front: 'casing', side: 'casingSide', top: 'casingSide' };

	function kitchen() {
		const y0 = T + 0.04;
		const [x0, x1] = [0.4, 2.25];
		const fy = y0 + 0.6;
		const uy = y0 + 0.35;
		const ctop = FT + 0.92;
		const sx = (x0 + x1) / 2;
		return {
			stage: 5,
			part: 'kitchen',
			shapes: [
				front(0.56, 0.68, y0 + 0.002, FT + 1.15, FT + 1.32, 'casing'),
				...box(x0, y0, FT, x1 - x0, 0.6, 0.85, white),
				front(x0, x1, fy, FT, FT + 0.08, 'recess'),
				line(
					[
						[x0, fy, FT + 0.7],
						[x1, fy, FT + 0.7]
					],
					'casingSide',
					0.025
				),
				...cabinetRow(x0, x1, fy, FT + 0.08, FT + 0.68, 3, FT + 0.5),
				...box(x0 - 0.04, y0, FT + 0.85, x1 - x0 + 0.08, 0.66, 0.07, {
					front: 'counterSide',
					side: 'counterSide',
					top: 'counterTop'
				}),
				top(sx - 0.3, y0 + 0.16, sx + 0.3, y0 + 0.5, ctop + 0.001, 'metalSide'),
				top(sx - 0.25, y0 + 0.2, sx + 0.25, y0 + 0.47, ctop + 0.002, 'recess'),
				...faucet(sx, y0 + 0.08, ctop),
				...box(x0, y0, FT + 1.55, x1 - x0, 0.35, 0.7, white),
				...cabinetRow(x0, x1, uy, FT + 1.55, FT + 2.25, 3, FT + 1.62)
			]
		};
	}

	function bath() {
		const [x0, x1, y0, y1] = [3.3, 4.85, T + 0.05, T + 0.92];
		const zt = FT + 0.55;
		const v = { x0: 2.42, x1: 3.08, y0: T + 0.04, top: FT + 0.82 };
		const vx = (v.x0 + v.x1) / 2;
		return {
			stage: 5,
			part: 'bathrooms',
			shapes: [
				front(v.x0 + 0.02, v.x1 - 0.02, v.y0 + 0.005, FT + 1.18, FT + 1.92, 'casing'),
				front(v.x0 + 0.07, v.x1 - 0.07, v.y0 + 0.01, FT + 1.23, FT + 1.87, 'glass'),
				face(
					[
						[v.x0 + 0.12, v.y0 + 0.012, FT + 1.3],
						[v.x0 + 0.26, v.y0 + 0.012, FT + 1.3],
						[v.x0 + 0.5, v.y0 + 0.012, FT + 1.8],
						[v.x0 + 0.36, v.y0 + 0.012, FT + 1.8]
					],
					'glassShine'
				),
				...box(v.x0, v.y0, FT, v.x1 - v.x0, 0.48, 0.76, white),
				front(v.x0, v.x1, v.y0 + 0.48, FT, FT + 0.07, 'recess'),
				...cabinetRow(v.x0, v.x1, v.y0 + 0.48, FT + 0.07, FT + 0.7, 2, FT + 0.48),
				...box(v.x0 - 0.03, v.y0, FT + 0.76, v.x1 - v.x0 + 0.06, 0.52, 0.06, {
					front: 'counterSide',
					side: 'counterSide',
					top: 'counterTop'
				}),
				disc(vx, v.y0 + 0.3, v.top + 0.002, 0.17, 'casing'),
				disc(vx, v.y0 + 0.3, v.top + 0.003, 0.12, 'porcelainIn'),
				...faucet(vx, v.y0 + 0.05, v.top),
				...box(x0, y0, FT, x1 - x0, y1 - y0, 0.55, {
					front: 'casing',
					side: 'casingSide',
					top: 'casing'
				}),
				top(x0 + 0.12, y0 + 0.12, x1 - 0.12, y1 - 0.12, zt + 0.001, 'porcelainIn'),
				top(x0 + 0.12, y0 + 0.12, x1 - 0.12, y0 + 0.24, zt + 0.002, 'casingSide'),
				top(x0 + 0.12, y0 + 0.12, x0 + 0.24, y1 - 0.12, zt + 0.003, 'casingSide'),
				line(
					[
						[x0 + 0.06, y1, FT + 0.06],
						[x1, y1, FT + 0.06]
					],
					'casingSide',
					0.03
				),
				...box(W - T - 0.2, 0.58, zt + 0.12, 0.2, 0.1, 0.06, {
					front: 'metalSide',
					side: 'metal',
					top: 'metal'
				})
			]
		};
	}

	function hvac() {
		const [z0, h] = [WT - 0.62, 0.42];
		const y0 = T + 0.06;
		const x1 = W - T - 0.05;
		const seams = [1.2, 2.0, 2.8, 3.6, 4.4].map((x) =>
			line(
				[
					[x, y0 + 0.5, z0],
					[x, y0 + 0.5, z0 + h],
					[x, y0, z0 + h]
				],
				'ductSide',
				0.025
			)
		);
		const hangers = [1.0, 2.6, 4.0].map((x) =>
			line(
				[
					[x, y0 + 0.25, z0 + h],
					[x, y0 + 0.25, WT - 0.02]
				],
				'metalSide',
				0.03
			)
		);
		const ducts = { front: 'ductFront', side: 'ductSide', top: 'ductTop' };
		const boot = (bx) => {
			const grille = [];
			for (let z = z0 - 0.24; z < z0 - 0.04; z += 0.06)
				grille.push(
					line(
						[
							[bx + 0.05, y0 + 0.46, z],
							[bx + 0.35, y0 + 0.46, z]
						],
						'ductSide',
						0.022
					)
				);
			return [...box(bx, y0 + 0.06, z0 - 0.3, 0.4, 0.4, 0.3, ducts), ...grille];
		};
		return {
			stage: 3,
			part: 'hvac',
			shapes: [
				...hangers,
				...boot(2.75),
				...boot(4.1),
				...box(0.4, y0, z0, x1 - 0.4, 0.5, h, ducts),
				...seams,
				front(x1 - 0.06, x1, y0 + 0.5, z0, z0 + h, 'ductSide')
			]
		};
	}

	function rightWall() {
		const posts = studRow(T, D - T);
		const bays = baysOf(posts);
		const q = sequence(bays);
		const x = W - 0.07;
		const along = (z) => (lo, hi) => [
			[x, lo, z],
			[x, hi, z]
		];
		const down = (y, z0, z1) => [
			[x, y, z0],
			[x, y, z1]
		];
		q.add(-1, 1, 'framing', lumber(W - T, T, FT, T, D - 2 * T, 0.1));
		for (const y of posts) q.add(y, 1, 'framing', lumber(W - T, y, FT + 0.1, T, ST, H - 0.3));
		q.add(1000, 1, 'framing', [
			...lumber(W - T, T, WT - 0.2, T, D - 2 * T, 0.1),
			...lumber(W - T, T, WT - 0.1, T, D - 2 * T, 0.1)
		]);

		const px0 = W - 0.15;
		const pipeAt = (y, z0, z1) => [
			[px0, y, z0],
			[px0, y, z1]
		];
		for (const z of [FT + 0.48, FT + 0.62])
			q.add(
				-0.5,
				3,
				'plumbing',
				run(
					[
						[px0, T - 0.03, z],
						[px0, T + 0.1, z]
					],
					'supply'
				)
			);
		q.span(
			T,
			0.7,
			(lo, hi) => [
				[px0, lo, FT + 0.48],
				[px0, hi, FT + 0.48]
			],
			3,
			'plumbing',
			'supply'
		);
		q.span(
			T,
			0.55,
			(lo, hi) => [
				[px0, lo, FT + 0.62],
				[px0, hi, FT + 0.62]
			],
			3,
			'plumbing',
			'supply'
		);
		q.drop(0.7, pipeAt(0.7, FT + 0.48, FT + 1.05), 3, 'plumbing', 'supply');
		q.drop(0.55, pipeAt(0.55, FT + 0.62, FT + 1.05), 3, 'plumbing', 'supply');
		q.drop(0.62, pipeAt(0.62, FT + 1.1, FT + 1.95), 3, 'plumbing', 'supply');
		q.drop(
			0.62,
			[
				[px0, 0.62, FT + 0.75],
				[W - T - 0.08, 0.62, FT + 0.75]
			],
			3,
			'plumbing',
			'supply'
		);
		q.fixture(0.62, 3, 'plumbing', [
			...box(W - T + 0.04, 0.48, FT + 0.98, 0.18, 0.28, 0.14, {
				front: 'mail',
				side: 'lit',
				top: 'lit'
			}),
			...run(
				[
					[px0, 0.62, FT + 1.95],
					[W - T - 0.25, 0.62, FT + 1.9]
				],
				'supply'
			),
			disc(W - T - 0.27, 0.62, FT + 1.86, 0.09, 'metal')
		]);

		const zRun = FT + 2.6;
		q.drop(3.63, down(3.63, FT + 2.0, zRun), 3, 'electrical', 'wire');
		q.drop(3.63, down(3.63, FT, FT + 1.0), 3, 'electrical', 'service');
		q.span(1.15, 3.63, along(zRun), 3, 'electrical', 'wire');
		q.drop(1.15, down(1.15, zRun, FT + 0.5), 3, 'electrical', 'wire');
		q.drop(2.27, down(2.27, zRun, FT + 1.45), 3, 'electrical', 'wire');
		q.fixture(1.15, 3, 'electrical', metal(W - 0.2, 1.07, FT + 0.3, 0.17, 0.16, 0.22));
		q.fixture(2.27, 3, 'electrical', metal(W - 0.2, 2.19, FT + 1.25, 0.17, 0.16, 0.22));
		for (const [a, b] of bays.filter(([a]) =>
			[1.58, 2.78, 3.98].includes(Math.round(a * 100) / 100)
		))
			q.add(a + 2.5e-4, 4, 'insulation-drywall', battSide(a, b, W - 0.04));

		const px = W - 0.04;
		const breakers = [];
		for (let z = FT + 1.2; z < FT + 1.78; z += 0.09)
			for (const [a, b] of [
				[3.5, 3.6],
				[3.68, 3.78]
			])
				breakers.push(
					line(
						[
							[px, a, z],
							[px, b, z]
						],
						'edge',
						0.04
					)
				);
		q.fixture(3.63, 3, 'electrical', [
			...metal(W - T + 0.05, 3.42, FT + 1.0, T - 0.09, 0.42, 1.0),
			side(px + 0.001, 3.47, 3.81, FT + 1.84, FT + 1.94, 'metalSide'),
			...breakers
		]);
		return q.pieces();
	}

	function frontWall() {
		const y0 = D - T;
		const blocked = (x) => OPENINGS.some((o) => x + ST > o.a - ST && x < o.b + ST);
		const items = [];
		const add = (key, shapes) => items.push({ key, shapes });
		add(-1, lumber(0, y0, FT, W, T, 0.1));
		for (const x of studRow(0, W)) if (!blocked(x)) add(x, lumber(x, y0, FT + 0.1, ST, T, H - 0.3));
		for (const o of OPENINGS) {
			add(o.a - ST, lumber(o.a - ST, y0, FT + 0.1, ST, T, H - 0.3));
			add(o.b, lumber(o.b, y0, FT + 0.1, ST, T, H - 0.3));
			add(o.a - ST + 1e-3, lumber(o.a - ST, y0, o.z1, o.b - o.a + 2 * ST, T, 0.3));
			for (let x = o.a + 0.25; x < o.b - ST; x += 0.4) {
				add(x, lumber(x, y0, o.z1 + 0.3, ST, T, WT - 0.2 - o.z1 - 0.3));
				if (o.z0 > FT + 0.2) add(x, lumber(x, y0, FT + 0.1, ST, T, o.z0 - 0.1 - FT - 0.1));
			}
			if (o.z0 > FT + 0.2) add(o.a + 1e-3, lumber(o.a, y0, o.z0 - 0.1, o.b - o.a, T, 0.1));
		}
		add(1000, [...lumber(0, y0, WT - 0.2, W, T, 0.1), ...lumber(0, y0, WT - 0.1, W, T, 0.1)]);
		items.sort((p, q) => p.key - q.key);
		return { stage: 1, part: 'framing', shapes: items.flatMap((i) => i.shapes) };
	}

	function lapLines(x0, x1, y, z0, z1, span) {
		const out = [];
		for (let z = z0 + 0.22; z < z1 - 0.05; z += 0.22) {
			const [lo, hi] = span ? span(z) : [x0, x1];
			let cuts = [[lo, hi]];
			for (const o of OPENINGS) {
				if (z < o.z0 - 0.12 || z > o.z1 + 0.16) continue;
				const [ca, cb] = [o.a - (o === DOOR ? 0.14 : 0.48), o.b + (o === DOOR ? 0.14 : 0.48)];
				cuts = cuts.flatMap(([a, b]) =>
					[
						[a, Math.min(b, ca)],
						[Math.max(a, cb), b]
					].filter(([p, r]) => r - p > 0.02)
				);
			}
			for (const [a, b] of cuts)
				out.push(
					line(
						[
							[a, y, z],
							[b, y, z]
						],
						'lap',
						0.03
					)
				);
		}
		return out;
	}

	function siding() {
		const z0 = Z0 + 0.05;
		const shapes = [
			side(W, D, D + 0.025, z0, WT, 'osbSide'),
			side(W, D + 0.025, SIDING_Y, z0, WT, 'sidingSide'),
			top(0, D, W, SIDING_Y, WT, 'casingSide'),
			front(0, W, SIDING_Y, z0, WT, 'siding')
		];
		for (const o of OPENINGS) {
			shapes.push(
				front(o.a, o.b, SIDING_Y, o.z0, o.z1, 'recess'),
				face(
					[
						[o.a, D - T, o.z0],
						[o.a, SIDING_Y, o.z0],
						[o.a, SIDING_Y, o.z1],
						[o.a, D - T, o.z1]
					],
					'woodSide'
				),
				top(o.a, D - T, o.b, SIDING_Y, o.z0, 'woodFront')
			);
		}
		shapes.push(
			...lapLines(0, W, SIDING_Y, z0, WT),
			front(0, 0.14, SIDING_Y + 0.01, z0, WT, 'casing'),
			front(W - 0.14, W, SIDING_Y + 0.01, z0, WT, 'casing'),
			front(0, W, SIDING_Y + 0.01, WT - 0.16, WT, 'casing'),
			front(0, W, SIDING_Y + 0.01, z0, z0 + 0.14, 'casingSide')
		);
		return { stage: 2, part: 'exterior', shapes };
	}

	function windowUnit(o) {
		const y = SIDING_Y;
		const g = y - 0.03;
		const mid = (o.z0 + o.z1) / 2;
		const xm = (o.a + o.b) / 2;
		const shutter = (x0, x1) => {
			const slats = [];
			for (let z = o.z0 + 0.12; z < o.z1 - 0.06; z += 0.1)
				slats.push(
					line(
						[
							[x0 + 0.04, y + 0.03, z],
							[x1 - 0.04, y + 0.03, z]
						],
						'frameSide',
						0.02
					)
				);
			return [
				...box(x0, y, o.z0 - 0.02, x1 - x0, 0.03, o.z1 - o.z0 + 0.04, {
					front: 'door',
					side: 'frameSide',
					top: 'frameSide'
				}),
				...slats
			];
		};
		return [
			...shutter(o.a - 0.5, o.a - 0.16),
			front(o.a, o.b, g, o.z0, o.z1, 'casing'),
			front(o.a + 0.07, o.b - 0.07, g, mid + 0.03, o.z1 - 0.07, 'glass'),
			front(o.a + 0.07, o.b - 0.07, g, o.z0 + 0.07, mid - 0.03, 'glass'),
			face(
				[
					[o.a + 0.1, g, mid + 0.06],
					[o.a + 0.32, g, mid + 0.06],
					[o.a + 0.62, g, o.z1 - 0.1],
					[o.a + 0.4, g, o.z1 - 0.1]
				],
				'glassShine'
			),
			face(
				[
					[o.a + 0.1, g, o.z0 + 0.1],
					[o.a + 0.24, g, o.z0 + 0.1],
					[o.a + 0.46, g, mid - 0.06],
					[o.a + 0.32, g, mid - 0.06]
				],
				'glassShine'
			),
			line(
				[
					[xm, g, o.z0 + 0.07],
					[xm, g, o.z1 - 0.07]
				],
				'casing',
				0.035
			),
			...casing(o.a - 0.1, y, o.z0, 0.1, 0.06, o.z1 - o.z0),
			...casing(o.b, y, o.z0, 0.1, 0.06, o.z1 - o.z0),
			...casing(o.a - 0.16, y, o.z0 - 0.09, o.b - o.a + 0.32, 0.16, 0.09),
			...casing(o.a - 0.14, y, o.z1, o.b - o.a + 0.28, 0.08, 0.16),
			...shutter(o.b + 0.16, o.b + 0.5)
		];
	}

	function doorUnit(o) {
		const y = SIDING_Y;
		const g = y - 0.03;
		const panel = (x0, x1, z0, z1) =>
			line(
				[
					[x0, g, z0],
					[x1, g, z0],
					[x1, g, z1],
					[x0, g, z1],
					[x0, g, z0]
				],
				'frameSide',
				0.025
			);
		const xm = (o.a + o.b) / 2;
		return [
			front(o.a, o.b, g, o.z0, o.z1, 'door'),
			front(o.a + 0.14, o.b - 0.14, g, o.z1 - 0.55, o.z1 - 0.14, 'glass'),
			line(
				[
					[xm, g, o.z1 - 0.55],
					[xm, g, o.z1 - 0.14]
				],
				'door',
				0.03
			),
			panel(o.a + 0.14, xm - 0.06, o.z0 + 0.15, o.z0 + 0.9),
			panel(xm + 0.06, o.b - 0.14, o.z0 + 0.15, o.z0 + 0.9),
			panel(o.a + 0.14, xm - 0.06, o.z0 + 1.0, o.z1 - 0.65),
			panel(xm + 0.06, o.b - 0.14, o.z0 + 1.0, o.z1 - 0.65),
			dot(o.b - 0.14, g, o.z0 + 1.0, 0.05, 'lit'),
			...casing(o.a - 0.1, y, o.z0, 0.1, 0.06, o.z1 - o.z0),
			...casing(o.b, y, o.z0, 0.1, 0.06, o.z1 - o.z0),
			...casing(o.a - 0.16, y, o.z1, o.b - o.a + 0.32, 0.08, 0.18),
			...box(o.b + 0.24, y, FT + 1.55, 0.12, 0.1, 0.22, {
				front: 'metalSide',
				side: 'edge',
				top: 'metal'
			}),
			dot(o.b + 0.3, y + 0.1, FT + 1.62, 0.05, 'lit')
		];
	}

	function trusses() {
		const shapes = [];
		const ys = [];
		for (let y = 0.05; y < D - 0.3; y += 0.6) ys.push(y);
		ys.push(D - 0.12);
		const zt = (x) => roofZ(x) - 0.02;
		for (const y of ys) {
			const y1 = y + 0.1;
			const chord = (xa, xb) =>
				face(
					[
						[xa, y1, zt(xa) - 0.16],
						[xb, y1, zt(xb) - 0.16],
						[xb, y1, zt(xb)],
						[xa, y1, zt(xa)]
					],
					'woodFront'
				);
			const chordTop = (xa, xb) =>
				face(
					[
						[xa, y, zt(xa)],
						[xb, y, zt(xb)],
						[xb, y1, zt(xb)],
						[xa, y1, zt(xa)]
					],
					'woodTop'
				);
			const web = (pts) =>
				line(
					pts.map(([x, z]) => [x, y1, z]),
					'woodSide',
					0.08
				);
			const plate = (x, z) => front(x - 0.08, x + 0.08, y1 + 0.002, z - 0.08, z + 0.08, 'metal');
			shapes.push(
				chordTop(-OX, XM),
				chordTop(XM, W + OX),
				web([
					[W / 3, WT + 0.14],
					[W / 4, zt(W / 4) - 0.16]
				]),
				web([
					[W / 3, WT + 0.14],
					[XM, WT + RISE * 0.55]
				]),
				web([
					[(2 * W) / 3, WT + 0.14],
					[(3 * W) / 4, zt((3 * W) / 4) - 0.16]
				]),
				web([
					[(2 * W) / 3, WT + 0.14],
					[XM, WT + RISE * 0.55]
				]),
				front(XM - 0.05, XM + 0.05, y1, WT + 0.14, zt(XM) - 0.16, 'woodFront'),
				front(0, W, y1, WT, WT + 0.14, 'woodFront'),
				top(0, y, W, y1, WT + 0.14, 'woodTop'),
				chord(-OX, XM),
				chord(XM, W + OX),
				plate(0.1, WT + 0.1),
				plate(W - 0.1, WT + 0.1),
				plate(XM, zt(XM) - 0.1),
				plate(W / 3, WT + 0.08),
				plate((2 * W) / 3, WT + 0.08)
			);
		}
		return { stage: 1, part: 'framing', shapes };
	}

	function roofCover() {
		const zs = (x) => roofZ(x) + RT;
		const [ya, yb] = [-OY, D + OY];
		const ridge = WT + RISE + RT;
		const backCourses = [];
		for (let x = -OX + 0.3; x < XM - 0.1; x += 0.3)
			backCourses.push(
				line(
					[
						[x, ya, zs(x)],
						[x, yb, zs(x)]
					],
					'edge',
					0.02
				)
			);
		const ch = { x0: 0.75, x1: 1.3, y0: 1.0, y1: 1.55, top: WT + RISE + 0.6 };
		const bricks = [];
		for (let z = zs(ch.x1) + 0.12; z < ch.top - 0.04; z += 0.13)
			bricks.push(
				line(
					[
						[ch.x0, ch.y1, Math.max(z, zs(ch.x0) + 0.02)],
						[ch.x1, ch.y1, z]
					],
					'concreteSide',
					0.02
				),
				line(
					[
						[ch.x1, ch.y0, z],
						[ch.x1, ch.y1, z]
					],
					'concreteFront',
					0.02
				)
			);
		const back = {
			stage: 2,
			part: 'roof',
			shapes: [
				face(
					[
						[-OX, ya, zs(-OX)],
						[XM, ya, ridge],
						[XM, yb, ridge],
						[-OX, yb, zs(-OX)]
					],
					'roofSide',
					{ edge: true }
				),
				...backCourses,
				face(
					[
						[ch.x0, ch.y1, zs(ch.x0)],
						[ch.x1, ch.y1, zs(ch.x1)],
						[ch.x1, ch.y1, ch.top],
						[ch.x0, ch.y1, ch.top]
					],
					'concreteFront'
				),
				face(
					[
						[ch.x1, ch.y0, zs(ch.x1)],
						[ch.x1, ch.y1, zs(ch.x1)],
						[ch.x1, ch.y1, ch.top],
						[ch.x1, ch.y0, ch.top]
					],
					'concreteSide'
				),
				...bricks,
				...box(ch.x0 - 0.05, ch.y0 - 0.05, ch.top, 0.65, 0.65, 0.08, {
					front: 'metalSide',
					side: 'edge',
					top: 'metal'
				}),
				...box(0.92, 1.17, ch.top + 0.08, 0.2, 0.2, 0.16, {
					front: 'metalSide',
					side: 'edge',
					top: 'edge'
				})
			]
		};

		const gy = SIDING_Y;
		const vent = { z0: WT + 0.65, z1: WT + 1.2 };
		const louvers = [];
		for (let z = vent.z0 + 0.08; z < vent.z1 - 0.04; z += 0.08)
			louvers.push(
				line(
					[
						[XM - 0.22, gy + 0.01, z],
						[XM + 0.22, gy + 0.01, z]
					],
					'casingSide',
					0.03
				)
			);
		const gable = {
			stage: 2,
			part: 'exterior',
			shapes: [
				face(
					[
						[0, gy, WT],
						[W, gy, WT],
						[XM, gy, WT + RISE]
					],
					'siding'
				),
				...lapLines(0, W, gy, WT, WT + RISE, (z) => [
					(z - WT) / SLOPE + 0.05,
					W - (z - WT) / SLOPE - 0.05
				]),
				front(XM - 0.3, XM + 0.3, gy + 0.005, vent.z0 - 0.06, vent.z1 + 0.06, 'casing'),
				front(XM - 0.24, XM + 0.24, gy + 0.008, vent.z0, vent.z1, 'recess'),
				...louvers,
				front(0, W, gy + 0.01, WT, WT + 0.12, 'casing')
			]
		};

		const courses = [];
		for (let x = XM + 0.3; x < W + OX - 0.05; x += 0.3)
			courses.push(
				line(
					[
						[x, ya, zs(x)],
						[x, yb, zs(x)]
					],
					'roofSide',
					0.025
				)
			);
		const tabs = [];
		for (let x = XM + 0.3, r = 0; x < W + OX - 0.05; x += 0.3, r++)
			for (let y = ya + (r % 2 ? 0.25 : 0.5); y < yb - 0.1; y += 0.5)
				tabs.push(
					line(
						[
							[x, y, zs(x)],
							[x - 0.3, y, zs(x - 0.3)]
						],
						'roofSide',
						0.018
					)
				);
		const ze = zs(W + OX);
		const rake = (dz, tone) =>
			face(
				[
					[-OX, yb, zs(-OX) - RT + dz[0]],
					[XM, yb, ridge - RT + dz[0]],
					[W + OX, yb, ze - RT + dz[0]],
					[W + OX, yb, ze - RT + dz[1]],
					[XM, yb, ridge - RT + dz[1]],
					[-OX, yb, zs(-OX) - RT + dz[1]]
				],
				tone
			);
		const right = {
			stage: 2,
			part: 'roof',
			shapes: [
				face(
					[
						[XM, ya, ridge],
						[W + OX, ya, ze],
						[W + OX, yb, ze],
						[XM, yb, ridge]
					],
					'roofTop',
					{ edge: true }
				),
				...courses,
				...tabs,
				side(W + OX, ya, yb, ze - RT - 0.06, ze, 'casingSide'),
				...box(W + OX, ya, ze - RT - 0.08, 0.12, yb - ya, 0.14, {
					front: 'metalSide',
					side: 'metal',
					top: 'edge'
				}),
				rake([-0.16, 0], 'casing'),
				rake([0, RT * 0.45], 'osbSide'),
				rake([RT * 0.45, RT], 'edge'),
				line(
					[
						[XM, ya, ridge + 0.02],
						[XM, yb, ridge + 0.02]
					],
					'edge',
					0.14
				)
			]
		};
		return [back, gable, right];
	}

	function lotBase() {
		const { x0, x1, y0, y1, depth } = LOT;
		const stones = [
			[0.3, 0.45],
			[2.6, 0.6],
			[5.1, 0.35],
			[7.2, 0.55],
			[-1.4, 0.62],
			[3.9, 0.3]
		];
		const tufts = [
			[-1.8, 0.2],
			[-0.9, 6.3],
			[6.6, 5.6],
			[7.3, 2.4],
			[-2.0, 3.6],
			[2.9, -1.4],
			[5.6, 6.8]
		].map(([x, y]) =>
			line(
				[
					[x - 0.1, y, 0.12],
					[x, y, 0],
					[x + 0.02, y, 0.16],
					[x + 0.06, y, 0],
					[x + 0.14, y, 0.1]
				],
				'grassFront',
				0.03
			)
		);
		return [
			front(x0, x1, y1, -depth, -0.14, 'soil'),
			front(x0, x1, y1, -0.14, 0, 'grassFront'),
			side(x1, y0, y1, -depth, -0.14, 'soilSide'),
			side(x1, y0, y1, -0.14, 0, 'leafDark'),
			line(
				[
					[x0, y1, -0.5],
					[x1, y1, -0.5],
					[x1, y0, -0.5]
				],
				'soilSide',
				0.03
			),
			...stones.map(([x, z]) => dot(x, y1, -z, 0.05, 'soilSide')),
			...stones.map(([y, z]) => dot(x1, y, -z, 0.045, 'woodSide')),
			top(x0, y0, x1, y1, 0, 'grass'),
			...tufts
		];
	}

	function footings() {
		const d = 0.75;
		const e = 0.3;
		const k = (x, y, w, dd, h = d) =>
			box(x, y, -h, w, dd, h, { front: 'concreteSide', side: 'metalSide', top: 'concreteSide' });
		return [
			{
				stage: 0,
				part: 'foundation',
				shapes: [
					...k(e, e, W - 2 * e, 0.55),
					...k(e, e + 0.55, 0.55, D - 2 * e - 1.1),
					...k(e + 0.55, D / 2 - 0.2, W - 2 * e - 1.1, 0.4, 0.45),
					...k(W - e - 0.55, e + 0.55, 0.55, D - 2 * e - 1.1),
					...k(e, D - e - 0.55, W - 2 * e, 0.55)
				]
			}
		];
	}

	function slab() {
		const bolts = [];
		for (let x = 0.4; x < W; x += 1.2) bolts.push(dot(x, D - 0.14, Z0, 0.045, 'metalSide'));
		for (let y = 0.4; y < D - 0.2; y += 1.2) bolts.push(dot(W - 0.14, y, Z0, 0.045, 'metalSide'));
		for (let x = 0.4; x < W; x += 1.2) bolts.push(dot(x, 0.14, Z0, 0.045, 'metalSide'));
		return [
			{
				stage: 0,
				part: 'foundation',
				shapes: [
					...concrete(-0.1, -0.1, 0, W + 0.2, D + 0.2, Z0),
					line(
						[
							[XM, -0.1, Z0],
							[XM, D + 0.1, Z0]
						],
						'concreteFront',
						0.03
					),
					line(
						[
							[-0.1, D / 2, Z0],
							[W + 0.1, D / 2, Z0]
						],
						'concreteFront',
						0.03
					),
					...bolts,
					dot(3.35, 0.14, Z0, 0.07, 'recess'),
					dot(4.62, 0.14, Z0, 0.05, 'recess'),
					dot(W - 0.14, 3.63, Z0, 0.05, 'recess')
				]
			}
		];
	}

	function tree(x, y, size) {
		const [bx, by] = project(x, y, 0);
		const r = size;
		return [
			{
				points: `${bx - 0.09 * r},${by} ${bx + 0.09 * r},${by} ${bx + 0.06 * r},${by - 1.6 * r} ${bx - 0.06 * r},${by - 1.6 * r}`,
				tone: 'woodSide'
			},
			{ circle: [bx + 0.25 * r, by - 1.85 * r, 0.75 * r], tone: 'leafDark' },
			{ circle: [bx - 0.3 * r, by - 2.0 * r, 0.7 * r], tone: 'leafDark' },
			{ circle: [bx, by - 2.45 * r, 0.72 * r], tone: 'leaf' },
			{ circle: [bx - 0.28 * r, by - 2.6 * r, 0.32 * r], tone: 'grass' }
		];
	}

	function shrub(x, y, size) {
		const [bx, by] = project(x, y, 0);
		return [
			{ circle: [bx + 0.18 * size, by - 0.28 * size, 0.32 * size], tone: 'leafDark' },
			{ circle: [bx - 0.16 * size, by - 0.3 * size, 0.3 * size], tone: 'leafDark' },
			{ circle: [bx, by - 0.45 * size, 0.3 * size], tone: 'leaf' },
			{ circle: [bx - 0.1 * size, by - 0.55 * size, 0.12 * size], tone: 'grass' }
		];
	}

	function landBack() {
		const [p0, p1] = [DOOR.a - 0.15, DOOR.b + 0.15];
		const joints = [];
		for (let y = D + 1.3; y < LOT.y1 - 0.1; y += 0.55)
			joints.push(
				line(
					[
						[p0, y, 0.012],
						[p1, y, 0.012]
					],
					'concreteFront',
					0.025
				)
			);
		return [
			{
				stage: 6,
				part: 'landscaping',
				shapes: [
					...tree(-1.5, -1.0, 1.15),
					...tree(6.9, -0.9, 0.95),
					...shrub(-1.4, 1.6, 1.1),
					top(1.9, D + 0.15, W + 0.15, D + 0.85, 0.01, 'soil'),
					top(p0, D + 0.75, p1, LOT.y1, 0.01, 'concreteTop'),
					...joints
				]
			}
		];
	}

	function fence() {
		const yF = LOT.y1 - 0.4;
		const xF = LOT.x1 - 0.4;
		const gate = [DOOR.a - 0.25, DOOR.b + 0.25];
		const rails = (xa, xb) => [
			...box(xa, yF - 0.06, 0.16, xb - xa, 0.05, 0.07, {
				front: 'casingSide',
				side: 'casingSide',
				top: 'casing'
			}),
			...box(xa, yF - 0.06, 0.48, xb - xa, 0.05, 0.07, {
				front: 'casingSide',
				side: 'casingSide',
				top: 'casing'
			})
		];
		const picket = (x) => [
			face(
				[
					[x + 0.09, yF, 0],
					[x + 0.09, yF - 0.04, 0],
					[x + 0.09, yF - 0.04, 0.62],
					[x + 0.09, yF, 0.62]
				],
				'casingSide'
			),
			face(
				[
					[x, yF, 0],
					[x + 0.09, yF, 0],
					[x + 0.09, yF, 0.62],
					[x + 0.045, yF, 0.7],
					[x, yF, 0.62]
				],
				'casing'
			)
		];
		const sidePicket = (y) => [
			face(
				[
					[xF, y, 0],
					[xF, y + 0.09, 0],
					[xF, y + 0.09, 0.62],
					[xF, y + 0.045, 0.7],
					[xF, y, 0.62]
				],
				'casingSide'
			),
			front(xF - 0.04, xF, y + 0.09, 0, 0.62, 'casing')
		];
		const right = [
			...box(xF - 0.1, LOT.y0 + 0.3, 0.16, 0.05, yF - LOT.y0 - 0.3, 0.07, {
				front: 'casingSide',
				side: 'casingSide',
				top: 'casing'
			}),
			...box(xF - 0.1, LOT.y0 + 0.3, 0.48, 0.05, yF - LOT.y0 - 0.3, 0.07, {
				front: 'casingSide',
				side: 'casingSide',
				top: 'casing'
			})
		];
		for (let y = LOT.y0 + 0.3; y < yF - 0.2; y += 0.3) right.push(...sidePicket(y));
		const frontRow = [...rails(LOT.x0 + 0.3, gate[0]), ...rails(gate[1], xF)];
		for (let x = LOT.x0 + 0.3; x < xF - 0.1; x += 0.3)
			if (x + 0.09 < gate[0] || x > gate[1]) frontRow.push(...picket(x));
		const post = (x) => casing(x - 0.06, yF - 0.08, 0, 0.14, 0.14, 0.85);
		return [
			...right,
			...frontRow,
			...post(gate[0] - 0.08),
			...post(gate[1] + 0.02),
			...post(xF - 0.06),
			...post(LOT.x0 + 0.24)
		];
	}

	function landFront() {
		const stoop = [
			...concrete(DOOR.a - 0.2, D + 0.08, 0, DOOR.b - DOOR.a + 0.4, 0.4, FT),
			...concrete(DOOR.a - 0.2, D + 0.48, 0, DOOR.b - DOOR.a + 0.4, 0.3, FT / 2)
		];
		const mailbox = [
			...lumber(DOOR.b + 0.55, LOT.y1 - 0.75, 0, 0.08, 0.08, 0.85),
			...box(DOOR.b + 0.47, LOT.y1 - 0.95, 0.85, 0.24, 0.4, 0.2, {
				front: 'door',
				side: 'frameSide',
				top: 'door'
			})
		];
		return [
			{
				stage: 3,
				part: 'hvac',
				shapes: [
					...concrete(W + 0.4, 0.9, 0, 0.95, 0.95, 0.08),
					...box(W + 0.5, 1.0, 0.08, 0.75, 0.75, 0.62, {
						front: 'metalSide',
						side: 'metal',
						top: 'metal'
					}),
					...[0.2, 0.32, 0.44, 0.56].map((z) =>
						line(
							[
								[W + 0.55, 1.75, z],
								[W + 1.2, 1.75, z]
							],
							'edge',
							0.025
						)
					),
					disc(W + 0.875, 1.375, 0.701, 0.28, 'edge'),
					disc(W + 0.875, 1.375, 0.702, 0.07, 'metal')
				]
			},
			{
				stage: 6,
				part: 'landscaping',
				shapes: [
					...stoop,
					...shrub(0.15, D + 0.6, 0.9),
					...shrub(2.35, D + 0.5, 1),
					...shrub(3.4, D + 0.55, 0.85),
					...shrub(4.6, D + 0.5, 1),
					...tree(-1.7, 5.6, 1.05),
					...fence(),
					...mailbox
				]
			}
		];
	}

	const shadowOf = (x0, y0, x1, y1, z, grow = 1) => {
		const [cx, cy] = project((x0 + x1) / 2, (y0 + y1) / 2, z);
		const span = (x1 - x0 + (y1 - y0)) * grow;
		return { cx, cy, rx: span * 0.48, ry: span * 0.27 };
	};

	export const SCENE = {
		lot: lotBase(),
		landBack: landBack(),
		footings: footings(),
		slab: slab(),
		walls: [
			...deck(),
			planks(),
			...backWall(),
			...leftWall(),
			kitchen(),
			bath(),
			hvac(),
			...rightWall(),
			frontWall(),
			siding()
		],
		windows: [
			{
				stage: 2,
				part: 'exterior',
				shapes: [...doorUnit(DOOR), ...WINDOWS.flatMap(windowUnit)]
			}
		],
		roof: [trusses(), ...roofCover()],
		landFront: landFront(),
		shadows: {
			lot: shadowOf(-0.1, -0.1, W + 0.1, D + 0.1, 0, 1.08),
			slab: shadowOf(0, 0, W, D, Z0, 0.95),
			walls: shadowOf(-OX, -OY, W + OX, D + OY, WT, 0.9)
		}
	};
</script>

<script>
	import Knob from '../Knob.svelte';
	import { HOUSE_STAGES, PART_STAGE } from '../house.js';
	import Scene from '../Scene.svelte';

	let { value = $bindable({}), locked = false, focus = '', interactive = true, stage } = $props();

	const uid = $props.id();

	const startStage = () =>
		stage ?? (focus in PART_STAGE ? PART_STAGE[focus] + 1 : HOUSE_STAGES.length);
	value.stage ??= startStage();

	const shown = $derived(stage ?? value.stage);
	const on = (i) => shown > i;
	const label = $derived(shown === 0 ? 'Empty lot' : HOUSE_STAGES[shown - 1]);
	const open = $derived(shown <= HOUSE_STAGES.length - 1 ? 1 : 0);
	const lift = (key) => `0 ${-LIFT[key] * open}px`;
	const lit = (part) => Boolean(part) && part === focus;
</script>

<Scene
	label="A house shown as an exploded build: each layer floats above the one below and settles into place as the stages finish, cut away on the right to show inside the walls."
>
	<svg viewBox="0 0 320 326">
		<defs>
			<radialGradient id="{uid}-shade">
				<stop offset="0" style:stop-color={TONES.shade} stop-opacity="0.5" />
				<stop offset="0.6" style:stop-color={TONES.shade} stop-opacity="0.22" />
				<stop offset="1" style:stop-color={TONES.shade} stop-opacity="0" />
			</radialGradient>
			<filter id="{uid}-glow" filterUnits="userSpaceOnUse" x="-20" y="-20" width="40" height="40">
				<feMorphology in="SourceAlpha" operator="dilate" radius="0.07" result="grown" />
				<feGaussianBlur in="grown" stdDeviation="0.16" result="soft" />
				<feFlood class="glow" />
				<feComposite in2="soft" operator="in" result="halo" />
				<feFlood class="tint" />
				<feComposite in2="SourceAlpha" operator="in" result="wash" />
				<feMerge>
					<feMergeNode in="halo" />
					<feMergeNode in="halo" />
					<feMergeNode in="SourceGraphic" />
					<feMergeNode in="wash" />
				</feMerge>
			</filter>
		</defs>

		{#snippet draw(shapes, bold = false)}
			{#each shapes as s, i (i)}
				{#if s.circle}
					<circle cx={s.circle[0]} cy={s.circle[1]} r={s.circle[2]} style:fill={TONES[s.tone]} />
				{:else if s.ellipse}
					<ellipse
						cx={s.ellipse[0]}
						cy={s.ellipse[1]}
						rx={s.ellipse[2]}
						ry={s.ellipse[3]}
						style:fill={TONES[s.tone]}
					/>
				{:else if s.line}
					<polyline
						points={s.line}
						fill="none"
						style:stroke={TONES[s.tone]}
						stroke-width={bold ? s.width * 1.7 : s.width}
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				{:else}
					<polygon
						points={s.points}
						style:fill={TONES[s.tone]}
						style:stroke={s.edge ? TONES.edge : TONES[s.tone]}
						stroke-width={s.edge ? 0.05 : 0.02}
						stroke-linejoin="round"
					/>
				{/if}
			{/each}
		{/snippet}

		{#snippet layers(list)}
			{#each list as piece, i (i)}
				<g
					class="layer"
					class:on={on(piece.stage)}
					filter={lit(piece.part) ? `url(#${uid}-glow)` : undefined}
				>
					{@render draw(piece.shapes, lit(piece.part))}
				</g>
			{/each}
		{/snippet}

		{#snippet shadow(s, visible)}
			<ellipse
				class="shadow"
				class:show={visible && open}
				cx={s.cx}
				cy={s.cy}
				rx={s.rx}
				ry={s.ry}
				fill="url(#{uid}-shade)"
			/>
		{/snippet}

		<g transform="translate(160 182) scale(16)">
			<g class="camera" class:near={!open}>
				{@render draw(SCENE.lot)}
				{@render layers(SCENE.landBack)}
				{@render shadow(SCENE.shadows.lot, on(0))}

				<g class="lift" style:translate={lift('slab')}>
					<g class="footings" class:sunk={!open}>{@render layers(SCENE.footings)}</g>
					{@render layers(SCENE.slab)}
					{@render shadow(SCENE.shadows.slab, on(1))}
				</g>

				<g class="lift" style:translate={lift('walls')}>
					{@render layers(SCENE.walls)}
					<g
						class="lift"
						style:translate="{-0.866 * LIFT.windows * open}px {0.5 * LIFT.windows * open}px"
					>
						{@render layers(SCENE.windows)}
					</g>
					{@render shadow(SCENE.shadows.walls, on(1))}
				</g>

				<g class="lift" style:translate={lift('roof')}>
					{@render layers(SCENE.roof)}
				</g>

				{@render layers(SCENE.landFront)}
			</g>
		</g>
	</svg>

	{#snippet controls()}
		{#if interactive && !locked && stage === undefined}
			<Knob
				label="Build step"
				bind:value={value.stage}
				min={0}
				max={HOUSE_STAGES.length}
				format={() => label}
			/>
		{/if}
	{/snippet}
</Scene>

<style>
	.camera.near {
		translate: 0 -2px;
		scale: 1.094;
	}
	.layer {
		opacity: 0;
		visibility: hidden;
	}
	.layer.on {
		opacity: 1;
		visibility: visible;
	}
	.shadow {
		opacity: 0;
		transition: opacity var(--rt-motion-slow) ease-out;
	}
	.shadow.show {
		opacity: 1;
	}
	.footings {
		transition: opacity var(--rt-motion) ease-out;
	}
	.footings.sunk {
		opacity: 0;
	}
	.glow {
		flood-color: var(--rt-blue);
		flood-opacity: 0.9;
	}
	.tint {
		flood-color: var(--rt-blue);
		flood-opacity: 0.22;
	}
	@media (prefers-reduced-motion: no-preference) {
		.camera {
			transition:
				translate calc(var(--rt-motion-slow) * 2) var(--rt-motion-ease),
				scale calc(var(--rt-motion-slow) * 2) var(--rt-motion-ease);
		}
		.lift {
			transition: translate calc(var(--rt-motion-slow) * 1.6) var(--rt-motion-ease);
		}
		.layer.on {
			animation: drop calc(var(--rt-motion-slow) * 1.4) linear both;
		}
		.glow {
			animation: pulse var(--rt-motion-slow) ease-in-out infinite alternate;
		}
		.tint {
			animation: wash var(--rt-motion-slow) ease-in-out infinite alternate;
		}
	}
	@keyframes drop {
		0% {
			translate: 0 -1.8px;
			opacity: 0;
			animation-timing-function: var(--rt-motion-ease);
		}
		30% {
			opacity: 1;
		}
		55% {
			translate: 0 0.16px;
			animation-timing-function: ease-out;
		}
		75% {
			translate: 0 -0.08px;
			animation-timing-function: ease-in-out;
		}
		90% {
			translate: 0 0.02px;
		}
		100% {
			translate: 0 0;
			opacity: 1;
		}
	}
	@keyframes wash {
		from {
			flood-opacity: 0.04;
		}
		to {
			flood-opacity: 0.38;
		}
	}
	@keyframes pulse {
		from {
			flood-opacity: 0.25;
		}
		to {
			flood-opacity: 1;
		}
	}
</style>
