import { untrack } from 'svelte';
import { listWishlist, removeHome, saveHome } from './api.js';

let items = $state([]);
let status = $state('idle');
let error = $state('');

export const wishlist = {
	get items() {
		return items;
	},
	get status() {
		return status;
	},
	get error() {
		return error;
	},
	has(id) {
		return items.some((item) => item.id === id);
	},
	async load() {
		const current = untrack(() => status);
		if (current === 'loading' || current === 'loaded') return;
		status = 'loading';
		error = '';
		try {
			items = await listWishlist();
			status = 'loaded';
		} catch (err) {
			error = err instanceof Error ? err.message : 'Something went wrong.';
			status = 'failed';
		}
	},
	reset() {
		items = [];
		status = 'idle';
		error = '';
	},
	async set(market, listing, saved) {
		const before = items;
		error = '';
		items = saved
			? [
					{
						id: listing.id,
						market,
						title: listing.title ?? '',
						specs: listing.specs ?? '',
						image: listing.image ?? '',
						price: listing.price,
						savedAt: new Date().toISOString()
					},
					...before.filter((item) => item.id !== listing.id)
				]
			: before.filter((item) => item.id !== listing.id);
		try {
			items = saved ? await saveHome(market, listing) : await removeHome(listing.id);
			status = 'loaded';
		} catch (err) {
			items = before;
			error = err instanceof Error ? err.message : 'Something went wrong.';
		}
	}
};
