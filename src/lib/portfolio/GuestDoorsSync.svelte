<script>
	import { untrack } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { moveDoorsToAccount } from '#lib/doors/save.js';

	const ctx = useClerkContext();
	const userId = $derived(ctx.isLoaded ? (ctx.auth.userId ?? '') : '');
	let running = false;

	$effect(() => {
		const owner = userId;
		if (!owner) return;
		untrack(async () => {
			if (running) return;
			running = true;
			try {
				await moveDoorsToAccount(owner);
			} catch {
				return;
			} finally {
				running = false;
			}
		});
	});
</script>
