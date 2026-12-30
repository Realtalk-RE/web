<script>
	import '#lib/styles/tokens.css';
	import '#lib/styles/motion.css';
	import { ClerkProvider } from 'svelte-clerk';
	import Footer from '#lib/components/Footer/Footer.svelte';
	import NewsletterSignup from '#lib/NewsletterSignup.svelte';
	import InstallApp from '#lib/InstallApp.svelte';
	import SneakyRentalPopup from '#lib/SneakyRentalPopup.svelte';
	import SiteDisclosure from '#lib/SiteDisclosure.svelte';
	import { BETA } from '#lib/beta.js';
	import { TESTING } from '#lib/testing/mode.js';
	import QuickComment from '#lib/testing/QuickComment.svelte';
	import SiteHeader from '#lib/SiteHeader.svelte';
	import SiteTicker from '#lib/ticker/SiteTicker.svelte';
	import RailHost from '#lib/RailHost.svelte';
	import { rail } from '#lib/rail.svelte.js';
	import GuestDoorsSync from '#lib/portfolio/GuestDoorsSync.svelte';
	import DealsSync from '#lib/vault/DealsSync.svelte';
	import RemindersSync from '#lib/vault/RemindersSync.svelte';
	import MemberSync from '#lib/MemberSync.svelte';
	import { load as loadBrief } from '#lib/brief/player.svelte.js';
	import FloatingBrief from '#lib/brief/FloatingBrief.svelte';
	import ToastHost from '#lib/toast/ToastHost.svelte';
	import MembershipPlans from '#lib/membership/MembershipPlans.svelte';
	import { plans, closePlans } from '#lib/membership/plans.svelte.js';
	import { page } from '$app/state';
	import { afterNavigate, beforeNavigate, goto, onNavigate, pushState } from '$app/navigation';
	import { tick } from 'svelte';
	import { forgetPlace, returnToPlace, savePlace } from '#lib/home/lastPlace.js';
	import { trackVisit } from '#lib/traffic.js';
	import AuthPanel from '#lib/AuthPanel.svelte';
	import GuestGate from '#lib/GuestGate.svelte';
	import { authLock } from '#lib/authLock.svelte.js';
	import { swipeTabs } from '#lib/swipeTabs.js';
	import { feedback } from '#lib/feedback/index.js';
	import { SECTIONS, activeSection, footerColumns as columnsFor, LEGAL_LINKS } from '#lib/nav.js';

	let { children } = $props();

	const behindAuth = $derived(authLock.open > 0);

	$effect(() => {
		if (!behindAuth) return;
		const root = document.documentElement;
		root.style.overflow = 'hidden';
		return () => {
			root.style.overflow = '';
		};
	});

	beforeNavigate((navigation) => {
		if (authLock.required > 0 && navigation.type === 'popstate') {
			navigation.cancel();
			return;
		}
		const toAuth = navigation.to?.url.pathname === '/auth';
		const fromAuth = navigation.from?.url.pathname === '/auth';
		const opensDialog = toAuth && !fromAuth && !page.state.auth && navigation.type !== 'popstate';
		if (!opensDialog) return;
		navigation.cancel();
		pushState('', { auth: true, next: navigation.to.url.searchParams.get('next') ?? '' });
	});

	let stopReturning = () => {};

	const keepPlace = () => (page.error ? forgetPlace() : savePlace());

	afterNavigate(async (navigation) => {
		if (!navigation.to) return;
		const url = navigation.to.url;
		await tick();
		stopReturning();
		if (navigation.type === 'enter') stopReturning = returnToPlace();
		keepPlace();
		trackVisit(url.pathname);
	});

	$effect(() => {
		const keepWhenHidden = () => {
			if (document.visibilityState === 'hidden') keepPlace();
		};
		document.addEventListener('visibilitychange', keepWhenHidden);
		window.addEventListener('pagehide', keepPlace);
		return () => {
			document.removeEventListener('visibilitychange', keepWhenHidden);
			window.removeEventListener('pagehide', keepPlace);
		};
	});

	onNavigate(() => {
		closePlans();
	});

	const chromeless = $derived(
		/^\/(auth|share|start|welcome|learn\/play)(\/|$)/.test(page.url.pathname)
	);
	const swipeable = $derived(
		!chromeless && !rail.open && !/^\/membership(\/|$)/.test(page.url.pathname)
	);
	const showFooter = $derived(
		!chromeless && !/^\/(map|topics)(\/|$)/.test(page.url.pathname) && page.url.pathname !== '/'
	);

	const footerColumns = columnsFor({ beta: BETA });
	const legalLinks = LEGAL_LINKS;

	const TAPPABLE =
		'button, a[href], [role="tab"], [role="button"], [role="switch"], input[type="checkbox"], label';
	function tapFeedback(event) {
		if (event.pointerType !== 'touch') return;
		if (event.target.closest?.(TAPPABLE)) feedback('tap');
	}

	$effect(() => {
		document.addEventListener('pointerdown', tapFeedback, { passive: true });
		return () => document.removeEventListener('pointerdown', tapFeedback);
	});

	$effect(() => {
		loadBrief();
	});
