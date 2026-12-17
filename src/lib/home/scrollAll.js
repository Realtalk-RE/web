const STEP = 0.05;
const PAGE = 0.25;

export function scrollAll(rail) {
	const lanes = () => [...rail.parentElement.querySelectorAll(':scope > .feed__col')];
	const room = (lane) => Math.max(0, lane.scrollHeight - lane.clientHeight);
	const moving = () => lanes().filter((lane) => room(lane) > 1);
	const at = () => {
		const list = moving();
		return list.length ? Math.max(...list.map((lane) => lane.scrollTop / room(lane))) : 0;
	};
	const sync = () => {
		const f = at();
		rail.style.setProperty('--lanes-at', String(f));
		rail.setAttribute('aria-valuenow', String(Math.round(f * 100)));
		rail.toggleAttribute('data-idle', moving().length === 0);
	};
	const goTo = (f) => {
		const clamped = Math.min(1, Math.max(0, f));
		for (const lane of moving()) lane.scrollTop = clamped * room(lane);
		sync();
	};
	const fromPointer = (event) => {
		const track = rail.querySelector('.feed__track').getBoundingClientRect();
		goTo((event.clientY - track.top) / track.height);
	};
	const onWheel = (event) => {
		const list = moving();
		if (!list.length) return;
		const tallest = Math.max(...list.map(room));
		const f = at();
		if ((event.deltaY > 0 && f >= 0.999) || (event.deltaY < 0 && f <= 0.001)) return;
		event.preventDefault();
		goTo(f + event.deltaY / tallest);
	};
	const onDown = (event) => {
		if (event.button !== 0) return;
		rail.setPointerCapture(event.pointerId);
		fromPointer(event);
		const onMove = (e) => fromPointer(e);
		const onUp = () => {
			rail.removeEventListener('pointermove', onMove);
			rail.removeEventListener('pointerup', onUp);
			rail.removeEventListener('pointercancel', onUp);
		};
		rail.addEventListener('pointermove', onMove);
		rail.addEventListener('pointerup', onUp);
		rail.addEventListener('pointercancel', onUp);
	};
	const KEYS = {
		ArrowDown: (f) => f + STEP,
		ArrowUp: (f) => f - STEP,
		PageDown: (f) => f + PAGE,
		PageUp: (f) => f - PAGE,
		Home: () => 0,
		End: () => 1
	};
	const onKey = (event) => {
		const move = KEYS[event.key];
		if (!move) return;
		event.preventDefault();
		goTo(move(at()));
	};
	const observer = new ResizeObserver(sync);
	const changes = new MutationObserver(sync);
	const watch = () => {
		for (const lane of lanes()) {
			lane.addEventListener('scroll', sync, { passive: true });
			observer.observe(lane);
			changes.observe(lane, { childList: true, subtree: true });
		}
	};
	watch();
	sync();
	rail.addEventListener('wheel', onWheel, { passive: false });
	rail.addEventListener('pointerdown', onDown);
	rail.addEventListener('keydown', onKey);
	return {
		destroy() {
			observer.disconnect();
			changes.disconnect();
			for (const lane of lanes()) lane.removeEventListener('scroll', sync);
			rail.removeEventListener('wheel', onWheel);
			rail.removeEventListener('pointerdown', onDown);
			rail.removeEventListener('keydown', onKey);
		}
	};
}
