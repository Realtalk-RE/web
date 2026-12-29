import { listFeed } from '#lib/forums/api.js';
import { mockPosts } from '#lib/forums/mockFeed.js';
import { isTopPost, LIVE_LIMIT, mergePosts } from './live.js';

const QUIET_MS = 60_000;
export const LIVE_MS = 15_000;
const MAX_KEPT = 200;

export const live = $state({ posts: [], loaded: false });

const watchers = new Set();
let timer = null;
let failed = false;
let loading = false;

async function refresh() {
	if (loading) return;
	loading = true;
	try {
		const found = (await listFeed({ limit: LIVE_LIMIT })).filter(isTopPost);
		live.posts = mergePosts(
			live.posts.filter((post) => !post.mock),
			found
		).slice(0, MAX_KEPT);
		failed = false;
	} catch {
		failed = true;
	} finally {
		if (import.meta.env.DEV && !live.posts.length) live.posts = mockPosts(LIVE_LIMIT);
		live.loaded = true;
		loading = false;
	}
}

function schedule() {
	clearTimeout(timer);
	timer = null;
	if (!watchers.size) return;
	const wait = failed ? QUIET_MS : Math.min(...[...watchers].map((watcher) => watcher.every));
	timer = setTimeout(async () => {
		if (!document.hidden) await refresh();
		schedule();
	}, wait);
}

async function start() {
	await refresh();
	schedule();
}

function onVisible() {
	if (!document.hidden && watchers.size) start();
}

export function watchLive(every = QUIET_MS) {
	const watcher = { every };
	const first = !watchers.size;
	watchers.add(watcher);
	if (first) {
		document.addEventListener('visibilitychange', onVisible);
		start();
	} else schedule();
	return () => {
		watchers.delete(watcher);
		if (!watchers.size) document.removeEventListener('visibilitychange', onVisible);
		schedule();
	};
}

export function addLive(post) {
	live.posts = mergePosts(live.posts, [post]);
}

export function dropLive(id) {
	live.posts = live.posts.filter((post) => post.id !== id);
}
