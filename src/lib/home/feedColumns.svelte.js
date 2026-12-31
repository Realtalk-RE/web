import { DEFAULT_KINDS, filtersFor, isKind } from './feedKinds.js';
import { withKind } from './feedLayout.js';

const KEY = 'rt-feed-columns';

export const feedColumns = $state({ kinds: [...DEFAULT_KINDS], off: {} });

export function loadFeedColumns() {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		const kinds = saved?.kinds;
		if (
			Array.isArray(kinds) &&
			kinds.length === DEFAULT_KINDS.length &&
			new Set(kinds).size === kinds.length &&
			kinds.every(isKind)
		)
			feedColumns.kinds = kinds;
		for (const [kind, off] of Object.entries(saved?.off ?? {})) {
			if (!Array.isArray(off)) continue;
			feedColumns.off[kind] = filtersFor(kind)
				.map((filter) => filter.id)
				.filter((id) => off.includes(id));
		}
	} catch {
		return;
	}
}

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(feedColumns));
	} catch {
		return;
	}
}

export function chooseKind(index, kind) {
	feedColumns.kinds = withKind(feedColumns.kinds, index, kind);
	save();
}

export const filtersOn = (kind) =>
	filtersFor(kind)
		.map((filter) => filter.id)
		.filter((id) => !feedColumns.off[kind]?.includes(id));

export function toggleFilter(kind, id) {
	const on = filtersOn(kind);
	if (on.length === 1 && on[0] === id) return;
	const off = feedColumns.off[kind] ?? [];
	feedColumns.off[kind] = off.includes(id) ? off.filter((other) => other !== id) : [...off, id];
	save();
}
