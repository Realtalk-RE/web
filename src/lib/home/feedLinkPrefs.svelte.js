import { COLUMN_IDS, nextLinked } from './feedLink.js';

const KEY = 'rt-feed-linked';

export const feedLinks = $state({ linked: [] });

export function loadFeedLinks() {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? '[]');
		feedLinks.linked = Array.isArray(saved) ? COLUMN_IDS.filter((id) => saved.includes(id)) : [];
	} catch {
		return;
	}
}

export function chooseFeedLink(choice, count) {
	feedLinks.linked = nextLinked(feedLinks.linked, choice, count);
	try {
		localStorage.setItem(KEY, JSON.stringify(feedLinks.linked));
	} catch {
		return;
	}
}
