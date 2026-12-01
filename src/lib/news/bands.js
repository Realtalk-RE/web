const CLIPS_PER_BAND = 3;
const POSTS_PER_BAND = 6;
const MIN_POSTS = 3;
const STORIES_PER_BAND = 3;

const chunksOf = (items, size) =>
	Array.from({ length: Math.ceil(items.length / size) }, (_, i) =>
		items.slice(i * size, (i + 1) * size)
	);

export function buildBands({
	stories = [],
	videos = [],
	episodes = [],
	posts = [],
	pending = false
}) {
	const queue = [...stories];
	const videoRows = chunksOf(videos, CLIPS_PER_BAND);
	const out = pending ? [{ kind: 'pending-stories' }] : [];
	const addStories = (count) => {
		const items = queue.splice(0, count);
		if (items.length)
			out.push({ kind: 'stories', items, imaged: items.every((story) => story.image) });
	};
	const addClips = (title, href, clips) => {
		if (clips?.length) out.push({ kind: 'clips', title, href, clips });
	};
	const addVideos = (title = 'More video') => addClips(title, '/videos', videoRows.shift());

	addStories(3);
	addVideos('Latest video');
	addStories(2);
	out.push({ kind: 'markets' });
	addStories(3);
	addClips('Latest podcasts', '/podcasts', episodes.slice(0, CLIPS_PER_BAND));
	if (posts.length >= MIN_POSTS) out.push({ kind: 'posts', posts: posts.slice(0, POSTS_PER_BAND) });
	while (queue.length) {
		addStories(STORIES_PER_BAND);
		if (queue.length) addVideos();
	}
	addClips('More video', '/videos', videoRows.splice(0).flat());
	return out;
}
