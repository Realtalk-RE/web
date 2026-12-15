<script>
	import { untrack } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { pullMember } from '#lib/memberApi.js';

	const ctx = useClerkContext();
	const signedIn = $derived(ctx.isLoaded && !!ctx.auth.userId);
	let pulledFor = '';

	$effect(() => {
		const userId = signedIn ? ctx.auth.userId : '';
		if (!userId || userId === pulledFor) return;
		pulledFor = userId;
		untrack(() => pullMember());
	});
</script>
