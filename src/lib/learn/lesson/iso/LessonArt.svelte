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

	const id = $props.id();
	const art = $derived(artShapes(icon));
	const paint = (value) => value?.replaceAll('{id}', id);
	const filterOf = (blur) => (blur ? `url(#${id}-${blur})` : undefined);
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
	<defs>
		<linearGradient id="{id}-sheen" x1="0" y1="0" x2="0.6" y2="1">
			<stop offset="0" stop-color="#fff" stop-opacity="0.5" />
			<stop offset="0.55" stop-color="#fff" stop-opacity="0.06" />
			<stop offset="1" stop-color="#fff" stop-opacity="0" />
		</linearGradient>
		<linearGradient id="{id}-shade" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#000" stop-opacity="0.34" />
		</linearGradient>
		<linearGradient id="{id}-roundX" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#fff" stop-opacity="0.32" />
			<stop offset="0.3" stop-color="#fff" stop-opacity="0" />
			<stop offset="0.65" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#000" stop-opacity="0.38" />
		</linearGradient>
		<radialGradient id="{id}-orb" cx="0.36" cy="0.3" r="0.78">
			<stop offset="0" stop-color="#fff" stop-opacity="0.4" />
			<stop offset="0.4" stop-color="#fff" stop-opacity="0" />
			<stop offset="0.68" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#000" stop-opacity="0.42" />
		</radialGradient>
		<filter id="{id}-soft" x="-60%" y="-60%" width="220%" height="220%">
			<feGaussianBlur stdDeviation="0.07" />
		</filter>
		<filter id="{id}-blur" x="-40%" y="-40%" width="180%" height="180%">
			<feGaussianBlur stdDeviation="0.32" />
		</filter>
	</defs>
	<g class="art__body">
		{#each art.shapes as s, i (i)}
			{@const [dx, dy] = anchor(s)}
			{@const fill = paint(s.fill)}
			<g
				transform={dx || dy ? `translate(${dx} ${dy})` : undefined}
				opacity={s.opacity}
				filter={filterOf(s.blur)}
			>
				{#if s.points}
					<polygon
						points={s.points}
						class:shadow={s.fill === 'shadow'}
						style:fill={s.fill === 'shadow' ? undefined : fill}
						style:stroke={s.fill === 'shadow' || s.overlay ? undefined : fill}
						stroke-width={s.overlay ? undefined : 0.14}
						stroke-linejoin="round"
					/>
				{:else if s.ellipse}
					<ellipse
						cx={s.ellipse[0]}
						cy={s.ellipse[1]}
						rx={s.ellipse[2]}
						ry={s.ellipse[3]}
						style:fill={fill}
						style:stroke={s.stroke}
						stroke-width={s.width}
					/>
				{:else if s.circle}
					<circle cx={s.circle[0]} cy={s.circle[1]} r={s.circle[2]} style:fill={fill} />
				{:else if s.rect}
					<rect
						x={s.rect[0]}
						y={s.rect[1]}
						width={s.rect[2]}
						height={s.rect[3]}
						style:fill={fill}
					/>
				{:else}
					<path
						d={s.path}
						style:fill={fill}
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
		opacity: 0.28;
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
