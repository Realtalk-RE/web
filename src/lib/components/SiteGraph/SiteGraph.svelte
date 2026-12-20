<script>
	import { onMount } from 'svelte';

	let {
		nodes = [],
		links = [],
		selected = '',
		onselect = () => {},
		label = 'Site map graph'
	} = $props();

	let stage = $state();
	let canvas = $state();

	let sim = [];
	let edges = [];
	let byId = new Map();
	let neighbours = new Map();
	let view = { x: 0, y: 0, k: 1 };
	let size = { width: 0, height: 0, dpr: 1 };
	let alpha = 1;
	let time = 0;
	let hover = '';
	let drag = null;
	let pan = null;
	let moved = false;
	let palette = {};
	let reduced = false;
	let frame = 0;
	let maxViews = 1;
	let maxVisitors = 1;

	const REPEL = 5200;
	const SPRING = 0.03;
	const LINK_LENGTH = 90;
	const CENTER = 0.0025;
	const DAMPING = 0.82;
	const REST_ALPHA = 0.02;

	function readPalette() {
		const style = getComputedStyle(canvas);
		const read = (name) => style.getPropertyValue(name).trim();
		palette = {
			ground: read('--rt-card-ground'),
			line: read('--rt-line'),
			ink: read('--rt-ink'),
			quiet: read('--rt-ink-2'),
			glow: read('--rt-blue'),
			ring: read('--rt-gold-3'),
			font: read('--rt-font-family')
		};
	}

	const heat = (node) => (node.views > 0 ? Math.log1p(node.views) / Math.log1p(maxViews) : 0);
	const warmth = (node) =>
		node.visitors > 0 ? Math.log1p(node.visitors) / Math.log1p(maxVisitors) : 0;
	const radiusOf = (node) => 4 + heat(node) * 10;

	function build() {
		const previous = byId;
		maxViews = Math.max(1, ...nodes.map((n) => n.views ?? 0));
		maxVisitors = Math.max(1, ...nodes.map((n) => n.visitors ?? 0));
		sim = nodes.map((node, index) => {
			const old = previous.get(node.id);
			const angle = index * 2.399963;
			const spread = 24 * Math.sqrt(index + 1);
			return {
				...node,
				views: node.views ?? 0,
				visitors: node.visitors ?? 0,
				x: old?.x ?? Math.cos(angle) * spread,
				y: old?.y ?? Math.sin(angle) * spread,
				vx: 0,
				vy: 0,
				phase: index * 1.7,
				pinned: false
			};
		});
		byId = new Map(sim.map((node) => [node.id, node]));
		edges = links
			.map((link) => ({ source: byId.get(link.source), target: byId.get(link.target) }))
			.filter((edge) => edge.source && edge.target);
		neighbours = new Map(sim.map((node) => [node.id, new Set([node.id])]));
		for (const { source, target } of edges) {
			neighbours.get(source.id).add(target.id);
			neighbours.get(target.id).add(source.id);
		}
		alpha = 1;
		settle(400);
		fit();
		draw();
	}

	function step() {
		const count = sim.length;
		for (let i = 0; i < count; i++) {
			const a = sim[i];
			for (let j = i + 1; j < count; j++) {
				const b = sim[j];
				const dx = a.x - b.x;
				const dy = a.y - b.y;
				const d2 = dx * dx + dy * dy + 0.01;
				if (d2 > 160000) continue;
				const push = (REPEL * alpha) / d2;
				const dist = Math.sqrt(d2);
				const fx = (dx / dist) * push;
				const fy = (dy / dist) * push;
				a.vx += fx;
				a.vy += fy;
				b.vx -= fx;
				b.vy -= fy;
			}
		}
		for (const { source, target } of edges) {
			const dx = target.x - source.x;
			const dy = target.y - source.y;
			const dist = Math.sqrt(dx * dx + dy * dy) || 0.01;
			const pull = (dist - LINK_LENGTH) * SPRING * alpha;
			const fx = (dx / dist) * pull;
			const fy = (dy / dist) * pull;
			source.vx += fx;
			source.vy += fy;
			target.vx -= fx;
			target.vy -= fy;
		}
		for (const node of sim) {
			node.vx -= node.x * CENTER;
			node.vy -= node.y * CENTER;
			if (node.pinned) {
				node.vx = 0;
				node.vy = 0;
				continue;
			}
			node.vx *= DAMPING;
			node.vy *= DAMPING;
			node.x += node.vx;
			node.y += node.vy;
		}
		alpha = Math.max(REST_ALPHA, alpha * 0.985);
	}

	function settle(rounds) {
		for (let i = 0; i < rounds; i++) step();
	}

	function fit() {
		if (!sim.length || !size.width) return;
		const xs = sim.map((n) => n.x);
		const ys = sim.map((n) => n.y);
		const spanX = Math.max(...xs) - Math.min(...xs) + 80;
		const spanY = Math.max(...ys) - Math.min(...ys) + 80;
		view.k = Math.min(1.4, Math.max(0.3, Math.min(size.width / spanX, size.height / spanY)));
		view.x = -((Math.max(...xs) + Math.min(...xs)) / 2) * view.k;
		view.y = -((Math.max(...ys) + Math.min(...ys)) / 2) * view.k;
	}

	function wobble(node) {
		if (reduced) return { x: node.x, y: node.y };
		return {
			x: node.x + Math.sin(time * 0.9 + node.phase) * 1.6,
			y: node.y + Math.cos(time * 0.7 + node.phase) * 1.6
		};
	}

	function faded(node) {
		const focus = hover || selected;
		return focus ? !neighbours.get(focus)?.has(node.id) : false;
	}

	function draw() {
		if (!canvas || !size.width) return;
		const ctx = canvas.getContext('2d');
		ctx.setTransform(size.dpr, 0, 0, size.dpr, 0, 0);
		ctx.clearRect(0, 0, size.width, size.height);
		ctx.translate(size.width / 2 + view.x, size.height / 2 + view.y);
		ctx.scale(view.k, view.k);
		const focus = hover || selected;

		ctx.lineWidth = 1 / view.k;
		for (const { source, target } of edges) {
			const lit = focus && (source.id === focus || target.id === focus);
			ctx.globalAlpha = lit ? 0.9 : focus ? 0.12 : 0.45;
			ctx.strokeStyle = lit ? palette.glow : palette.line;
			const a = wobble(source);
			const b = wobble(target);
			ctx.beginPath();
			ctx.moveTo(a.x, a.y);
			ctx.lineTo(b.x, b.y);
			ctx.stroke();
		}

		for (const node of sim) {
			const dim = faded(node);
			const h = heat(node);
			const w = warmth(node);
			const pulse = reduced ? 1 : 1 + 0.14 * h * Math.sin(time * 2 + node.phase);
			const r = radiusOf(node) * (node.id === focus ? 1.15 : 1);
			const at = wobble(node);
			ctx.globalAlpha = dim ? 0.15 : 1;

			if (h > 0) {
				const reach = r + 8 + h * 56 * pulse;
				const glow = ctx.createRadialGradient(at.x, at.y, r * 0.4, at.x, at.y, reach);
				glow.addColorStop(0, palette.glow);
				glow.addColorStop(1, 'transparent');
				ctx.globalAlpha = (dim ? 0.08 : 0.25 + 0.55 * h) * pulse;
				ctx.fillStyle = glow;
				ctx.beginPath();
				ctx.arc(at.x, at.y, reach, 0, Math.PI * 2);
				ctx.fill();
				ctx.globalAlpha = dim ? 0.15 : 1;
			}

			ctx.fillStyle = h > 0 ? palette.glow : palette.quiet;
			ctx.beginPath();
			ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
			ctx.fill();

			if (w > 0) {
				ctx.globalAlpha = dim ? 0.15 : 0.35 + 0.65 * w;
				ctx.strokeStyle = palette.ring;
				ctx.lineWidth = (1 + w * 3) / view.k;
				ctx.beginPath();
				ctx.arc(at.x, at.y, r + 3 + w * 2, 0, Math.PI * 2);
				ctx.stroke();
			}

			const shown = node.id === focus || (!dim && (view.k > 1.6 || h > 0.75));
			if (shown) {
				ctx.globalAlpha = dim ? 0.2 : 1;
				ctx.fillStyle = palette.ink;
				ctx.font = `${12 / view.k}px ${palette.font}`;
				ctx.textAlign = 'center';
				ctx.fillText(node.label, at.x, at.y + r + 14 / view.k);
			}
		}
		ctx.globalAlpha = 1;
	}

	function loop(now) {
		time = now / 1000;
		step();
		draw();
		frame = requestAnimationFrame(loop);
	}

	function resize() {
		const box = stage.getBoundingClientRect();
		size = {
			width: box.width,
			height: box.height,
			dpr: Math.min(window.devicePixelRatio || 1, 2)
		};
		canvas.width = Math.round(box.width * size.dpr);
		canvas.height = Math.round(box.height * size.dpr);
		fit();
		draw();
	}

	function toWorld(event) {
		const box = canvas.getBoundingClientRect();
		return {
			x: (event.clientX - box.left - size.width / 2 - view.x) / view.k,
			y: (event.clientY - box.top - size.height / 2 - view.y) / view.k
		};
	}

	function hit(point) {
		let best = '';
		let bestDistance = Infinity;
		for (const node of sim) {
			const reach = radiusOf(node) + 6;
			const d = Math.hypot(node.x - point.x, node.y - point.y);
			if (d <= reach && d < bestDistance) {
				best = node.id;
				bestDistance = d;
			}
		}
		return best;
	}

	function down(event) {
		canvas.setPointerCapture(event.pointerId);
		moved = false;
		const id = hit(toWorld(event));
		if (id) {
			drag = byId.get(id);
			drag.pinned = true;
		} else {
			pan = { x: event.clientX, y: event.clientY, vx: view.x, vy: view.y };
		}
	}

	function move(event) {
		if (drag) {
			const point = toWorld(event);
			drag.x = point.x;
			drag.y = point.y;
			moved = true;
			alpha = Math.max(alpha, 0.1);
		} else if (pan) {
			view.x = pan.vx + event.clientX - pan.x;
			view.y = pan.vy + event.clientY - pan.y;
			moved = true;
		} else {
			hover = hit(toWorld(event));
			canvas.style.cursor = hover ? 'pointer' : 'grab';
		}
		if (reduced) draw();
	}

	function up(event) {
		const point = toWorld(event);
		if (drag) drag.pinned = false;
		if (!moved) onselect(hit(point));
		drag = null;
		pan = null;
		if (reduced) draw();
	}

	function leave() {
		hover = '';
		if (reduced) draw();
	}

	function wheel(event) {
		event.preventDefault();
		const box = canvas.getBoundingClientRect();
		const px = event.clientX - box.left - size.width / 2;
		const py = event.clientY - box.top - size.height / 2;
		const next = Math.min(4, Math.max(0.3, view.k * Math.exp(-event.deltaY * 0.0015)));
		const ratio = next / view.k;
		view.x = px - (px - view.x) * ratio;
		view.y = py - (py - view.y) * ratio;
		view.k = next;
		if (reduced) draw();
	}

	$effect(() => {
		nodes;
		links;
		if (canvas) build();
	});

	$effect(() => {
		selected;
		if (reduced && canvas) draw();
	});

	onMount(() => {
		const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
		reduced = motion.matches;
		readPalette();
		resize();
		build();
		const observer = new ResizeObserver(resize);
		observer.observe(stage);
		const scheme = window.matchMedia('(prefers-color-scheme: dark)');
		const repaint = () => {
			readPalette();
			draw();
		};
		scheme.addEventListener('change', repaint);
		canvas.addEventListener('wheel', wheel, { passive: false });
		if (!reduced) frame = requestAnimationFrame(loop);
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			scheme.removeEventListener('change', repaint);
			canvas.removeEventListener('wheel', wheel);
		};
	});
</script>

<div class="rt-site-graph" bind:this={stage}>
	<canvas
		bind:this={canvas}
		role="img"
		aria-label={label}
		onpointerdown={down}
		onpointermove={move}
		onpointerup={up}
		onpointerleave={leave}
	></canvas>
</div>

<style>
	.rt-site-graph {
		width: 100%;
		height: 100%;
		background: var(--rt-card-ground);
		border-radius: var(--rt-radius-card);
		overflow: hidden;
	}

	canvas {
		display: block;
		width: 100%;
		height: 100%;
		touch-action: none;
		cursor: grab;
	}
</style>
