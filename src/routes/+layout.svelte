<script>
	import '#lib/styles/tokens.css';
	import '#lib/styles/motion.css';
	import { ClerkProvider } from 'svelte-clerk';
	import TabBar from '#lib/components/TabBar/TabBar.svelte';
	import Footer from '#lib/components/Footer/Footer.svelte';
	import NewsletterSignup from '#lib/NewsletterSignup.svelte';
	import InstallApp from '#lib/InstallApp.svelte';
	import SneakyRentalPopup from '#lib/SneakyRentalPopup.svelte';
	import SiteDisclosure from '#lib/SiteDisclosure.svelte';
	import BetaBar from '#lib/BetaBar.svelte';
	import { BETA } from '#lib/beta.js';
	import SiteHeader from '#lib/SiteHeader.svelte';
	import GuestDoorsSync from '#lib/portfolio/GuestDoorsSync.svelte';
	import { load as loadBrief } from '#lib/brief/player.svelte.js';
	import FloatingBrief from '#lib/brief/FloatingBrief.svelte';
	import ToastHost from '#lib/toast/ToastHost.svelte';
	import MembershipPlans from '#lib/membership/MembershipPlans.svelte';
	import { plans, closePlans } from '#lib/membership/plans.svelte.js';
	import { me } from '#lib/forums/me.svelte.js';
	import { page } from '$app/state';
	import { beforeNavigate, goto, onNavigate, pushState } from '$app/navigation';
	import AuthDialog from './auth/+page.svelte';

	let { children } = $props();

	let latestTransition;

	beforeNavigate((navigation) => {
		const toAuth = navigation.to?.url.pathname === '/auth';
		const fromAuth = navigation.from?.url.pathname === '/auth';
		const opensDialog = toAuth && !fromAuth && !page.state.auth && navigation.type !== 'popstate';
		if (!opensDialog) return;
		navigation.cancel();
		pushState('', { auth: true, next: navigation.to.url.searchParams.get('next') ?? '' });
	});

	onNavigate((navigation) => {
		closePlans();
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		const root = document.documentElement;
		root.dataset.pageTransition = '';
		return new Promise((resolve) => {
			const transition = document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
			latestTransition = transition;
			const release = () => {
				if (latestTransition === transition) delete root.dataset.pageTransition;
			};
			transition.finished.then(release, release);
		});
	});

	const chromeless = $derived(/^\/(auth|share|start|welcome)(\/|$)/.test(page.url.pathname));
	const showTabBar = $derived(!chromeless && !/^\/membership(\/|$)/.test(page.url.pathname));
	const showFooter = $derived(!chromeless && !/^\/map(\/(?!markets)|$)/.test(page.url.pathname));

	const footerColumns = [
		{
			title: 'Read',
			links: [
				{ label: 'News', href: '/' },
				{ label: 'Videos', href: '/videos' },
				{ label: 'Forums', href: '/forums' }
			]
		},
		{
			title: 'Tools',
			links: [
				{ label: 'Map', href: '/map' },
				{ label: 'Research markets', href: '/map/markets' },
				{ label: 'Calculators', href: '/analyze' },
				{ label: 'Deal Funnel', href: '/funnel' },
				{ label: 'Learn', href: '/learn' },
				{ label: 'Free guides', href: '/guides' },
				{ label: 'Ask David', href: '/ask' },
				{ label: 'What did you pay?', href: '/prices' }
			]
		},
		{
			title: 'Trust',
			links: [
				{ label: 'How we check', href: '/trust' },
				{ label: 'Manager reviews', href: '/managers' },
				{ label: 'Get started', href: '/start' },
				{ label: 'Mentorship', href: '/mentorship' },
				...(BETA ? [{ label: 'About the beta', href: '/beta' }] : []),
				{ label: 'RealTalk Plus', href: '/membership' }
			]
		}
	];

	const legalLinks = [
		{ label: 'Privacy', href: '/privacy' },
		{ label: 'Terms', href: '/terms' },
		{ label: 'Our promise', href: '/promise' },
		{ label: 'Our companies', href: '/companies' }
	];

	const baseTabs = [
		{ id: 'home', icon: 'today', label: 'Today' },
		{ id: 'analyze', icon: 'analyze', label: 'Analyze' },
		{ id: 'doors', icon: 'briefcase', label: 'My doors' },
		{ id: 'map', icon: 'pin', label: 'Map' },
		{ id: 'profile', icon: 'account', label: 'You' }
	];
	const tabs = $derived(
		baseTabs.map((tab) =>
			tab.id === 'profile' && me.handle
				? { ...tab, avatar: { src: me.avatarUrl, seed: me.handle } }
				: tab
		)
	);
	const routeFor = {
		home: '/',
		analyze: '/analyze',
		doors: '/portfolio',
		map: '/map',
		profile: '/me/profile'
	};

	const onNewsHome = $derived(page.url.pathname === '/');

	$effect(() => {
		loadBrief();
	});

	let activeTab = $derived(
		/^\/(analyze|funnel)(\/|$)/.test(page.url.pathname)
			? 'analyze'
			: /^\/(portfolio|doors)(\/|$)/.test(page.url.pathname)
				? 'doors'
				: page.url.pathname.startsWith('/map')
					? 'map'
					: page.url.pathname.startsWith('/me')
						? 'profile'
						: 'home'
	);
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
</svelte:head>

