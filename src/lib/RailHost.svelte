<script>
	import { onMount } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { signInHref } from '#lib/auth';
	import { BETA, feedbackHref } from '#lib/beta.js';
	import SideRail from '#lib/components/SideRail/SideRail.svelte';
	import { accountPhoto } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { listProfiles } from '#lib/market/markets.js';
	import { loadWatchlist, watchedMarkets } from '#lib/market/watchlist.svelte.js';
	import { PAGES, SECTIONS, activeSection, profilePath, withInviteCount } from '#lib/nav.js';
	import { rail, closeRail, openRail } from '#lib/rail.svelte.js';
	import { squad } from '#lib/squad/squad.svelte.js';

	const SWIPE_EDGE = 32;
	const SWIPE_DISTANCE = 56;

	const ctx = useClerkContext();

	let profiles = $state({});

	const sections = $derived(withInviteCount(SECTIONS, squad.received.length));
	const active = $derived(activeSection(page.url.pathname));
	const userId = $derived(ctx.auth?.userId);

	const marketRows = $derived(
		watchedMarkets()
			.filter(Boolean)
			.slice(0, 6)
			.map((m) => {
				const profile = profiles[m.code];
				return {
					code: m.code,
					name: m.name,
					href: `/markets/${m.code}`,
					rent: Number.isFinite(profile?.median_rent)
						? `$${profile.median_rent.toLocaleString('en-US')}`
						: '',
					change: Number.isFinite(profile?.rent_growth_1y) ? profile.rent_growth_1y : null
				};
			})
	);

	const member = $derived(
		userId
			? {
					href: profilePath(me.handle),
					name: ctx.user?.fullName || me.handle || 'You',
					handle: me.handle,
					avatar: me.avatarUrl || accountPhoto(ctx.user),
					seed: me.handle || userId
				}
			: null
	);

	const resources = [PAGES.guides, PAGES.ask, PAGES.mentorship, PAGES.trust, PAGES.membership];
	const footer = $derived([
		...(BETA ? [{ label: 'Send feedback', href: feedbackHref(page.url.pathname) }] : []),
		PAGES.privacy,
		PAGES.terms
	]);

	onMount(async () => {
		loadWatchlist();
		profiles = await listProfiles();
	});

	$effect(() => {
		if (page.url.pathname) closeRail();
	});

	$effect(() => {
		let start = null;
		const phone = () => window.matchMedia('(max-width: 767px)').matches;
		const onStart = (event) => {
			const touch = event.touches[0];
			start = phone() ? { x: touch.clientX, y: touch.clientY } : null;
		};
		const onEnd = (event) => {
			if (!start) return;
			const touch = event.changedTouches[0];
			const dx = touch.clientX - start.x;
			const dy = Math.abs(touch.clientY - start.y);
			const fromEdge = start.x <= SWIPE_EDGE;
			start = null;
			if (dy > dx / 2 && dy > 32) return;
			if (!rail.open && fromEdge && dx >= SWIPE_DISTANCE) openRail();
			else if (rail.open && dx <= -SWIPE_DISTANCE) closeRail();
		};
		document.addEventListener('touchstart', onStart, { passive: true });
		document.addEventListener('touchend', onEnd, { passive: true });
		return () => {
			document.removeEventListener('touchstart', onStart);
			document.removeEventListener('touchend', onEnd);
		};
	});

	$effect(() => {
		if (!rail.open) return;
		const onKey = (event) => event.key === 'Escape' && closeRail();
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

<aside class="rail-desktop" aria-label="Site">
	<SideRail {sections} {active} {resources} {footer} markets={marketRows} />
</aside>

<aside class="rail-drawer" class:rail-drawer--open={rail.open} inert={!rail.open} aria-label="Menu">
	<SideRail
		variant="drawer"
		{sections}
		{active}
		{resources}
		{footer}
		{member}
		markets={marketRows}
		onnavigate={closeRail}
		onsignin={() => goto(signInHref())}
	/>
</aside>

{#if rail.open}
	<button type="button" class="rail-scrim" aria-label="Close menu" onclick={closeRail}></button>
{/if}

<style>
	.rail-desktop {
		display: none;
	}

	.rail-drawer {
		display: none;
	}

	@media (min-width: 768px) {
		.rail-desktop {
			display: block;
			position: sticky;
			top: 0;
			flex: none;
			align-self: flex-start;
			width: 15rem;
			height: 100dvh;
			box-sizing: border-box;
			border-right: 1px solid var(--rt-line);
			background: var(--rt-screen);
		}
	}

	@media (max-width: 767px) {
		.rail-drawer {
			display: block;
			position: fixed;
			inset: 0 auto 0 0;
			width: min(20rem, 82vw);
			background: var(--rt-screen);
			visibility: hidden;
			transition: visibility 0s linear 260ms;
		}

		.rail-drawer--open {
			visibility: visible;
			transition: none;
		}

		.rail-scrim {
			position: fixed;
			inset: 0 0 0 min(20rem, 82vw);
			z-index: var(--rt-z-modal);
			padding: 0;
			border: 0;
			background: transparent;
			cursor: pointer;
		}
	}
</style>
