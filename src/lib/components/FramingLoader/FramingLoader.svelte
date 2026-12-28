<script module>
	import { drawFrame, lumberFrom } from './framing.js';

	const LEAVE_MS = 420;
	const MAX_PIXEL_RATIO = 2;
	const PIECES = '.rt-skeleton__line, .rt-skeleton--circle, .rt-skeleton--block';
	const ROWS = '[data-frame-row]';

	function measure(root, canvas) {
		const column = root.parentElement;
		const gutter = parseFloat(getComputedStyle(column).paddingLeft) || 0;
		const box = root.getBoundingClientRect();
		const left = box.left - gutter;
		const width = box.width + gutter * 2;
		const height = box.height;
		const ratio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
		canvas.width = Math.round(width * ratio);
		canvas.height = Math.round(height * ratio);
		canvas.style.width = `${width}px`;
		canvas.style.height = `${height}px`;
		canvas.style.left = `${-gutter}px`;
		canvas.getContext('2d').setTransform(ratio, 0, 0, ratio, 0, 0);
		const pieces = [...root.querySelectorAll(PIECES)].map((el) => {
			const rect = el.getBoundingClientRect();
			return {
				x: rect.left - left,
				y: rect.top - box.top,
				width: rect.width,
				height: rect.height
			};
		});
		const beams = [...root.querySelectorAll(ROWS)].map(
			(el) => el.getBoundingClientRect().bottom - box.top
		);
		return {
			width,
			height,
			pieces,
			beams,
			stage: root.offsetParent,
			left: root.offsetLeft - gutter,
			top: root.offsetTop
		};
	}

	function leave(canvas, lumber, layout, seconds) {
		const { stage, left, top } = layout;
		if (!stage?.isConnected) {
			canvas.remove();
			return;
		}
		canvas.style.left = `${left}px`;
		canvas.style.top = `${top}px`;
		stage.append(canvas);
		const ctx = canvas.getContext('2d');
		const started = performance.now();
		const step = (now) => {
			const share = (now - started) / LEAVE_MS;
			if (share >= 1 || !stage.isConnected) {
				canvas.remove();
				return;
			}
			drawFrame(ctx, lumber, layout, seconds, Math.max(0, share));
			requestAnimationFrame(step);
		};
		drawFrame(ctx, lumber, layout, seconds);
		requestAnimationFrame(step);
	}

	function framed(root) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const canvas = document.createElement('canvas');
		canvas.className = 'rt-framing-loader__canvas';
		canvas.setAttribute('aria-hidden', 'true');
		root.append(canvas);
		root.classList.add('rt-framing-loader--framed');
		const ctx = canvas.getContext('2d');
		const started = performance.now();
		let lumber = lumberFrom(getComputedStyle(root));
		let layout = measure(root, canvas);
		let visible = true;
		let frame = 0;
		let seconds = 0;

		const step = (now) => {
			seconds = Math.max(0, now - started) / 1000;
			drawFrame(ctx, lumber, layout, seconds);
			frame = visible ? requestAnimationFrame(step) : 0;
		};
		const resized = new ResizeObserver(() => {
			lumber = lumberFrom(getComputedStyle(root));
			if (root.isConnected) layout = measure(root, canvas);
		});
		const seen = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
			if (visible && !frame) frame = requestAnimationFrame(step);
		});
		resized.observe(root);
		seen.observe(root);
		frame = requestAnimationFrame(step);

		return () => {
			cancelAnimationFrame(frame);
			resized.disconnect();
			seen.disconnect();
			if (visible) leave(canvas, lumber, layout, seconds);
			else canvas.remove();
		};
	}
</script>

<script>
	let { label = 'Loading', count = 1, children } = $props();
</script>

<div class="rt-framing-loader" role="status" aria-label={label} aria-busy="true" {@attach framed}>
	<div class="rt-framing-loader__shapes" aria-hidden="true" inert>
		{#each { length: count }, i (i)}{@render children?.(i)}{/each}
	</div>
</div>

<style>
	.rt-framing-loader {
		position: relative;
		min-width: 0;
	}
	:global(.rt-framing-loader--framed) .rt-framing-loader__shapes {
		visibility: hidden;
	}
	:global(.rt-framing-loader__canvas) {
		position: absolute;
		z-index: var(--rt-z-raised);
		top: 0;
		pointer-events: none;
	}
</style>