<ClerkProvider>
	<GuestDoorsSync />
	{#if page.state.auth}<AuthDialog sheet />{/if}
	<div class="app-shell">
		<div class="app-shell__main">
			{#if !chromeless}<SiteHeader />{/if}
			{#if BETA && !chromeless}<BetaBar />{/if}
			<div class="app-shell__content" class:app-shell__content--tabbed={!chromeless && !showFooter}>
				{@render children()}
			</div>
			{#if showFooter}
				<div class="app-shell__footer">
					<NewsletterSignup />
					<InstallApp />
					<Footer columns={footerColumns} legal={legalLinks} />
					<SiteDisclosure />
				</div>
			{/if}
		</div>
		{#if showTabBar}
			<div class="app-shell__nav">
				<TabBar size="full" {tabs} active={activeTab} onchange={(id) => goto(routeFor[id])} />
			</div>
		{/if}
	</div>
	{#if !chromeless}
		<SneakyRentalPopup />
		<FloatingBrief />
	{/if}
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
		border: 3px solid transparent;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		background-clip: padding-box;
	}
	:global(::-webkit-scrollbar-thumb:hover),
	:global(::-webkit-scrollbar-thumb:active) {
		border-width: 1px;
		background-color: var(--rt-ink-2);
	}
	@supports not selector(::-webkit-scrollbar) {
		:global(html) {
			scrollbar-width: thin;
			scrollbar-color: var(--rt-line) transparent;
		}
	}

	.app-shell {
		--app-tab-bar-space: calc(4.75rem + env(safe-area-inset-bottom, 0px));
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
		width: 100%;
		max-width: 100%;
		overflow-x: clip;
	}
	@media (max-width: 767px) {
		.app-shell:has(:global(.site-header__brief--open)) {
			--app-brief-space: 3rem;
		}
	}
	.app-shell__main {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.app-shell__content {
		flex: 1;
		width: 100%;
		max-width: 100rem;
		min-width: 0;
		margin: 0 auto;
	}
	:global(html[data-page-transition]) .app-shell__content {
		view-transition-name: rt-page;
	}
	:global(html[data-page-transition]) .app-shell__nav {
		view-transition-name: rt-tabbar;
	}
	:global(html[data-page-transition]) :global(.site-header--mobile) {
		view-transition-name: rt-header-mobile;
	}
	:global(html[data-page-transition]) :global(.site-header--desktop) {
		view-transition-name: rt-header-desktop;
	}
	.app-shell__content--tabbed {
		padding-bottom: var(--app-tab-bar-space);
	}
	.app-shell__footer {
		padding-bottom: var(--app-tab-bar-space);
	}
	@media (min-width: 768px) {
		.app-shell__nav {
			display: none;
		}
		.app-shell__content--tabbed,
		.app-shell__footer {
			padding-bottom: 0;
		}
	}
	.app-shell__nav {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 45;
		pointer-events: none;
	}
	.app-shell__nav > :global(*) {
		pointer-events: auto;
	}
	.app-shell__content :global(.rt-paywall__scrim:not(.rt-paywall__scrim--contained)) {
		z-index: 8;
	}
	.app-shell__content :global(.rt-paywall--sheet:not(.rt-paywall--contained)) {
		--app-chrome-top: calc(8rem + var(--app-brief-space, 0px));
		--app-chrome-bottom: 0px;
		bottom: var(--app-chrome-bottom);
		max-height: calc(100dvh - var(--app-chrome-top) - var(--app-chrome-bottom));
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
		z-index: 9;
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
			--app-chrome-bottom: var(--app-tab-bar-space);
		}
	}
	.app-shell__content {
		flex: 1 0 auto;
	}
</style>
