<svelte:options namespace="svg" />

<script module>
	import {
		archPane,
		awning,
		box,
		frontPane,
		gableY,
		grid,
		parapet,
		plant,
		sidePane
	} from './iso.js';

	const recessFront = (x0, x1, y, z0, z1, tone = 'glass') => [
		frontPane(x0, x1, y, z0, z1, 'frame'),
		frontPane(x0 + 0.1, x1, y, z0, z1 - 0.12, tone)
	];
	const recessSide = (x, y0, y1, z0, z1, tone = 'glassSide') => [
		sidePane(x, y0, y1, z0, z1, 'frameSide'),
		sidePane(x, y0 + 0.1, y1, z0, z1 - 0.12, tone)
	];
	const lit = (i, share) => ((i * 7 + 3) % 10) / 10 < share;

	function cottage() {
		const [back, side, front, roof, edge] = gableY(0, 0, 0, 4, 3.6, 2.8, 1.7);
		return [
			back,
			...box(0.7, 0.6, 3.0, 0.7, 0.7, 1.8, { top: 'roofSide' }),
			side,
			...recessSide(4, 1.1, 2.5, 0.9, 2.0),
			front,
			...recessFront(0.6, 1.5, 3.6, 0, 1.95, 'door'),
			...recessFront(2.3, 3.4, 3.6, 0.9, 2.0),
			archPane(1.7, 2.3, 3.6, 3.0, 3.4),
			roof,
			edge,
			...plant(2.0, 3.9, 0, 0.8)
		];
	}

	function house() {
		const [back, side, front, roof, edge] = gableY(0, 0, 0, 3.6, 4, 5, 2.2);
		return [
			back,
			...box(0.6, 0.5, 5.4, 0.6, 0.6, 1.9, { top: 'roofSide' }),
			side,
			...recessSide(3.6, 1.3, 2.9, 2.8, 4.1),
			...recessSide(3.6, 1.3, 2.9, 0.7, 1.9),
			front,
			...recessFront(1.3, 2.3, 4, 0, 2.1, 'door'),
			...recessFront(0.5, 1.5, 4, 2.9, 4.0),
			...recessFront(2.2, 3.1, 4, 2.9, 4.0),
			archPane(1.45, 2.15, 4, 5.2, 5.6),
			roof,
			edge,
			...plant(2.5, 4.3, 0, 0.8)
		];
	}

	function modern() {
		return [
			...box(0, 0, 0, 4.4, 4.4, 4.6),
			...parapet(0, 0, 4.6, 4.4, 4.4),
			...recessFront(0.4, 4.0, 4.4, 2.6, 3.9),
			frontPane(2.15, 2.28, 4.4, 2.6, 3.9, 'wallFront'),
			...recessFront(0.6, 1.5, 4.4, 0, 2.0, 'door'),
			...recessSide(4.4, 0.5, 1.5, 3.0, 3.9),
			...box(4.4, 1.8, 0, 2.4, 2.6, 2.4),
			...parapet(4.4, 1.8, 2.4, 2.4, 2.6, 0.22),
			...recessFront(4.8, 5.7, 4.4, 0.8, 1.7),
			...recessSide(6.8, 2.4, 3.8, 0.8, 1.7)
		];
	}

	function victorian() {
		const [lb, ls, lf, lr, le] = gableY(0, 0, 0, 2.5, 4, 6.4, 2.4);
		const [rb, rs, rf, rr, re] = gableY(2.5, 0, 0, 2.5, 4, 6.4, 2.4);
		return [
			lb,
			ls,
			lf,
			...recessFront(0.5, 1.1, 4, 2.6, 5.0),
			...recessFront(1.4, 2.0, 4, 2.6, 5.0),
			...recessFront(0.6, 1.5, 4, 0, 2.2, 'door'),
			archPane(0.8, 1.7, 4, 6.6, 7.3, 'door'),
			archPane(0.9, 1.6, 4, 6.65, 7.2),
			lr,
			le,
			rb,
			rs,
			...recessSide(5, 0.6, 1.6, 1.0, 2.4),
			...recessSide(5, 2.2, 3.2, 1.0, 2.4),
			rf,
			...recessFront(2.9, 3.6, 4, 0.9, 2.2),
			...recessFront(3.9, 4.6, 4, 0.9, 2.2),
			...recessFront(3.2, 4.3, 4, 3.0, 5.0),
			archPane(3.3, 4.2, 4, 6.6, 7.3, 'door'),
			archPane(3.4, 4.1, 4, 6.65, 7.2),
			rr,
			re
		];
	}

	function apartment(share) {
		return [
			...box(0, 0, 0, 5, 3.6, 8.4),
			...parapet(0, 0, 8.4, 5, 3.6),
			...grid(4, 5, (c, r) =>
				recessFront(
					0.45 + c * 1.12,
					1.15 + c * 1.12,
					3.6,
					1.4 + r * 1.4,
					2.3 + r * 1.4,
					lit(c + r * 4, share) ? 'lit' : 'glass'
				)
			).flat(),
			...grid(3, 5, (c, r) =>
				recessSide(
					5,
					0.35 + c * 1.1,
					0.95 + c * 1.1,
					1.4 + r * 1.4,
					2.3 + r * 1.4,
					lit(c + r * 3 + 5, share) ? 'lit' : 'glassSide'
				)
			).flat(),
			...recessFront(2.0, 3.0, 3.6, 0, 1.0, 'door'),
			...box(0.5, 0.5, 8.4, 1.0, 0.9, 0.6, { top: 'roofSide' }),
			...box(3.2, 0.6, 8.4, 0.8, 0.8, 0.4, { top: 'roofSide' })
		];
	}

	function tower(share) {
		return [
			...box(0, 0, 0, 4, 4, 12),
			...parapet(0, 0, 12, 4, 4),
			...grid(5, 10, (c, r) =>
				frontPane(
					0.3 + c * 0.76,
					0.75 + c * 0.76,
					4,
					1.8 + r * 1.0,
					2.3 + r * 1.0,
					lit(c + r * 5, share) ? 'lit' : 'glass'
				)
			),
			...grid(5, 10, (c, r) =>
				sidePane(
					4,
					0.3 + c * 0.76,
					0.75 + c * 0.76,
					1.8 + r * 1.0,
					2.3 + r * 1.0,
					lit(c + r * 5 + 2, share) ? 'lit' : 'glassSide'
				)
			),
			...box(1.3, 4, 0, 1.4, 0.7, 1.4, { top: 'roofSide' }),
			frontPane(1.6, 2.4, 4.7, 0, 1.1, 'glass'),
			...box(0.6, 0.6, 12, 1.4, 1.2, 0.5, { top: 'roofSide' })
		];
	}

	function shop() {
		return [
			...box(0, 0, 0, 4.6, 3.8, 3.4),
			...parapet(0, 0, 3.4, 4.6, 3.8),
			...box(0, 3.8, 2.75, 4.6, 0.25, 0.65, { front: 'sign', side: 'signSide', top: 'signSide' }),
			...recessFront(0.4, 2.6, 3.8, 0.6, 2.2),
			frontPane(1.45, 1.55, 3.8, 0.6, 2.2, 'door'),
			...recessFront(3.0, 3.9, 3.8, 0, 2.25, 'door'),
			...box(4.6, 1.0, 1.7, 0.35, 1.0, 0.7, { front: 'metal', side: 'metalSide', top: 'metal' }),
			...recessSide(4.6, 2.4, 3.3, 0.8, 2.0),
			...awning(0.25, 2.75, 3.8, 2.6, 0.9, 0.55, 6),
			...plant(4.0, 4.2, 0, 0.7),
			...box(-0.9, 3.6, 0, 0.5, 0.5, 1.0, { front: 'mail', side: 'woodSide', top: 'mail' })
		];
	}

	function cafe() {
		const [back, side, front, roof, edge] = gableY(0, 0, 0, 4.2, 3.8, 2.8, 1.8);
		return [
			back,
			side,
			...recessSide(4.2, 1.2, 2.6, 0.9, 2.0),
			front,
			...recessFront(0.4, 2.4, 3.8, 0.5, 2.1),
			...recessFront(2.8, 3.6, 3.8, 0, 2.1, 'door'),
			archPane(1.8, 2.4, 3.8, 3.0, 3.4),
			...awning(0.2, 2.6, 3.8, 2.5, 0.8, 0.5, 6),
			roof,
			edge,
			...plant(3.7, 4.1, 0, 0.7)
		];
	}

	const KINDS = { cottage, house, modern, victorian, apartment, tower, shop, cafe };

	function bounds(shapes) {
		const xs = [];
		const ys = [];
		for (const s of shapes) {
			if (s.circle) {
				const [cx, cy, r] = s.circle;
				xs.push(cx - r, cx + r);
				ys.push(cy - r, cy + r);
				continue;
			}
			for (const pair of s.points.split(' ')) {
				const [px, py] = pair.split(',').map(Number);
				xs.push(px);
				ys.push(py);
			}
		}
		return {
			minX: Math.min(...xs),
			maxX: Math.max(...xs),
			minY: Math.min(...ys),
			maxY: Math.max(...ys)
		};
	}

	export function buildingShapes(kind, share = 0.3) {
		const shapes = (KINDS[kind] ?? house)(share);
		const b = bounds(shapes);
		return {
			shapes,
			cx: (b.minX + b.maxX) / 2,
			base: b.maxY,
			width: b.maxX - b.minX,
			height: b.maxY - b.minY
		};
	}
