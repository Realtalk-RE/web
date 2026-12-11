import { topics } from '#lib/topics.js';

const KEY = 'rt-feed-board';
const AUTO_KEY = 'rt-feed-auto-off';

export const COLUMNS = [
	{ id: 'news', label: 'News' },
	{ id: 'tools', label: 'Tools' },
	{ id: 'details', label: 'Details' },
	{ id: 'chat', label: 'Market Chat' },
	...topics.map(({ id, label }) => ({ id: `topic:${id}`, label }))
];

export const board = $state({ columns: null, autoOff: [] });

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(board.columns));
	} catch {
		return;
	}
}

export function loadBoard(validIds) {
	try {
		const off = JSON.parse(localStorage.getItem(AUTO_KEY) ?? 'null');
		if (Array.isArray(off)) board.autoOff = off.filter((id) => validIds.includes(id));
	} catch {
		board.autoOff = [];
	}
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		if (Array.isArray(saved)) board.columns = saved.filter((id) => validIds.includes(id));
	} catch {
		return;
	}
}

export function isAutoUpdating(id) {
	return !board.autoOff.includes(id);
}

export function setAutoUpdate(id, on) {
	board.autoOff = on ? board.autoOff.filter((off) => off !== id) : [...board.autoOff, id];
	try {
		localStorage.setItem(AUTO_KEY, JSON.stringify(board.autoOff));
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

export function moveColumn(from, to, current) {
	if (from === to || to < 0 || to >= current.length) return;
	const next = [...current];
	const [moved] = next.splice(from, 1);
	next.splice(to, 0, moved);
	board.columns = next;
	save();
}

export function resetBoard() {
	board.columns = null;
	board.autoOff = [];
	try {
		localStorage.removeItem(KEY);
		localStorage.removeItem(AUTO_KEY);
	} catch {
		return;
	}
}
