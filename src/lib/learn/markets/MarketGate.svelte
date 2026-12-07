<script>
	import { page } from '$app/state';
	import { env } from '$env/dynamic/public';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import { signInHref } from '#lib/auth.js';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { usePlusOffer } from '#lib/plusOffer.svelte.js';

	/**
	 * Who sees what in Learn › Markets:
	 * - need 'member' (default): any signed-in member. Signed out, it asks them to sign in.
	 * - need 'plus': RealTalk Plus (or Elite). A free member sees the Plus offer instead.
	 * - need 'elite': Elite only; everyone else sees the offer.
	 * `tier` is what the server said about this member (free, plus or elite). The server holds
	 * back what a free member can't see too (src/lib/server/research/serve.js); this is only
	 * what the page shows.
	 */
	let {
		need = 'member',
		tier = 'free',
		title = 'See the full report with RealTalk Plus',
		note = 'Plus opens every number, every neighborhood and side-by-side comparisons, for every market.',
		children
	} = $props();

	const ctx = useClerkContext();
	const offer = usePlusOffer(() => !!ctx.auth.userId);

	// A build with no Clerk key (local dev, the test build) can't sign anyone in.
	const noSignIn = !env.PUBLIC_CLERK_PUBLISHABLE_KEY;
	let clerkGaveUp = $state(false);
	$effect(() => {
		const t = setTimeout(() => (clerkGaveUp = true), 6000);
		return () => clearTimeout(t);
	});

	const signedOut = $derived(!noSignIn && (ctx.isLoaded ? !ctx.auth.userId : clerkGaveUp));
	const locked = $derived(
		!signedOut && ((need === 'plus' && tier === 'free') || (need === 'elite' && tier !== 'elite'))
	);
	$effect(() => {
		if (locked) offer.load();
	});
</script>

{#if signedOut}
	<EmptyState
		icon="map"
		title="Sign in to research markets"
		note="Market research is for RealTalk members. Signing up is free."
	>
		{#snippet action()}
			<Button variant="primary" href={signInHref(`${page.url.pathname}${page.url.search}`)}
				>Sign in or sign up</Button
			>
		{/snippet}
	</EmptyState>
{:else if locked}
	<Paywall
		{title}
		{note}
		benefits={offer.benefits}
		plans={offer.plans}
		busy={offer.busy}
		terms={offer.terms}
		ctaLabel="See RealTalk Plus"
		oncta={() => openPlans()}
		oncheckout={offer.checkout}
	/>
{:else}
	{@render children?.()}
{/if}
