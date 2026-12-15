<script>
	import LessonArt from '../iso/LessonArt.svelte';

	let { icon = 'book' } = $props();

	const C = { x: 160, y: 90, r: 64 };
	const k = C.r * 0.707;
	const shadow = `M ${C.x + k},${C.y - k} L ${C.x + k + 220},${C.y - k + 220} L ${C.x - k + 220},${C.y + k + 220} L ${C.x - k},${C.y + k} Z`;
	const SPARKS = [
		{ x: 78, y: 46, s: 7, d: 0 },
		{ x: 248, y: 58, s: 5, d: 700 },
		{ x: 238, y: 140, s: 6, d: 1300 },
		{ x: 92, y: 128, s: 4, d: 400 }
	];
	const spark = (s) => `M 0,${-s} Q 0,0 ${s},0 Q 0,0 0,${s} Q 0,0 ${-s},0 Q 0,0 0,${-s} Z`;
</script>

<div class="badge" aria-hidden="true">
	<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice">
		<path d={shadow} class="shadow" />
		<circle cx={C.x} cy={C.y} r={C.r + 6} class="rim" />
		<circle cx={C.x} cy={C.y} r={C.r} class="disc" />
		<ellipse cx={C.x} cy={C.y + 40} rx="40" ry="9" class="floor" />
		{#each SPARKS as p, i (i)}
			<g transform="translate({p.x} {p.y})">
				<path d={spark(p.s)} class="spark" style:animation-delay="{p.d}ms" />
			</g>
		{/each}
	</svg>
	<div class="badge__art">
		<LessonArt {icon} size="100%" float />
	</div>
</div>

<style>
	.badge {
		position: relative;
		width: 100%;
		aspect-ratio: 16 / 9;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		overflow: hidden;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.shadow {
		fill: var(--rt-ink);
		opacity: 0.06;
	}
	.rim {
		fill: var(--rt-paper);
	}
	.disc {
		fill: var(--rt-map-ramp-start);
	}
	.floor {
		fill: var(--rt-map-ramp-2);
		opacity: 0.6;
	}
	.spark {
		fill: var(--rt-gold-2);
		transform-box: fill-box;
		transform-origin: center;
	}
	.badge__art {
		position: absolute;
		left: 50%;
		top: 50%;
		translate: -50% -54%;
		height: 58%;
		aspect-ratio: 1;
	}
	@media (prefers-reduced-motion: no-preference) {
		.rim,
		.disc {
			transform-box: fill-box;
			transform-origin: center;
			animation: pop var(--rt-motion-slow) var(--rt-motion-ease) backwards;
		}
		.spark {
			animation: twinkle var(--rt-motion-slow) ease-in-out infinite;
		}
	}
	@keyframes pop {
		from {
			scale: 0.3;
			opacity: 0;
		}
	}
	@keyframes twinkle {
		0%,
		100% {
			scale: 0.4;
			opacity: 0.3;
		}
		50% {
			scale: 1;
			opacity: 1;
			rotate: 45deg;
		}
	}
</style>
