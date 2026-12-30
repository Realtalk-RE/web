import { toPost } from '#lib/forums/api.js';
import { readApi, readOrMissing } from '#lib/server/pages/firstLoad.js';

const NOTHING = { post: null, replies: [] };

export async function load({ params, fetch, isDataRequest }) {
	if (isDataRequest) return NOTHING;
	const path = `/posts/${encodeURIComponent(params.id)}`;
	const [thread, answers] = await Promise.all([
		readOrMissing(fetch, path, 'This post isn’t here. It may have been deleted by its author.'),
		readApi(fetch, `${path}/replies`)
	]);
	if (!thread?.post) return NOTHING;
	const post = toPost(thread.post);
	return {
		post,
		replies: (answers.body?.replies ?? []).map(toPost),
		shareImage: post.embed?.property?.image ?? '',
		shareType: 'article'
	};
}
