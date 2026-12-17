<script>
	import { onMount } from 'svelte';
	import { getToken, useClerkContext } from 'svelte-clerk';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { signInHref } from '#lib/auth';
	import { isEditor } from '#lib/articles.js';
	import { BETA, feedbackHref } from '#lib/beta.js';
	import SideRail from '#lib/components/SideRail/SideRail.svelte';
	import { accountPhoto } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { listProfiles } from '#lib/market/markets.js';
	import { onMemberPulled } from '#lib/memberApi.js';
	import { loadWatchlist, watchedMarkets } from '#lib/market/watchlist.svelte.js';
	import { ADMIN_MAP, PAGES, activeSection, currentMenuHref, profilePath } from '#lib/nav.js';
	import { rail, closeRail, closeSiteMenu, openRail, siteMenu } from '#lib/rail.svelte.js';
	import SiteMenu from '#lib/SiteMenu.svelte';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { hasOpenPlan, loadPlan } from '#lib/membership/billing.js';

	const SWIPE_EDGE = 32;
	const SWIPE_DISTANCE = 56;
	const SLIDE_MS = 420;

	const ctx = useClerkContext();

	const stayForSlide = () => ({
		duration: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : SLIDE_MS
	});

	let profiles = $state({});

	const userId = $derived(ctx.auth?.userId);

	let subscribed = $state({ userId: '', value: false });

	$effect(() => {
		const id = userId;
		if (!id) return;
		loadPlan().then(
			(plan) => (subscribed = { userId: id, value: hasOpenPlan(plan) }),
			() => {}
		);
	});

	let editorId = $state('');

	$effect(() => {
		const id = userId;
		if (!id || editorId === id || !(rail.open || siteMenu.open)) return;
		getToken()
			.then(isEditor)
			.then(
				(allowed) => {
					if (allowed) editorId = id;
				},
				() => {}
			);
	});

	const editor = $derived(!!userId && editorId === userId);

	const canSubscribe = $derived(!(userId && subscribed.userId === userId && subscribed.value));
	const subscribe = $derived(canSubscribe ? 'Subscribe' : null);

	const subscribeNow = () => (BETA ? goto(userId ? '/beta' : signInHref()) : openPlans());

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

	const resources = $derived([
		PAGES.guides,
		PAGES.ask,
		PAGES.mentorship,
		...(editor ? [ADMIN_MAP] : [])
	]);
	const footer = $derived([
		...(BETA ? [{ label: 'Send feedback', href: feedbackHref(page.url.pathname) }] : [])
	]);

	onMount(() => onMemberPulled(loadWatchlist));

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
		if (!rail.open && !siteMenu.open) return;
		const onKey = (event) => {
			if (event.key !== 'Escape' || document.querySelector('dialog[open]')) return;
			closeRail();
			closeSiteMenu();
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});
</script>

{#if siteMenu.open}
	<aside class="rail-desktop" aria-label="Menu" out:stayForSlide>
		<div class="rail-desktop__panel">
			<SiteMenu
				active={activeSection(page.url.pathname)}
				current={currentMenuHref(page.url)}
				{editor}
				feedback={BETA ? feedbackHref(page.url.pathname) : ''}
			/>
		</div>
	</aside>
{/if}

<aside class="rail-drawer" class:rail-drawer--open={rail.open} inert={!rail.open} aria-label="Menu">
	<SideRail
		variant="drawer"
		{resources}
		{footer}
		{subscribe}
		{member}
		markets={marketRows}
		onnavigate={closeRail}
		onsignin={() => goto(signInHref())}
		onsubscribe={subscribeNow}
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
			display: flex;
			justify-content: flex-end;
			overflow: clip;
			position: sticky;
			top: var(--rail-top, 0px);
			z-index: calc(var(--rt-z-menu) + 1);
			flex: none;
			align-self: flex-start;
			width: var(--rail-width);
			height: calc(100dvh - var(--rail-top, 0px));
			margin-top: var(--rail-top, 0px);
		}

		.rail-desktop__panel {
			flex: none;
			width: var(--rail-open-width);
			height: 100%;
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
			transition: visibility 0s linear var(--rt-motion);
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
