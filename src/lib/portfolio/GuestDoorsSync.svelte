<script>
	import { untrack } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { addProperty } from '#lib/portfolio/api.js';
	import { moveGuestToAccount } from '#lib/portfolio/guest.js';

	const ctx = useClerkContext();
	const signedIn = $derived(ctx.isLoaded && !!ctx.auth.userId);
	let running = false;

	$effect(() => {
		if (!signedIn) return;
		untrack(async () => {
			if (running) return;
			running = true;
			try {
				await moveGuestToAccount(addProperty);
			} catch {
				return;
			} finally {
				running = false;
			}
		});
	});
</script>
