<script>
	import { onMount } from 'svelte';
	import BriefPill from '#lib/brief/BriefPill.svelte';
	import { anchors } from '#lib/brief/dock.svelte.js';
	import { brief, placePreview } from '#lib/brief/player.svelte.js';

	const STORAGE_KEY = 'rt-brief-dock';
	const DOCKS = ['top-right', 'bottom-left', 'bottom-center', 'bottom-right'];
	const DRAG_THRESHOLD = 4;
	const EDGE = 24;
	const FLOAT_WIDTH = 416;

	let el = $state();
	let dock = $state('top-right');
	let dragPoint = $state(null);
	let box = $state({ left: EDGE, top: EDGE, width: FLOAT_WIDTH, height: 0 });
	let moved = false;
	let settling = $state(false);
	let settleTimer;

	const dragging = $derived(dragPoint !== null);

	onMount(() => {
		const saved = localStorage.getItem(STORAGE_KEY);
		if (DOCKS.includes(saved)) dock = saved;
		let frame;
		const track = () => {
			measure();
			frame = requestAnimationFrame(track);
		};
		frame = requestAnimationFrame(track);
		return () => cancelAnimationFrame(frame);
	});

	function dockBox(name) {
		const width = Math.min(FLOAT_WIDTH, window.innerWidth - EDGE * 2);
		const height = el?.offsetHeight || 48;
		const bottom = window.innerHeight - EDGE - height;
		if (name === 'bottom-center') return { left: (window.innerWidth - width) / 2, top: bottom, width };
		if (name === 'bottom-right') return { left: window.innerWidth - EDGE - width, top: bottom, width };
		if (name === 'top-right' && anchors.slot) {
			const rect = anchors.slot.getBoundingClientRect();
			const fill = !brief.preview;
			return {
				left: rect.left,
				top: rect.top,
				width: rect.width,
				height: fill ? rect.height : 0
			};
		}
		return { left: EDGE, top: bottom, width };
	}

	function measure() {
		if (!el) return;
		const next = dragPoint ?? dockBox(dock);
		const width = dragPoint ? box.width : next.width;
		const fillHeight = dragPoint ? 0 : (next.height ?? 0);
		if (
			next.left !== box.left ||
			next.top !== box.top ||
			width !== box.width ||
			fillHeight !== box.height
		) {
			box = { left: next.left, top: next.top, width, height: fillHeight };
		}
		const video = brief.preview ? el.querySelector('.rt-audio-pill__video') : null;
		placePreview(video ? video.getBoundingClientRect() : null);
	}

	$effect(() => {
		brief.preview;
		return () => placePreview(null);
	});

	function nearestDock(x, y) {
		let best = dock;
		let bestDistance = Infinity;
		for (const name of DOCKS) {
			if (name === 'top-right' && !anchors.slot) continue;
			const target = dockBox(name);
			const height = el.offsetHeight;
			const distance = Math.hypot(
				target.left + target.width / 2 - x,
				target.top + height / 2 - y
			);
			if (distance < bestDistance) {
				best = name;
				bestDistance = distance;
			}
		}
		return best;
	}

	function startDrag(event) {
		if (event.button !== 0 || event.target.closest('button')) return;
		if (event.target.closest('input[type="range"]')) return;
		const rect = el.getBoundingClientRect();
		const grabX = event.clientX - rect.left;
		const grabY = event.clientY - rect.top;
		const originX = event.clientX;
		const originY = event.clientY;
		const width = rect.width;
		moved = false;

		const move = (e) => {
			if (!moved && Math.hypot(e.clientX - originX, e.clientY - originY) < DRAG_THRESHOLD) return;
			moved = true;
			box = { ...box, width };
			dragPoint = {
				left: Math.max(0, Math.min(e.clientX - grabX, window.innerWidth - width)),
				top: Math.max(0, Math.min(e.clientY - grabY, window.innerHeight - rect.height))
			};
		};
		const end = () => {
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', end);
			window.removeEventListener('pointercancel', end);
			if (!moved || !dragPoint) return;
			const centerX = dragPoint.left + width / 2;
			const centerY = dragPoint.top + rect.height / 2;
			dock = nearestDock(centerX, centerY);
			localStorage.setItem(STORAGE_KEY, dock);
			settling = true;
			clearTimeout(settleTimer);
			settleTimer = setTimeout(() => (settling = false), 360);
			dragPoint = null;
		};
		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', end);
		window.addEventListener('pointercancel', end);
	}

	function swallowClickAfterDrag(event) {
		if (!moved) return;
		moved = false;
		event.stopPropagation();
		event.preventDefault();
	}
</script>

<div
	class="floating-brief"
	class:floating-brief--dragging={dragging}
	class:floating-brief--settling={settling}
	bind:this={el}
	style:left="{box.left}px"
	style:top="{box.top}px"
	style:width="{box.width}px"
	style:height={box.height ? `${box.height}px` : undefined}
	onpointerdown={startDrag}
	onclickcapture={swallowClickAfterDrag}
	role="presentation"
>
	<BriefPill previewable />
</div>

<style>
	.floating-brief {
		display: none;
	}
	@media (min-width: 768px) {
		.floating-brief {
			display: block;
			position: fixed;
			z-index: 44;
			box-sizing: border-box;
			touch-action: none;
			cursor: grab;
			user-select: none;
		}
		.floating-brief--settling {
			transition:
				left 320ms var(--rt-motion-ease-out),
				top 320ms var(--rt-motion-ease-out),
				width 320ms var(--rt-motion-ease-out);
		}
		.floating-brief--dragging {
			cursor: grabbing;
			transition: none;
		}
		.floating-brief--dragging :global(button) {
			cursor: grabbing;
		}
	}
</style>
