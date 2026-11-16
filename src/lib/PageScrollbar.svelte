<script>
	import { onMount } from 'svelte';

	const MIN_THUMB_PX = 32;
	const IDLE_HIDE_MS = 900;

	let thumbHeight = $state(0);
	let thumbTop = $state(0);
	let scrollable = $state(false);
	let awake = $state(false);
	let dragging = $state(false);

	let idleTimer;
	let dragStartY = 0;
	let dragStartScroll = 0;

	function measure() {
		const root = document.documentElement;
		const viewport = window.innerHeight;
		const total = root.scrollHeight;
		scrollable = total > viewport + 1 && getComputedStyle(root).overflowY !== 'hidden';
		if (!scrollable) return;
		thumbHeight = Math.max(MIN_THUMB_PX, (viewport / total) * viewport);
		const travel = viewport - thumbHeight;
		const maxScroll = total - viewport;
		thumbTop = maxScroll > 0 ? (window.scrollY / maxScroll) * travel : 0;
	}

	function wake() {
		awake = true;
		clearTimeout(idleTimer);
		idleTimer = setTimeout(() => {
			if (!dragging) awake = false;
		}, IDLE_HIDE_MS);
	}

	function onScroll() {
		measure();
		wake();
	}

	function scrollPerThumbPixel() {
		const root = document.documentElement;
		const viewport = window.innerHeight;
		const travel = viewport - thumbHeight;
		return travel > 0 ? (root.scrollHeight - viewport) / travel : 0;
	}

	function startDrag(event) {
		event.preventDefault();
		dragging = true;
		dragStartY = event.clientY;
		dragStartScroll = window.scrollY;
		event.currentTarget.setPointerCapture(event.pointerId);
	}

	function drag(event) {
		if (!dragging) return;
		window.scrollTo({ top: dragStartScroll + (event.clientY - dragStartY) * scrollPerThumbPixel() });
	}

	function endDrag() {
		dragging = false;
		wake();
	}

	function jumpTo(event) {
		if (event.target !== event.currentTarget) return;
		const direction = event.clientY < thumbTop ? -1 : 1;
		window.scrollBy({ top: direction * window.innerHeight * 0.9 });
	}

	onMount(() => {
		measure();
		const resizes = new ResizeObserver(measure);
		resizes.observe(document.body);
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', measure);
		return () => {
			resizes.disconnect();
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', measure);
			clearTimeout(idleTimer);
		};
	});
</script>

{#if scrollable}
	<div
		class="page-scrollbar"
		class:page-scrollbar--awake={awake || dragging}
		aria-hidden="true"
		onpointerdown={jumpTo}
		onpointerenter={wake}
		onpointermove={wake}
	>
		<div
			class="page-scrollbar__thumb"
			class:page-scrollbar__thumb--held={dragging}
			style:height="{thumbHeight}px"
			style:transform="translateY({thumbTop}px)"
			onpointerdown={startDrag}
			onpointermove={drag}
			onpointerup={endDrag}
			onpointercancel={endDrag}
		></div>
	</div>
{/if}

<style>
	.page-scrollbar {
		position: fixed;
		top: 0;
		right: 0;
		bottom: 0;
		width: 12px;
		z-index: 42;
		opacity: 0;
		transition: opacity var(--rt-motion) var(--rt-motion-ease-out);
	}
	.page-scrollbar:hover,
	.page-scrollbar--awake {
		opacity: 1;
	}
	.page-scrollbar__thumb {
		position: absolute;
		top: 0;
		right: 3px;
		width: 4px;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		cursor: default;
		touch-action: none;
		transition:
			width var(--rt-motion) var(--rt-motion-ease-out),
			background-color var(--rt-motion) var(--rt-motion-ease-out);
	}
	.page-scrollbar:hover .page-scrollbar__thumb,
	.page-scrollbar__thumb--held {
		width: 8px;
		right: 2px;
		background: var(--rt-ink-2);
	}
	@media (pointer: coarse) {
		.page-scrollbar {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.page-scrollbar,
		.page-scrollbar__thumb {
			transition: none;
		}
	}
</style>
