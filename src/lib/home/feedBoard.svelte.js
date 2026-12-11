import { topics } from '#lib/topics.js';

const KEY = 'rt-feed-board';

export const COLUMNS = [
	{ id: 'foryou', label: 'For you' },
	{ id: 'news', label: 'News' },
	{ id: 'tools', label: 'Tools' },
	{ id: 'details', label: 'Details' },
	...topics.map(({ id, label }) => ({ id: `topic:${id}`, label }))
];

export const board = $state({ columns: null });

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(board.columns));
	} catch {
		return;
	}
}

export function loadBoard(validIds) {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		if (Array.isArray(saved)) board.columns = saved.filter((id) => validIds.includes(id));
	} catch {
		return;
	}
}

export function addColumn(id, current) {
	if (current.includes(id)) return;
	board.columns = [...current, id];
	save();
}

export function removeColumn(id, current) {
	board.columns = current.filter((existing) => existing !== id);
	save();
}

export function resetBoard() {
	board.columns = null;
	try {
		localStorage.removeItem(KEY);
	} catch {
		return;
	}
}
