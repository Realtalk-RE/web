const HOUR_MS = 3600000;
const SEEN_KEY = 'rt-stories-seen';
const MAX_SEEN = 500;

export const STORY_HOURS = 7 * 24;
export const MAX_CIRCLES = 20;

const at = (post) => Date.parse(post.createdAt);

export function storyGroups(posts, { seen = new Set(), now = Date.now() } = {}) {
	const byHandle = new Map();
	for (const post of posts) {
		if (post.parentId || post.articleId || !post.handle || !post.body) continue;
		if (!(now - at(post) < STORY_HOURS * HOUR_MS)) continue;
		const group = byHandle.get(post.handle) ?? {
			handle: post.handle,
			avatarSrc: '',
			mine: false,
			mock: Boolean(post.mock),
			posts: []
		};
		group.avatarSrc ||= post.avatarSrc ?? '';
		group.mine ||= Boolean(post.mine);
		group.posts.push(post);
		byHandle.set(post.handle, group);
	}
	return [...byHandle.values()]
		.map((group) => {
			const inOrder = group.posts.toSorted((a, b) => at(a) - at(b));
			return {
				...group,
				posts: inOrder,
				latestAt: at(inOrder.at(-1)),
				fresh: inOrder.some((post) => !seen.has(post.id))
			};
		})
		.sort(
			(a, b) => b.mine - a.mine || a.mock - b.mock || b.fresh - a.fresh || b.latestAt - a.latestAt
		)
		.slice(0, MAX_CIRCLES);
}

export function firstUnseen(group, seen) {
	const index = group.posts.findIndex((post) => !seen.has(post.id));
	return Math.max(0, index);
}

export function stepStory(groups, { handle, index }, by) {
	const place = groups.findIndex((group) => group.handle === handle);
	if (place < 0) return null;
	const next = index + by;
	if (next >= 0 && next < groups[place].posts.length) return { handle, index: next };
	const neighbor = groups[place + by];
	if (neighbor) {
		return { handle: neighbor.handle, index: by > 0 ? 0 : neighbor.posts.length - 1 };
	}
	return by > 0 ? null : { handle, index };
}

export function readSeenStories() {
	try {
		const ids = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]');
		return Array.isArray(ids) ? ids : [];
	} catch {
		return [];
	}
}

export function writeSeenStories(ids) {
	try {
		localStorage.setItem(SEEN_KEY, JSON.stringify(ids.slice(-MAX_SEEN)));
	} catch {
		return;
	}
}
