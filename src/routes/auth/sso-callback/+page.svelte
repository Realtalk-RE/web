<script>
	import { useClerkContext } from 'svelte-clerk';
	import { afterSignInPath } from '#lib/onboarding/flow.js';

	const ctx = useClerkContext();
	let handled = false;

	$effect(() => {
		if (!ctx.isLoaded || handled) return;
		handled = true;
		ctx.clerk.handleRedirectCallback({
			signInForceRedirectUrl: afterSignInPath(localStorage),
			signUpForceRedirectUrl: '/start'
		});
	});
</script>

<svelte:head><title>Signing in · RealTalk</title></svelte:head>

<main>
	<p>Signing you in…</p>
</main>
