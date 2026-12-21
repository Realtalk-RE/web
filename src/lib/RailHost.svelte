<script>
	import { onMount } from 'svelte';
	import { getToken, useClerkContext } from 'svelte-clerk';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { signInHref } from '#lib/auth';
	import { isEditor } from '#lib/articles.js';
	import { BETA, feedbackHref } from '#lib/beta.js';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SideRail from '#lib/components/SideRail/SideRail.svelte';
	import { accountPhoto } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { listProfiles } from '#lib/market/markets.js';
	import { onMemberPulled } from '#lib/memberApi.js';
	import { loadWatchlist, watchedMarkets } from '#lib/market/watchlist.svelte.js';
	import { activeSection, currentMenuHref, menuTiles, profilePath } from '#lib/nav.js';
	import { rail, closeRail, closeSiteMenu, openRail, siteMenu } from '#lib/rail.svelte.js';
	import SiteMenu from '#lib/SiteMenu.svelte';
	import MenuGrid from '#lib/components/MenuGrid/MenuGrid.svelte';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { hasOpenPlan, loadPlan } from '#lib/membership/billing.js';

	const SWIPE_EDGE = 32;
	const SWIPE_DISTANCE = 56;

	const ctx = useClerkContext();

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

	onMount(() => onMemberPulled(loadWatchlist));

	onMount(async () => {
		loadWatchlist();
		profiles = await listProfiles();
	});

	$effect(() => {
		if (!page.url.pathname) return;
		closeRail();
		closeSiteMenu();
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

<Sheet bind:open={siteMenu.open} placement="left" label="Menu">
	<SiteMenu
		active={activeSection(page.url.pathname)}
		current={currentMenuHref(page.url)}
		{editor}
		feedback={BETA ? feedbackHref(page.url.pathname) : ''}
	/>
</Sheet>

<aside class="rail-drawer" class:rail-drawer--open={rail.open} inert={!rail.open} aria-label="Menu">
	<nav class="rail-drawer__tiles" aria-label="Sections">
		<MenuGrid
			tiles={menuTiles({
				active: activeSection(page.url.pathname),
				current: currentMenuHref(page.url),
				editor,
				feedback: BETA ? feedbackHref(page.url.pathname) : ''
			})}
			onnavigate={closeRail}
		/>
	</nav>
	<SideRail
		variant="drawer"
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
	.rail-drawer {
		display: none;
	}

	@media (max-width: 767px) {
		.rail-drawer {
			display: block;
			position: fixed;
			inset: 0 auto 0 0;
			width: var(--rail-drawer-width);
			overflow-y: auto;
			overscroll-behavior: contain;
			background: var(--rt-screen);
			visibility: hidden;
			transition: visibility 0s linear var(--rt-motion);
		}

		.rail-drawer__tiles {
			padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-2);
		}

		.rail-drawer :global(.rt-side-rail) {
			height: auto;
			overflow-y: visible;
			padding-inline: calc(var(--rt-gutter) - var(--rt-space-3));
		}

		.rail-drawer--open {
			visibility: visible;
			transition: none;
		}

		.rail-scrim {
			position: fixed;
			inset: 0 0 0 var(--rail-drawer-width);
			z-index: var(--rt-z-modal);
			padding: 0;
			border: 0;
			background: transparent;
			cursor: pointer;
		}
	}
</style>
