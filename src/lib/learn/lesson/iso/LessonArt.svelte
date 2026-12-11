<script module>
	import { project } from './iso.js';
	import { artFor } from './lessonArt.js';

	const anchor = (s) => {
		const [ax, ay] = s.at ? project(...s.at) : [0, 0];
		const [ox, oy] = s.offset ?? [0, 0];
		return [ax + ox, ay + oy];
	};

	function extent(s) {
		const [dx, dy] = anchor(s);
		if (s.points) {
			return s.points.split(' ').map((p) => p.split(',').map(Number));
		}
		if (s.ellipse) {
			const [cx, cy, rx, ry] = s.ellipse;
			return [
				[cx - rx + dx, cy - ry + dy],
				[cx + rx + dx, cy + ry + dy]
			];
		}
		if (s.circle) {
			const [cx, cy, r] = s.circle;
			return [
				[cx - r, cy - r],
				[cx + r, cy + r]
			];
		}
		if (s.rect) {
			const [x, y, w, h] = s.rect;
			return [
				[x, y],
				[x + w, y + h]
			];
		}
		const nums = s.path.match(/-?\d*\.?\d+/g).map(Number);
		const out = [];
		for (let i = 0; i + 1 < nums.length; i += 2) out.push([nums[i] + dx, nums[i + 1] + dy]);
		return out;
	}

	export function artShapes(icon) {
		const shapes = artFor(icon)();
		const all = shapes.flatMap(extent);
		const xs = all.map((p) => p[0]);
		const ys = all.map((p) => p[1]);
		const [minX, maxX, minY, maxY] = [
			Math.min(...xs),
			Math.max(...xs),
			Math.min(...ys),
			Math.max(...ys)
		];
		const side = Math.max(maxX - minX, maxY - minY) * 1.04;
		const box = [(minX + maxX) / 2 - side / 2, (minY + maxY) / 2 - side / 2, side, side];
		return { shapes, box: box.map((n) => Math.round(n * 100) / 100).join(' ') };
	}
</script>

<script>
	let { icon = 'block', size = 64, still = false, float = false } = $props();

	const art = $derived(artShapes(icon));
</script>

<svg
	class="art"
	class:still
	class:float
	viewBox={art.box}
	width={size}
	height={size}
	aria-hidden="true"
	focusable="false"
>
	<g class="art__body">
		{#each art.shapes as s, i (i)}
			{@const [dx, dy] = anchor(s)}
			<g transform={dx || dy ? `translate(${dx} ${dy})` : undefined}>
				{#if s.points}
					<polygon
						points={s.points}
						class:shadow={s.fill === 'shadow'}
						style:fill={s.fill === 'shadow' ? undefined : s.fill}
						style:stroke={s.fill === 'shadow' ? undefined : s.fill}
						stroke-width="0.03"
						stroke-linejoin="round"
					/>
				{:else if s.ellipse}
					<ellipse
						cx={s.ellipse[0]}
						cy={s.ellipse[1]}
						rx={s.ellipse[2]}
						ry={s.ellipse[3]}
						style:fill={s.fill}
						style:stroke={s.stroke}
						stroke-width={s.width}
					/>
				{:else if s.circle}
					<circle cx={s.circle[0]} cy={s.circle[1]} r={s.circle[2]} style:fill={s.fill} />
				{:else if s.rect}
					<rect
						x={s.rect[0]}
						y={s.rect[1]}
						width={s.rect[2]}
						height={s.rect[3]}
						style:fill={s.fill}
					/>
				{:else}
					<path
						d={s.path}
						style:fill={s.fill}
						style:stroke={s.stroke}
						stroke-width={s.width}
						stroke-linecap="round"
						stroke-linejoin="round"
					/>
				{/if}
			</g>
		{/each}
	</g>
</svg>

<style>
	.art {
		display: block;
		overflow: visible;
	}
	.shadow {
		fill: var(--rt-ink);
		opacity: 0.1;
	}
	.art__body {
		transform-box: fill-box;
		transform-origin: bottom center;
	}
	@media (prefers-reduced-motion: no-preference) {
		.art:not(.still) .art__body {
			animation: pop 560ms var(--rt-motion-ease) backwards;
		}
		.art.float .art__body {
			animation:
				pop 560ms var(--rt-motion-ease) backwards,
				bob 2.6s ease-in-out 600ms infinite;
		}
	}
	@keyframes pop {
		from {
			scale: 0.4;
			opacity: 0;
		}
	}
	@keyframes bob {
		50% {
			translate: 0 -4%;
		}
	}
</style>
