<script module>
	export { fireworks, moneyRain } from './celebrate.js';

	const COLORS = ['--rt-blue', '--rt-cta', '--rt-up', '--rt-ink', '--rt-blue'];
	const DEFAULTS = {
		count: 40,
		spread: 70,
		power: 1,
		duration: 2200
	};
	const GRAVITY_PX_PER_FRAME_SQUARED = 0.32;
	const VELOCITY_KEPT_PER_FRAME = 0.955;
	const TERMINAL_PX_PER_FRAME = 5;
	const KEYFRAMES_PER_PIECE = 36;
	const CLEANUP_BUFFER_MS = 200;

	let layer;

	const random = (min, max) => min + Math.random() * (max - min);

	function getLayer() {
		if (layer?.isConnected) return layer;
		layer = document.createElement('div');
		layer.setAttribute('aria-hidden', 'true');
		Object.assign(layer.style, {
			position: 'fixed',
			inset: '0',
			pointerEvents: 'none',
			userSelect: 'none',
			overflow: 'hidden',
			zIndex: '2147483000'
		});
		document.body.append(layer);
		return layer;
	}

	function originOf(target) {
		if (target && typeof target.getBoundingClientRect === 'function') {
			const r = target.getBoundingClientRect();
			return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
		}
		return target ?? { x: window.innerWidth / 2, y: window.innerHeight / 3 };
	}

	function trajectory(angleDeg, speed, frames) {
		const rad = (angleDeg * Math.PI) / 180;
		let vx = Math.cos(rad) * speed;
		let vy = Math.sin(rad) * speed;
		let x = 0;
		let y = 0;
		const spinDegPerFrame = random(-14, 14);
		const flutterRadPerFrame = random(0.08, 0.22);
		const wobble = random(0.6, 1.6);
		const wobbleRate = random(0.06, 0.12);
		const phase = random(0, Math.PI * 2);

		const keyframes = [];
		const every = frames / KEYFRAMES_PER_PIECE;
		for (let f = 0; f <= frames; f++) {
			vx *= VELOCITY_KEPT_PER_FRAME;
			vy = Math.min(vy * VELOCITY_KEPT_PER_FRAME + GRAVITY_PX_PER_FRAME_SQUARED, TERMINAL_PX_PER_FRAME);
			x += vx + Math.sin(f * wobbleRate + phase) * wobble;
			y += vy;
			if (f % every < 1 || f === frames) {
				const t = f / frames;
				keyframes.push({
					offset: t,
					transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(f * spinDegPerFrame).toFixed(1)}deg) scaleY(${Math.cos(f * flutterRadPerFrame + phase).toFixed(3)})`,
					opacity: t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3
				});
			}
		}
		keyframes[keyframes.length - 1].offset = 1;
		return keyframes;
	}

	export function burst(target, options = {}) {
		if (typeof window === 'undefined') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const { count, spread, power, duration } = { ...DEFAULTS, ...options };
		const { x, y } = originOf(target);
		const host = getLayer();
		const frames = Math.round((duration / 1000) * 60);
		const pieces = [];

		for (let i = 0; i < count; i++) {
			const evenAngle = -90 - spread + ((spread * 2) / Math.max(count - 1, 1)) * i;
			const angle = evenAngle + random(-6, 6);
			const speed = random(9, 17) * power * (i % 2 ? 1 : 0.8);

			const piece = document.createElement('span');
			const isDot = i % 5 === 0;
			const w = isDot ? 7 : random(6, 9);
			const h = isDot ? 7 : random(10, 14);
			Object.assign(piece.style, {
				position: 'absolute',
				left: `${x - w / 2}px`,
				top: `${y - h / 2}px`,
				width: `${w}px`,
				height: `${h}px`,
				background: `var(${COLORS[i % COLORS.length]})`,
				borderRadius: isDot ? 'var(--rt-radius-pill)' : '0',
				willChange: 'transform, opacity'
			});
			host.append(piece);
			piece.animate(trajectory(angle, speed, frames), {
				duration,
				easing: 'linear',
				fill: 'forwards'
			});
			pieces.push(piece);
		}

		setTimeout(() => {
			for (const p of pieces) p.remove();
			if (layer && !layer.childElementCount) layer.remove();
		}, duration + CLEANUP_BUFFER_MS);
	}
</script>

<script>
	let { fire = 0, count, spread, power, duration } = $props();

	let anchor;
	let last;

	$effect(() => {
		const value = fire;
		if (value && value !== last) {
			burst(anchor, Object.fromEntries(Object.entries({ count, spread, power, duration }).filter(([, v]) => v !== undefined)));
		}
		last = value;
	});
</script>

<span bind:this={anchor} class="rt-confetti-anchor" aria-hidden="true"></span>

<style>
	.rt-confetti-anchor {
		display: block;
		width: 0;
		height: 0;
		margin: 0 auto;
	}
</style>
