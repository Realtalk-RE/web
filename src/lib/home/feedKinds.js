import { topics } from '#lib/topics.js';
import { isDealPost } from './feedChapters.js';
import { card } from './feedCards.js';

export const FOR_YOU = 'for-you';
export const DEFAULT_KINDS = [FOR_YOU, 'following', 'deals'];
export const MOST_FOLLOWING = 14;
export const MOST_DEALS = 24;
const POSTS_BETWEEN_VIDEOS = 3;
const SAMPLE_FOLLOWS = 5;

const TOPIC_ICONS = {
	market: 'chart',
	rates: 'percent',
	policy: 'bank',
	local: 'pin',
	investing: 'growth'
};

export const KINDS = [
	{ id: FOR_YOU, label: 'For you', icon: 'home' },
	{ id: 'following', label: 'Following', icon: 'people' },
	{ id: 'deals', label: 'Deals', icon: 'handshake' },
	{ id: 'news', label: 'News', icon: 'today' },
	...topics.map(({ id, label }) => ({ id, label, icon: TOPIC_ICONS[id] })),
	{ id: 'podcasts', label: 'Podcasts', icon: 'podcasts' },
	{ id: 'live', label: 'Live chat', icon: 'chat' }
];

export const isKind = (id) => KINDS.some((kind) => kind.id === id);

const topicOf = (kind) => topics.find((topic) => topic.id === kind);

const DEAL_FILTERS = [
	{
		id: 'homes',
		label: 'Homes',
		test: (post) => ['property', 'before_after'].includes(post.embed?.kind)
	},
	{ id: 'numbers', label: 'Deal math', test: (post) => post.embed?.kind === 'calculation' },
	{ id: 'polls', label: 'Polls', test: (post) => !post.embed && !!post.poll }
];

const FILTERS = {
	following: [
		{ id: 'talk', label: 'Posts', test: (item) => item.kind === 'post' && !isDealPost(item.data) },
		{ id: 'deals', label: 'Deals', test: (item) => item.kind === 'post' && isDealPost(item.data) }
	],
	deals: [
		...DEAL_FILTERS.map(({ id, label, test }) => ({
			id,
			label,
			test: (item) => item.kind === 'post' && test(item.data)
		})),
		{ id: 'videos', label: 'Videos', test: (item) => item.kind === 'video' }
	],
	news: topics.map(({ id, label }) => ({
		id,
		label,
		test: (item) => item.data.topicLabel === label
	}))
};

export const filtersFor = (kind) => FILTERS[kind] ?? [];

export function applyFilters(kind, items, off = []) {
	const hidden = filtersFor(kind).filter((filter) => off.includes(filter.id));
	return hidden.length ? items.filter((item) => !hidden.some(({ test }) => test(item))) : items;
}

const isFollowed = (post) => post.following || (post.mock && post.slot % SAMPLE_FOLLOWS === 0);

export function belongsIn(kind, post) {
	if (kind === FOR_YOU) return true;
	if (kind === 'following') return isFollowed(post);
	if (kind === 'deals') return isDealPost(post);
	return false;
}

export const isPostKind = (kind) => [FOR_YOU, 'following', 'deals'].includes(kind);

const newestFirst = (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt);
const present = (items) => items.filter(Boolean);

function withVideos(posts, videos) {
	const waiting = [...videos];
	return posts.flatMap((post, n) =>
		(n + 1) % POSTS_BETWEEN_VIDEOS === 0 && waiting.length ? [post, waiting.shift()] : [post]
	);
}

export function kindItems(kind, { posts = [], stories = [], episodes = [], extras = {} } = {}) {
	const asStories = (list) => list.map((story) => card('story', story));
	const asVideos = (list) => list.map((episode) => card('video', episode));
	const own = () => posts.filter((post) => belongsIn(kind, post)).sort(newestFirst);
	if (kind === 'following') {
		return own()
			.slice(0, MOST_FOLLOWING)
			.map((post) => card('post', post));
	}
	if (kind === 'deals') {
		const dealShows = episodes.filter((episode) =>
			/\bdeal/i.test(`${episode.show} ${episode.title}`)
		);
		const shown = own().slice(0, MOST_DEALS);
		return withVideos(
			shown.map((post) => card('post', post)),
			asVideos(dealShows)
		);
	}
	if (kind === 'news') return asStories(stories);
	if (kind === 'podcasts') return asVideos(episodes);
	const topic = topicOf(kind);
	if (!topic) return [];
	return [
		...present(extras[kind] ?? []),
		...asStories(stories.filter((story) => story.topicLabel === topic.label))
	];
}
