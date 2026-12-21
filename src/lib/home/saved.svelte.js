const SAVED_KEY = 'rt-saved';
const OLD_NEWS_KEY = 'realtalk:saved-stories';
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
		return;
	}
}

export const saved = $state({ items: [] });
let savedLoaded = false;

export function loadSaved() {
	if (savedLoaded || typeof window === 'undefined') return;
	savedLoaded = true;
	const items = read(SAVED_KEY, []);
	saved.items = Array.isArray(items) ? items.filter((i) => i?.id && i?.href && i?.title) : [];
}

export const isSaved = (id) => saved.items.some((i) => i.id === id);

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

export function carryOverOldSave(item) {
	const ids = read(OLD_NEWS_KEY, []);
	if (!Array.isArray(ids) || !ids.includes(item.id)) return;
	if (!isSaved(item.id)) toggleSaved(item);
	write(
		OLD_NEWS_KEY,
		ids.filter((id) => id !== item.id)
	);
}

export function removeSaved(id) {
	saved.items = saved.items.filter((i) => i.id !== id);
	write(SAVED_KEY, saved.items);
}

export function readSeen() {
	const ids = read(SEEN_KEY, []);
	return new Set(Array.isArray(ids) ? ids : []);
}

export function markSeen(ids) {
	if (!ids.length) return;
	const all = [...readSeen()].filter((id) => !ids.includes(id));
	write(SEEN_KEY, [...all, ...ids].slice(-MAX_SEEN));
}
