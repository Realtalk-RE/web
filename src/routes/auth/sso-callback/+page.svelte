<script>
	import { useClerkContext } from 'svelte-clerk';

	const ctx = useClerkContext();
	let handled = false;

	// svelte-clerk's <AuthenticateWithRedirectCallback> fires as soon as `ctx.clerk` exists,
	// which is before `clerk.load()` resolves. Clerk's handleRedirectCallback silently
	// no-ops until loaded and the component never retries, so a first-time Google/Apple
	// user (sign-in → `external_account_not_found` → transfer to sign-up) gets stuck here.
	// Wait for `isLoaded` instead, and run it once.
	$effect(() => {
		if (!ctx.isLoaded || handled) return;
		handled = true;
		ctx.clerk.handleRedirectCallback({
			signInForceRedirectUrl: '/me',
			signUpForceRedirectUrl: '/me'
		});
	});
</script>

<svelte:head><title>Signing in · RealTalk</title></svelte:head>

<main>
	<p>Signing you in…</p>
</main>
