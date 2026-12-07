// Markets a member saved while exploring, kept in this browser (later: on the account, see
// docs/server-todo.md §11). Compare opens with up to three of them.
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

/** Reads the saved list once, in the browser. */
export function loadShortlist() {
	if (loaded || typeof window === 'undefined') return;
	loaded = true;
	shortlist.ids = load();
}

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(shortlist.ids));
	} catch {
		// storage blocked: the list still works until the page closes
	}
}

export const isSaved = (id) => shortlist.ids.includes(id);

export function toggleSaved(id) {
	shortlist.ids = isSaved(id)
		? shortlist.ids.filter((x) => x !== id)
		: [id, ...shortlist.ids].slice(0, SHORTLIST_MAX);
	save();
}

/** The compare page with the first three saved markets. */
export const compareHref = (ids = shortlist.ids) =>
	`/learn/markets/compare?ids=${ids.slice(0, 3).map(encodeURIComponent).join(',')}`;
