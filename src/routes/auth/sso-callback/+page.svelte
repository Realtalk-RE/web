<script>
	import { useClerkContext } from 'svelte-clerk';
	import { page } from '$app/state';
	import { signedInPath, signedUpPath } from '#lib/auth';

	const ctx = useClerkContext();
	let handled = false;

	$effect(() => {
		if (!ctx.isLoaded || handled) return;
		handled = true;
		const next = page.url.searchParams.get('next') ?? '';
		ctx.clerk.handleRedirectCallback({
			signInForceRedirectUrl: signedInPath(next, localStorage),
			signUpForceRedirectUrl: signedUpPath(next, localStorage)
		});
	});
</script>

<svelte:head><title>Signing in · RealTalk</title></svelte:head>

<main>
	<p>Signing you in…</p>
</main>
