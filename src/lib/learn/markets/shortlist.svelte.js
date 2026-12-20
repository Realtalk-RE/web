const KEY = 'rt-market-shortlist';
export const SHORTLIST_MAX = 12;

function load() {
	try {
		const ids = JSON.parse(localStorage.getItem(KEY) ?? '[]');
		return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : [];
	} catch {
		return [];
	}
}

export const shortlist = $state({ ids: [] });
let loaded = false;

export function loadShortlist() {
	if (loaded || typeof window === 'undefined') return;
	loaded = true;
	shortlist.ids = load();
}

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(shortlist.ids));
	} catch {
		return;
	}
}

export const isSaved = (id) => shortlist.ids.includes(id);

export function toggleSaved(id) {
	shortlist.ids = isSaved(id)
		? shortlist.ids.filter((x) => x !== id)
		: [id, ...shortlist.ids].slice(0, SHORTLIST_MAX);
	save();
}

const COMPARE_MAX = 3;

export const compareHref = (ids = shortlist.ids) =>
	`/map/markets/compare?ids=${ids.slice(0, COMPARE_MAX).map(encodeURIComponent).join(',')}`;