</script>

<svelte:head>
	<link rel="icon" href="/favicon.ico" sizes="48x48" />
	<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
	<link rel="manifest" href="/site.webmanifest" />
	<meta property="og:site_name" content="RealTalk" />
	<meta property="og:type" content="website" />
	<meta property="og:url" content={page.url.href} />
	<meta property="og:image" content="{page.url.origin}/og-image.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="Real deals. Real people. Real talk. — realtalk" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:image" content="{page.url.origin}/og-image.png" />
	<script async src="https://www.googletagmanager.com/gtag/js?id=G-GZN6WQEXPS"></script>
	<script>
		window.dataLayer = window.dataLayer || [];
		function gtag() {
			dataLayer.push(arguments);
		}
		gtag('js', new Date());
		gtag('config', 'G-GZN6WQEXPS');
	</script>
</svelte:head>

<ClerkProvider>
	<GuestDoorsSync />
	<DealsSync />
	<RemindersSync />
	<MemberSync />
	{#if page.state.auth}<AuthPanel sheet />{/if}
	<GuestGate />
	<div class="app-frame" inert={behindAuth}>
		<div class="app-shell" class:app-shell--rail-open={rail.open}>
			{#if !chromeless}<RailHost />{/if}
			<div class="app-shell__main">
				{#if !chromeless}<SiteHeader /><SiteTicker />{/if}
				<div
					class="app-shell__content"
					class:app-shell__content--tabbed={!chromeless && !showFooter}
					use:swipeTabs={{
						ids: swipeable ? SECTIONS.map((section) => section.id) : [],
						active: activeSection(page.url.pathname),
						onswipe: (id) => goto(SECTIONS.find((section) => section.id === id).href)
					}}
				>
					{@render children()}
				</div>
			</div>
		</div>
		{#if showFooter}
			<div class="app-frame__footer">
				<NewsletterSignup />
				<InstallApp />
				<Footer columns={footerColumns} legal={legalLinks} />
				<SiteDisclosure />
			</div>
		{/if}
	</div>
	{#if !chromeless}
		<div class="app-floaters" inert={behindAuth}>
			<SneakyRentalPopup />
			<FloatingBrief />
		</div>
	{/if}
	{#if TESTING}<QuickComment />{/if}
	<ToastHost />
	<MembershipPlans overlay open={plans.open} onclose={closePlans} />
</ClerkProvider>

<style>
	:global(html) {
		overflow-y: scroll;
		scrollbar-gutter: stable;
	}
	:global(html),
	:global(body) {
		overscroll-behavior-x: none;
	}
	:global(::-webkit-scrollbar) {
		width: 10px;
		height: 10px;
		background: transparent;
	}
	:global(::-webkit-scrollbar-track) {
		background: transparent;
	}
	:global(::-webkit-scrollbar-thumb) {
		border: 2px solid transparent;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-bar-muted);
		background-clip: padding-box;
	}
	:global(::-webkit-scrollbar-thumb:hover),
	:global(::-webkit-scrollbar-thumb:active) {
		border-width: 1px;
		background-color: var(--rt-ink-2);
	}
	@media (max-width: 767px) {
		:global(html) {
			overflow-y: auto;
			scrollbar-gutter: auto;
		}
		:global(::-webkit-scrollbar) {
			display: none;
		}
	}
	@supports not selector(::-webkit-scrollbar) {
		:global(*) {
			scrollbar-width: thin;
			scrollbar-color: var(--rt-bar-muted) transparent;
		}
	}

	.app-floaters {
		display: contents;
	}
	.app-frame {
		--app-bottom-space: env(safe-area-inset-bottom, 0px);
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
		width: 100%;
		max-width: 100%;
		overflow-x: clip;
	}
	.app-shell {
		--rail-drawer-width: calc(100% - var(--rt-space-6));
		display: flex;
		flex-direction: row;
		flex: 1 0 auto;
		width: 100%;
		max-width: 100%;
		overflow-x: clip;
	}
	@media (max-width: 767px) {
		.app-shell:has(:global(.site-header__brief--open)) {
			--app-brief-space: 4.5rem;
		}
	}
	.app-shell__main {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		background: var(--rt-screen);
		transition: transform 260ms var(--rt-motion-ease-out);
	}
	@media (max-width: 767px) {
		.app-shell--rail-open .app-shell__main {
			height: 100dvh;
			overflow: hidden;
			transform: translateX(var(--rail-drawer-width));
			border-start-start-radius: var(--rt-radius-squircle-40);
			border-end-start-radius: var(--rt-radius-squircle-40);
			box-shadow: var(--rt-shadow-lift);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.app-shell__main {
			transition: none;
		}
	}
	.app-shell__content {
		flex: 1;
		width: 100%;
		min-width: 0;
	}
	.app-shell__content--tabbed {
		padding-bottom: var(--app-bottom-space);
	}
	@media (min-width: 768px) {
		.app-frame__footer :global(.rt-footer__columns) {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
	}
	.app-frame__footer {
		background: var(--rt-screen);
		padding-bottom: var(--app-bottom-space);
	}
	@media (max-width: 767px) {
		.app-frame:has(.app-shell--rail-open) .app-frame__footer {
			display: none;
		}
	}
	@media (min-width: 768px) {
		.app-shell__content--tabbed,
		.app-frame__footer {
			padding-bottom: 0;
		}
	}
	.app-shell__content :global(.rt-paywall__scrim:not(.rt-paywall__scrim--contained)) {
		z-index: calc(var(--rt-z-sticky) - 1);
	}
	.app-shell__content :global(.rt-paywall--sheet:not(.rt-paywall--contained)) {
		--app-chrome-top: calc(8rem + var(--app-brief-space, 0px));
		--app-chrome-bottom: 0px;
		bottom: var(--app-chrome-bottom);
		max-height: calc(100dvh - var(--app-chrome-top) - var(--app-chrome-bottom));
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
		z-index: var(--rt-z-sticky);
	}
	.app-shell:has(:global(.rt-masthead__live))
		.app-shell__content
		:global(.rt-paywall--sheet:not(.rt-paywall--contained)) {
		--app-chrome-top: calc(11.75rem + var(--app-brief-space, 0px));
	}
	@media (max-width: 767px) {
		.app-shell__content :global(.rt-paywall--sheet:not(.rt-paywall--contained)),
		.app-shell:has(:global(.rt-masthead__live))
			.app-shell__content
			:global(.rt-paywall--sheet:not(.rt-paywall--contained)) {
			--app-chrome-top: calc(3.75rem + var(--app-brief-space, 0px));
			--app-chrome-bottom: var(--app-bottom-space);
		}
	}
	.app-shell__content {
		flex: 1 0 auto;
	}
</style>
