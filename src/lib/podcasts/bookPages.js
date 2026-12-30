import { DRAFT_NOTE, LIBRARY } from '#lib/learn/library.js';

const POINTS_PER_PAGE = 3;

export function bookPages(id) {
	const topic = LIBRARY.find((group) => group.id === 'books')?.topics.find((t) => t.id === id);
	if (!topic) return [];
	const pages = [
		{ title: 'The big idea', text: topic.summary, fine: topic.status === 'draft' ? DRAFT_NOTE : '' }
	];
	for (const { title, points } of topic.sections) {
		const words = points.filter((point) => typeof point === 'string');
		for (let from = 0; from < words.length; from += POINTS_PER_PAGE)
			pages.push({ title, points: words.slice(from, from + POINTS_PER_PAGE) });
	}
	return pages;
}
