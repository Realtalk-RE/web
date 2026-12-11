import { withLoadedPictures } from '#lib/articles.js';
import { pageAt, hasMoreAt } from './feedPaging.js';

export function createStoryPager() {
	let list = [];
	let run = 0;
	let cursor = 0;
	let items = $state([]);
	let loading = $state(false);
	let started = $state(false);
	let more = $state(false);

	async function next() {
		if (loading || !hasMoreAt(list, cursor)) return;
		const mine = run;
		loading = true;
		const page = pageAt(list, cursor);
		const ready = await withLoadedPictures(page);
		if (mine !== run) return;
		items = [...items, ...ready];
		cursor += page.length;
		more = hasMoreAt(list, cursor);
		loading = false;
		started = true;
	}

	function reset(fresh) {
		run += 1;
		list = fresh;
		cursor = 0;
		items = [];
		loading = false;
		more = fresh.length > 0;
		started = fresh.length === 0;
		next();
	}

	return {
		get items() {
			return items;
		},
		get loading() {
			return loading;
		},
		get started() {
			return started;
		},
		get more() {
			return more;
		},
		reset,
		next
	};
}
