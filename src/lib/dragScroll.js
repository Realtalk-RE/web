export function dragScroll(node) {
	let startX = 0;
	let startLeft = 0;
	let pointer = null;
	let moved = false;

	function down(event) {
		if (event.pointerType !== 'mouse' || event.button !== 0) return;
		pointer = event.pointerId;
		startX = event.clientX;
		startLeft = node.scrollLeft;
		moved = false;
	}

	function move(event) {
		if (event.pointerId !== pointer) return;
		const dx = event.clientX - startX;
		if (!moved && Math.abs(dx) < 5) return;
		if (!moved) {
			moved = true;
			node.setPointerCapture(pointer);
			node.dataset.dragging = '';
		}
		node.scrollLeft = startLeft - dx;
	}

	function up(event) {
		if (event.pointerId !== pointer) return;
		pointer = null;
		delete node.dataset.dragging;
	}

	function click(event) {
		if (!moved) return;
		moved = false;
		event.preventDefault();
		event.stopPropagation();
	}

	node.addEventListener('pointerdown', down);
	node.addEventListener('pointermove', move);
	node.addEventListener('pointerup', up);
	node.addEventListener('pointercancel', up);
	node.addEventListener('click', click, true);
	return {
		destroy() {
			node.removeEventListener('pointerdown', down);
			node.removeEventListener('pointermove', move);
			node.removeEventListener('pointerup', up);
			node.removeEventListener('pointercancel', up);
			node.removeEventListener('click', click, true);
		}
	};
}
