import { resolveCity } from '#lib/connect/cities.js';

export const LIVE_LIMIT = 40;
const SNIPPET = 90;

const at = (post) => Date.parse(post.createdAt);

export const isTopPost = (post) => !post.parentId && !post.articleId && Boolean(post.body);

export const isQuestion = (post) => post.body.includes('?');

export function mergePosts(older, newer) {
	const byId = new Map(older.map((post) => [post.id, post]));
	for (const post of newer) byId.set(post.id, post);
	return [...byId.values()].sort((a, b) => at(b) - at(a));
}

export function snippet(text, length = SNIPPET) {
	const line = text.replace(/\s+/g, ' ').trim();
	if (line.length <= length) return line;
	return `${line.slice(0, length).replace(/\s+\S*$/, '')}…`;
}

export function liveLines(posts, show = 'all') {
	const wanted = {
		all: () => true,
		questions: isQuestion,
		thoughts: (post) => !isQuestion(post)
	}[show];
	return posts
		.filter(wanted)
		.toSorted((a, b) => at(b) - at(a))
		.slice(0, LIVE_LIMIT);
}

export const unseenPosts = (posts, shown) => {
	const ids = new Set(shown.map((post) => post.id));
	return posts.filter((post) => !post.mock && !ids.has(post.id));
};

export function postsByCity(posts) {
	const cities = new Map();
	for (const post of posts) {
		const city = post.cityLabel ? resolveCity(post.cityLabel) : null;
		if (!city?.center) continue;
		cities.set(city.label, [...(cities.get(city.label) ?? []), post]);
	}
	return cities;
}

export const postCount = (n) => `${n} ${n === 1 ? 'post' : 'posts'}`;
