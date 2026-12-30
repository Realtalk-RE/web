import { isSaved, loadSaved, toggleSaved } from '#lib/home/saved.svelte.js';
import { savedTitle } from './savedTitle.js';

export function savedPost(post) {
	if (post.mock) return {};
	return {
		saved: isSaved(post.id),
		onsave: () => {
			loadSaved();
			toggleSaved({
				id: post.id,
				kind: 'post',
				kicker: post.handle,
				title: savedTitle(post),
				href: `/forums/${post.id}`
			});
		}
	};
}
