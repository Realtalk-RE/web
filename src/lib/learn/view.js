const VIEW_KEY = 'rt-learn-view';

export const VIEWS = [
	{ id: 'path', label: 'Learning path' },
	{ id: 'library', label: 'Library' }
];

export function readView() {
	try {
		const kept = localStorage.getItem(VIEW_KEY);
		return VIEWS.some((view) => view.id === kept) ? kept : 'path';
	} catch {
		return 'path';
	}
}

export function keepView(id) {
	try {
		localStorage.setItem(VIEW_KEY, id);
	} catch {
		return;
	}
}
