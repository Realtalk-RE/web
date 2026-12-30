import { goto } from '$app/navigation';
import { useClerkContext } from 'svelte-clerk';
import { signInHref } from '#lib/auth';
import { notify } from '#lib/toast/toast.svelte.js';
import { wishlist } from './wishlist.svelte.js';

export function homeSaves() {
	const ctx = useClerkContext();

	$effect(() => {
		if (!ctx.isLoaded) return;
		if (ctx.auth?.userId) wishlist.load();
		else wishlist.reset();
	});

	return {
		has: (id) => wishlist.has(id),
		async set(market, listing, saved) {
			if (!ctx.auth?.userId) {
				goto(signInHref());
				return;
			}
			await wishlist.set(market, listing, saved);
			if (wishlist.error) notify(wishlist.error);
		}
	};
}
