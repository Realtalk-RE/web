// Bookmarks (the Saved list) and what the member has already seen (New dots), from the
// Master Spec Feed decisions of October 24. Both live in this browser until the server keeps
// them on the account (docs/server-todo.md §14).

const SAVED_KEY = 'rt-saved';
const SEEN_KEY = 'rt-feed-seen';
const MAX_SEEN = 500;

function read(key, fallback) {
	try {
		const value = JSON.parse(localStorage.getItem(key) ?? 'null');
		return value ?? fallback;
	} catch {
		return fallback;
	}
}

function write(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch {
		// storage blocked: works until the page closes
	}
}

// ---- Saved -------------------------------------------------------------------------------

/** `items`: [{ id, kind, kicker, title, href, image, savedAt }], newest first. */
export const saved = $state({ items: [] });
let savedLoaded = false;

export function loadSaved() {
	if (savedLoaded || typeof window === 'undefined') return;
	savedLoaded = true;
	const items = read(SAVED_KEY, []);
	saved.items = Array.isArray(items) ? items.filter((i) => i?.id && i?.href && i?.title) : [];
}

export const isSaved = (id) => saved.items.some((i) => i.id === id);

/** Saves or unsaves a feed item. Returns true when it's now saved. */
export function toggleSaved(item, now = Date.now()) {
	if (isSaved(item.id)) {
		saved.items = saved.items.filter((i) => i.id !== item.id);
		write(SAVED_KEY, saved.items);
		return false;
	}
	saved.items = [
		{
			id: item.id,
			kind: item.kind,
			kicker: item.kicker ?? item.topic ?? '',
			title: item.title,
			href: item.href,
			image: item.image ?? '',
			savedAt: now
		},
		...saved.items
	];
	write(SAVED_KEY, saved.items);
	return true;
}

export function removeSaved(id) {
	saved.items = saved.items.filter((i) => i.id !== id);
	write(SAVED_KEY, saved.items);
}

// ---- Seen (New dots) ---------------------------------------------------------------------

/** Ids of feed items that have already been on screen. */
export function readSeen() {
	const ids = read(SEEN_KEY, []);
	return new Set(Array.isArray(ids) ? ids : []);
}

/** Marks items seen, so their New tag is gone next time. Keeps the newest 500. */
export function markSeen(ids) {
	if (!ids.length) return;
	const all = [...readSeen()].filter((id) => !ids.includes(id));
	write(SEEN_KEY, [...all, ...ids].slice(-MAX_SEEN));
}
