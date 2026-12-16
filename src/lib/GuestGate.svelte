<script>
	import { useClerkContext } from 'svelte-clerk';
	import { page } from '$app/state';
	import AuthPanel from '#lib/AuthPanel.svelte';
	import {
		GUEST_LIMIT_SECONDS,
		addGuestSecond,
		gateApplies,
		readGuestSeconds
	} from '#lib/guestGate.js';

	const ctx = useClerkContext();

	const guest = $derived(ctx.isLoaded && !ctx.auth.userId);
	let seconds = $state(readGuestSeconds());

	const locked = $derived(
		guest && seconds >= GUEST_LIMIT_SECONDS && gateApplies(page.url.pathname)
	);

	$effect(() => {
		if (!guest || seconds >= GUEST_LIMIT_SECONDS) return;
		const timer = setInterval(() => {
			if (document.visibilityState === 'visible') seconds = addGuestSecond();
		}, 1000);
		return () => clearInterval(timer);
	});

	$effect(() => {
		if (!locked) return;
		document.body.style.overflow = 'hidden';
		return () => {
			document.body.style.overflow = '';
		};
	});
</script>

{#if locked && !page.state.auth}<AuthPanel sheet locked />{/if}