</script>

<script>
	import { TONES } from './iso.js';

	let {
		kind = 'house',
		x = 0,
		y = 0,
		u,
		height,
		delay = 0,
		lit: share = 0.3,
		rise = true,
		ground = true
	} = $props();

	const built = $derived(buildingShapes(kind, share));
	const scale = $derived(u ?? (height ? height / built.height : 10));
</script>

<g transform="translate({x} {y}) scale({scale}) translate({-built.cx} {-built.base})">
	<g class="body" class:rise style:animation-delay="{delay}ms">
		{#if ground}
			<ellipse
				cx={built.cx}
				cy={built.base - 0.1}
				rx={built.width * 0.5}
				ry={built.width * 0.13}
				class="ground"
			/>
		{/if}
		{#each built.shapes as s, i (i)}
			{#if s.circle}
				<circle cx={s.circle[0]} cy={s.circle[1]} r={s.circle[2]} style:fill={TONES[s.tone]} />
			{:else if s.line}
				<polyline
					points={s.points}
					fill="none"
					style:stroke={TONES.edge}
					stroke-width="0.3"
					stroke-linecap="round"
					stroke-linejoin="round"
				/>
			{:else}
				<polygon
					points={s.points}
					style:fill={TONES[s.tone]}
					style:stroke={s.edge ? TONES.edge : TONES[s.tone]}
					stroke-width={s.edge ? 0.26 : 0.04}
					stroke-linejoin="round"
				/>
			{/if}
		{/each}
	</g>
</g>

<style>
	.ground {
		fill: var(--rt-ink);
		opacity: 0.12;
	}
	.body {
		transform-box: fill-box;
		transform-origin: bottom center;
	}
	@media (prefers-reduced-motion: no-preference) {
		.rise {
			animation: rise var(--rt-motion-slow) var(--rt-motion-ease) backwards;
		}
	}
	@keyframes rise {
		from {
			scale: 1 0.1;
			opacity: 0;
		}
		50% {
			opacity: 1;
		}
	}
</style>
