const START_DISTANCE = 5;
const EDGE = 56;
const SCROLL_STEP = 14;
const SETTLE_MS = 180;
const HOLD_MS = 250;
const HOLD_SLOP = 8;

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const block = (event) => event.preventDefault();

export function dragCard(node, initial) {
	let options = initial;

	function press(event) {
		if (event.button !== 0) return;
		const touch = event.pointerType === 'touch';
		if (event.target.closest('button, [role="menu"]')) return;

		const card = node.firstElementChild;
		const scroller = document.querySelector('[data-scroller]');
		const rect = card.getBoundingClientRect();
		const grabX = event.clientX - rect.left;
		const grabY = event.clientY - rect.top;
		let pointerX = event.clientX;
		let pointerY = event.clientY;
		let ghost = null;
		let frame = 0;
		let over = '';
		let hold = 0;

		const place = (x, y) => (ghost.style.translate = `${x}px ${y}px`);

		function follow() {
			place(pointerX - grabX, pointerY - grabY);
			const column = document.elementFromPoint(pointerX, pointerY)?.closest('[data-stage]');
			const next = column?.dataset.stage ?? '';
			if (next !== over) {
				over = next;
				options.onover(over);
			}
		}

		function autoScroll() {
			const bounds = scroller.getBoundingClientRect();
			const direction = pointerX > bounds.right - EDGE ? 1 : pointerX < bounds.left + EDGE ? -1 : 0;
			if (direction) {
				scroller.scrollBy({ left: direction * SCROLL_STEP, behavior: 'instant' });
				follow();
			}
			frame = requestAnimationFrame(autoScroll);
		}

		function lift() {
			ghost = card.cloneNode(true);
			ghost.classList.add('board__ghost');
			ghost.setAttribute('aria-hidden', 'true');
			ghost.style.width = `${rect.width}px`;
			ghost.style.height = `${rect.height}px`;
			place(rect.left, rect.top);
			document.body.append(ghost);
			document.documentElement.classList.add('board-dragging');
			scroller.style.scrollSnapType = 'none';
			scroller.style.overflowX = 'hidden';
			options.onstart(rect.height);
			follow();
			autoScroll();
		}

		function move(e) {
			pointerX = e.clientX;
			pointerY = e.clientY;
			const travelled = Math.hypot(pointerX - event.clientX, pointerY - event.clientY);
			if (ghost) follow();
			else if (touch) {
				if (travelled > HOLD_SLOP) abandon();
			} else if (travelled > START_DISTANCE) lift();
		}

		function abandon() {
			clearTimeout(hold);
			unlisten();
		}

		function unlisten() {
			clearTimeout(hold);
			window.removeEventListener('contextmenu', block);
			window.removeEventListener('pointermove', move);
			window.removeEventListener('pointerup', release);
			window.removeEventListener('pointercancel', cancel);
			window.removeEventListener('keydown', key);
		}

		async function settle(target) {
			unlisten();
			if (!ghost) return;
			cancelAnimationFrame(frame);
			swallowNextClick();
			const slot = document.querySelector('[data-slot]');
			if (slot && !reducedMotion()) {
				const to = slot.getBoundingClientRect();
				await ghost.animate(
					{ translate: `${to.left}px ${to.top}px`, rotate: '0deg', scale: 1 },
					{ duration: SETTLE_MS, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'forwards' }
				).finished;
			}
			ghost.remove();
			document.documentElement.classList.remove('board-dragging');
			scroller.style.scrollSnapType = '';
			scroller.style.overflowX = '';
			options.onend(target);
		}

		function release() {
			settle(over);
		}

		function cancel() {
			over = '';
			options.onover('');
			requestAnimationFrame(() => settle(''));
		}

		function key(e) {
			if (e.key === 'Escape') cancel();
		}

		window.addEventListener('pointermove', move);
		window.addEventListener('pointerup', release);
		window.addEventListener('pointercancel', cancel);
		window.addEventListener('keydown', key);
		if (touch) {
			window.addEventListener('contextmenu', block);
			hold = setTimeout(() => {
				navigator.vibrate?.(10);
				lift();
			}, HOLD_MS);
		}
	}

	function swallowNextClick() {
		const swallow = (e) => {
			e.preventDefault();
			e.stopPropagation();
		};
		window.addEventListener('click', swallow, { capture: true, once: true });
		setTimeout(() => window.removeEventListener('click', swallow, { capture: true }));
	}

	node.addEventListener('pointerdown', press);
	node.addEventListener('dragstart', block);

	return {
		update(next) {
			options = next;
		},
		destroy() {
			node.removeEventListener('pointerdown', press);
			node.removeEventListener('dragstart', block);
		}
	};
}
