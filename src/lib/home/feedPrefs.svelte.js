import { topics } from '#lib/topics.js';
import { forumCategories } from '#lib/components/CategoryTabs/CategoryTabs.svelte';

const KEY = 'rt-feed-prefs';

export const FEEDS = [
	{ id: 'news', label: 'News', options: topics.map(({ id, label }) => ({ id, label })) },
	{
		id: 'chat',
		label: 'Market Chat',
		options: forumCategories
			.filter((category) => category.id !== 'all')
			.map(({ id, label }) => ({ id, label }))
	},
	{
		id: 'tools',
		label: 'Tools',
		options: [
			{ id: 'rent', label: 'Rent in your city' },
			{ id: 'numbers', label: 'Run the numbers' },
			{ id: 'portfolio', label: 'Your portfolio' },
			{ id: 'newcomer', label: 'New to investing' }
		]
	},
	{
		id: 'details',
		label: 'Details',
		options: [
			{ id: 'rates', label: 'Today’s rates' },
			{ id: 'rents', label: 'Median rent' },
			{ id: 'forums', label: 'Top in forums' },
			{ id: 'podcast', label: 'Latest podcast' }
		]
	}
];

export const prefs = $state(
	Object.fromEntries(FEEDS.map((feed) => [feed.id, feed.options.map((option) => option.id)]))
);

export function loadPrefs() {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null');
		for (const feed of FEEDS) {
			const ids = Array.isArray(saved?.[feed.id])
				? saved[feed.id].filter((id) => feed.options.some((option) => option.id === id))
				: [];
			if (ids.length) prefs[feed.id] = ids;
		}
	} catch {
		return;
	}
}

function save() {
	try {
		localStorage.setItem(KEY, JSON.stringify(prefs));
	} catch {
		return;
	}
}

export function togglePref(feedId, optionId) {
	const current = prefs[feedId];
	const next = current.includes(optionId)
		? current.filter((id) => id !== optionId)
		: [...current, optionId];
	if (!next.length) return;
	prefs[feedId] = next;
	save();
}

export function setAllPrefs(feedId) {
	prefs[feedId] = FEEDS.find((feed) => feed.id === feedId).options.map((option) => option.id);
	save();
}
