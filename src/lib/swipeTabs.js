export const SWIPE_MIN_DISTANCE = 72;
export const SWIPE_AXIS_RATIO = 1.6;
export const SWIPE_EDGE_GUARD = 32;

export function swipeTarget(ids, active, dx, dy) {
	const at = ids.indexOf(active);
	if (at < 0) return null;
	if (Math.abs(dx) < SWIPE_MIN_DISTANCE) return null;
	if (Math.abs(dx) < Math.abs(dy) * SWIPE_AXIS_RATIO) return null;
	return ids[at + (dx < 0 ? 1 : -1)] ?? null;
}

export function scrollsSideways(node) {
	for (let el = node; el && el !== document.body; el = el.parentElement) {
		if (el.matches?.('input, textarea, select, canvas, [data-no-swipe]')) return true;
		if (el.scrollWidth <= el.clientWidth) continue;
		const overflow = getComputedStyle(el).overflowX;
		if (overflow === 'auto' || overflow === 'scroll') return true;
	}
	return false;
}

export function swipeTabs(node, options) {
	let settings = options;
	let start = null;

	function onStart(event) {
		const touch = event.touches[0];
		const blocked =
			event.touches.length > 1 ||
			touch.clientX <= SWIPE_EDGE_GUARD ||
			scrollsSideways(event.target);
		start = blocked ? null : { x: touch.clientX, y: touch.clientY };
	}

	function onEnd(event) {
		if (!start) return;
		const touch = event.changedTouches[0];
		const dx = touch.clientX - start.x;
		const dy = touch.clientY - start.y;
		start = null;
		if (!window.matchMedia('(max-width: 767px)').matches) return;
		const target = swipeTarget(settings.ids, settings.active, dx, dy);
		if (target) settings.onswipe(target);
	}

	node.addEventListener('touchstart', onStart, { passive: true });
	node.addEventListener('touchend', onEnd, { passive: true });
	node.addEventListener('touchcancel', () => (start = null), { passive: true });

	return {
		update(next) {
			settings = next;
		},
		destroy() {
			node.removeEventListener('touchstart', onStart);
			node.removeEventListener('touchend', onEnd);
		}
	};
}
