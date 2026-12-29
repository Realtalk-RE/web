import { forumById, forumOf } from './channels.js';
import { relevance } from './relevance.js';

const TRENDING_WINDOW_MS = 7 * 24 * 3600000;
const TRENDING_MIN_ACTIVITY = 3;

const activity = (p) => p.likes + p.bulls + p.bears + p.comments + p.reposts;

export function trendingTopic(posts, now = Date.now()) {
	return posts
		.filter(
			(p) =>
				!p.mock &&
				!p.parentId &&
				!p.articleId &&
				now - Date.parse(p.createdAt) <= TRENDING_WINDOW_MS &&
				activity(p) >= TRENDING_MIN_ACTIVITY
		)
		.reduce((best, p) => (!best || relevance(p, now) > relevance(best, now) ? p : best), null);
}

export function withFollowed(posts, followed) {
	const ids = new Set(followed.map((p) => p.id));
	return [...followed, ...posts.filter((p) => !ids.has(p.id))];
}

export function forumContext(post, { trending = false } = {}) {
	if (post.parentId || post.articleId) return undefined;
	const forum = forumById(forumOf(post));
	const place = { label: forum.label, href: `/forums?forum=${forum.id}` };
	if (trending) return { icon: 'trend-up', text: 'Trending in', ...place };
	if (post.following) return { icon: 'people', text: 'You follow ·', ...place };
	return { icon: forum.icon, ...place };
}
