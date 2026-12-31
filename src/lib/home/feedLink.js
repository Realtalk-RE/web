const COLUMNS = {
	left: { id: 'left', label: 'Left' },
	middle: { id: 'middle', label: 'Middle' },
	right: { id: 'right', label: 'Right' }
};

const SHOWN = {
	1: [],
	2: [COLUMNS.left, COLUMNS.right],
	3: [COLUMNS.left, COLUMNS.middle, COLUMNS.right]
};

export const ALL_LINKED = 'all';

export const COLUMN_IDS = Object.keys(COLUMNS);

export const columnIdAt = (index, count) => SHOWN[count][index]?.id ?? '';

export function linkOptions(count) {
	return [{ id: ALL_LINKED, label: 'All' }, ...SHOWN[count]];
}

export function linkSelection(linked, count) {
	const picked = SHOWN[count].filter((column) => linked.includes(column.id)).map(({ id }) => id);
	return picked.length === SHOWN[count].length ? [ALL_LINKED, ...picked] : picked;
}

export function linkSummary(linked, count) {
	const picked = SHOWN[count].filter((column) => linked.includes(column.id));
	if (!picked.length) return 'Off';
	if (picked.length === 1) return `${picked[0].label} + pick one`;
	if (picked.length === SHOWN[count].length) return 'All';
	return picked.map((column) => column.label).join(' + ');
}

export function linkedIndexes(linked, count) {
	const indexes = SHOWN[count].flatMap((column, index) =>
		linked.includes(column.id) ? [index] : []
	);
	return indexes.length > 1 ? indexes : [];
}

export function nextLinked(linked, choice, count) {
	const shown = SHOWN[count].map((column) => column.id);
	if (choice === ALL_LINKED) return shown.every((id) => linked.includes(id)) ? [] : shown;
	return linked.includes(choice) ? linked.filter((id) => id !== choice) : [...linked, choice];
}

export function scrollLinked(container, indexes) {
	let linked = indexes;
	const lastTop = new WeakMap();

	const isLinked = (scroller) =>
		scroller.dataset.feedsInside.split(' ').some((index) => linked.includes(Number(index)));

	const follow = (event) => {
		const scrollers = [...container.querySelectorAll(':scope > [data-feeds-inside]')];
		if (!scrollers.includes(event.target)) return;
		const moved = event.target.scrollTop - (lastTop.get(event.target) ?? 0);
		lastTop.set(event.target, event.target.scrollTop);
		if (!moved || !isLinked(event.target)) return;
		for (const scroller of scrollers) {
			if (scroller === event.target || !isLinked(scroller)) continue;
			scroller.scrollTop += moved;
			lastTop.set(scroller, scroller.scrollTop);
		}
	};

	container.addEventListener('scroll', follow, { capture: true, passive: true });
	return {
		update(next) {
			linked = next;
		},
		destroy() {
			container.removeEventListener('scroll', follow, { capture: true });
		}
	};
}
