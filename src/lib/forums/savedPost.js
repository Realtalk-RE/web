import { SvelteSet } from 'svelte/reactivity';
import { notify } from '#lib/toast/toast.svelte.js';
import { isSaved, loadSaved, toggleSaved } from '#lib/home/saved.svelte.js';
import { savedTitle } from './savedTitle.js';

const savedSamples = new SvelteSet();

function saveSample(id) {
	if (savedSamples.delete(id)) return;
	savedSamples.add(id);
	notify('Sample post saved until you reload.', { icon: 'bookmark', record: false });
}

export function savedPost(post) {
	if (post.mock) return { saved: savedSamples.has(post.id), onsave: () => saveSample(post.id) };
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
