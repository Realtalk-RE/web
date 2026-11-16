<script module>
	export { fireworks, moneyRain } from './celebrate.js';

	/**
	 * RealTalk Confetti — a one-shot celebration burst for real wins (payment received, first
	 * post published, poll vote locked in). Not for routine clicks: delight that fires on
	 * everything stops being delight.
	 *
	 * No new colors (rule 05): pieces are Blue, CTA blue, Up green and Ink — the brand's own
	 * palette, read live from the --rt-* tokens so it follows light/dark. Rectangles and pill
	 * dots only (the pill radius token).
	 *
	 * Physics is simulated up front (launch cone, gravity, air drag, flutter) and played back
	 * with the Web Animations API on transform + opacity only, so it stays smooth on the
	 * compositor even if the main thread is busy. ~40 DOM nodes — well inside DOM budget; one
	 * timer cleans up the whole batch. Skipped entirely under prefers-reduced-motion.
	 *
	 * Two ways to use it:
	 *   import { burst } from '#lib/components/Confetti/Confetti.svelte';
	 *   burst(element)              // from an element's center
	 *   burst({ x, y })             // from a viewport point
	 *   <Confetti fire={count} />   // fires from where it's placed whenever `fire` changes
	 *
	 * The bigger celebrations live next door in celebrate.js (canvas) and are re-exported here:
	 *   fireworks()   // the biggest moments only
	 *   moneyRain()   // money came back to the member — Up green bills and coins
	 */

	const COLORS = ['--rt-blue', '--rt-cta', '--rt-up', '--rt-ink', '--rt-blue'];
	const DEFAULTS = {
		count: 40,
		spread: 70, // degrees either side of straight up
		power: 1, // multiplies launch speed
		duration: 2200 // ms; shared by every piece and the cleanup timer
	};
	const GRAVITY = 0.32; // px / frame²
	const DRAG = 0.955; // per-frame velocity retention
	const TERMINAL = 5; // px / frame — confetti floats, it doesn't drop like a stone
	const SAMPLES = 36; // keyframes per piece
	const CLEANUP_BUFFER = 200;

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

	/** Simulate one piece and return WAAPI keyframes. */
	function trajectory(angleDeg, speed, frames) {
		const rad = (angleDeg * Math.PI) / 180;
		let vx = Math.cos(rad) * speed;
		let vy = Math.sin(rad) * speed;
		let x = 0;
		let y = 0;
		const spin = random(-14, 14); // deg / frame
		const flipRate = random(0.08, 0.22); // rad / frame — the "tumbling paper" flutter
		const wobble = random(0.6, 1.6);
		const wobbleRate = random(0.06, 0.12);
		const phase = random(0, Math.PI * 2);

		const keyframes = [];
		const every = frames / SAMPLES;
		for (let f = 0; f <= frames; f++) {
			vx *= DRAG;
			vy = Math.min(vy * DRAG + GRAVITY, TERMINAL);
			x += vx + Math.sin(f * wobbleRate + phase) * wobble;
			y += vy;
			if (f % every < 1 || f === frames) {
				const t = f / frames;
				keyframes.push({
					offset: t,
					transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(f * spin).toFixed(1)}deg) scaleY(${Math.cos(f * flipRate + phase).toFixed(3)})`,
					opacity: t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3
				});
			}
		}
		keyframes[keyframes.length - 1].offset = 1;
		return keyframes;
	}

	/**
	 * Fire a burst. `target` is an element (bursts from its center) or a { x, y } viewport point.
	 * Returns nothing; pieces remove themselves after `duration`.
	 */
	export function burst(target, options = {}) {
		if (typeof window === 'undefined') return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const { count, spread, power, duration } = { ...DEFAULTS, ...options };
		const { x, y } = originOf(target);
		const host = getLayer();
		const frames = Math.round((duration / 1000) * 60);
		const pieces = [];

		for (let i = 0; i < count; i++) {
			// Even spread across the cone, then jitter — avoids random clumping.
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
		}, duration + CLEANUP_BUFFER);
	}
</script>

<script>
	/** Declarative form: fires from this spot each time `fire` changes (skip the initial value
	 * with `fire={0}` and increment it, or pass `fire={true}` to fire once on mount). */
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
