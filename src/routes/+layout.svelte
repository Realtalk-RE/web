<script>
	import '#lib/styles/tokens.css';
	import '#lib/styles/motion.css';
	import { ClerkProvider } from 'svelte-clerk';
	import TabBar from '#lib/components/TabBar/TabBar.svelte';
	import Footer from '#lib/components/Footer/Footer.svelte';
	import SiteDisclosure from '#lib/SiteDisclosure.svelte';
	import BetaBar from '#lib/BetaBar.svelte';
	import { BETA } from '#lib/beta.js';
	import SiteHeader from '#lib/SiteHeader.svelte';
	import LiveDock from '#lib/LiveDock.svelte';
	import MembershipPlans from '#lib/membership/MembershipPlans.svelte';
	import { plans, closePlans } from '#lib/membership/plans.svelte.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';
	import { dock } from '#lib/spaces/dock.svelte.js';
	import { page } from '$app/state';
	import { goto, onNavigate } from '$app/navigation';

	let { children } = $props();

	// Route changes crossfade and rise (motion.css: rt-page). Browsers without View
	// Transitions, and people who asked for less motion, get the plain swap.
	onNavigate((navigation) => {
		closePlans();
		if (!document.startViewTransition) return;
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	const chromeless = $derived(/^\/(design|auth|share|start|welcome)(\/|$)/.test(page.url.pathname));
	const showFooter = $derived(!chromeless && !/^\/map(\/|$)/.test(page.url.pathname));

	const footerColumns = [
		{
			title: 'Read',
			links: [
				{ label: 'News', href: '/' },
				{ label: 'Podcasts', href: '/podcasts' },
				{ label: 'Videos', href: '/videos' },
				{ label: 'Forums', href: '/forums' }
			]
		},
		{
			title: 'Tools',
			links: [
				{ label: 'Map', href: '/map' },
				{ label: 'Calculators', href: '/analyze' },
				{ label: 'Deal Funnel', href: '/funnel' },
				{ label: 'Learn', href: '/learn' },
				{ label: 'Free guides', href: '/guides' },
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

	const tabs = [
		{ id: 'home', icon: 'today', label: 'Today' },
		{ id: 'podcasts', icon: 'podcasts', label: 'Podcasts' },
		{ id: 'analyze', icon: 'analyze', label: 'Analyze' },
		{ id: 'forums', icon: 'chat', label: 'Forums' },
		{ id: 'map', icon: 'pin', label: 'Map' },
		{ id: 'profile', icon: 'account', label: 'You' }
	];
	const routeFor = {
		home: '/',
		podcasts: '/podcasts',
		analyze: '/analyze',
		forums: '/forums',
		map: '/map',
		profile: '/me/profile'
	};

	// Which phone tab lights up. Deal Funnel has no tab of its own, so it counts as Analyze;
	// My Vault and a single owned property count as the profile tab.
	const TAB_PREFIXES = [
		['podcasts', ['/podcasts']],
		['analyze', ['/analyze', '/funnel']],
		['forums', ['/forums']],
		['map', ['/map']],
		['profile', ['/me', '/vault', '/doors']]
	];
	let activeTab = $derived(
		TAB_PREFIXES.find(([, prefixes]) =>
			prefixes.some((p) => page.url.pathname.startsWith(p))
		)?.[0] ?? 'home'
	);

	// The Live sidebar only opens beside the page while you're in a room (wide screens). With
	// no room open the page keeps its full, centered width — the masthead's live banner is the
	// way into a room.
	const wide = viewportVariant(1200);
	const sidebar = $derived(!chromeless && wide.variant === 'desktop' && dock.roomId !== null);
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
	<div class="app-shell" class:app-shell--sidebar={sidebar}>
		<div class="app-shell__main">
			{#if !chromeless}<SiteHeader />{/if}
			{#if BETA && !chromeless}<BetaBar />{/if}
			<div class="app-shell__content" class:app-shell__content--tabbed={!chromeless && !showFooter}>
				{@render children()}
			</div>
			{#if showFooter}
				<div class="app-shell__footer">
					<Footer columns={footerColumns} legal={legalLinks} />
					<SiteDisclosure />
				</div>
			{/if}
		</div>
		{#if sidebar}<LiveDock layout="sidebar" />{/if}
		{#if !chromeless && !sidebar}<LiveDock layout="sheet" />{/if}
		<!-- Desktop navigates from the masthead; the floating tab bar is mobile only (N6). -->
		{#if !chromeless}
			<div class="app-shell__nav">
				<TabBar size="full" {tabs} active={activeTab} onchange={(id) => goto(routeFor[id])} />
			</div>
		{/if}
	</div>
	<MembershipPlans overlay open={plans.open} onclose={closePlans} />
</ClerkProvider>

<style>
	:global(html) {
		overflow-y: scroll;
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
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100dvh;
		width: 100%;
		max-width: 100%;
		overflow-x: clip;
	}
	.app-shell__main {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.app-shell__content {
		view-transition-name: rt-page;
		flex: 1;
		width: 100%;
		max-width: 100rem;
		min-width: 0;
		margin: 0 auto;
	}
	/* The transition name puts the page in its own layer below the sticky header, which would
	   trap any sheet or dialog opened from the page under the header. Drop it while one is
	   open. */
	.app-shell__content:has(
		:global(.rt-edit-sheet-overlay),
		:global(.rt-paywall--sheet),
		:global(.rt-pricing-overlay)
	) {
		view-transition-name: none;
	}
	/* Live sidebar: header and page, then a 390px column (the room's phone width) that runs
	   the window's full height at the right, like Twitter Spaces. */
	.app-shell--sidebar {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 25.875rem;
		align-items: start;
	}
	.app-shell__content--tabbed {
		padding-bottom: calc(3.75rem + 1px + env(safe-area-inset-bottom, 0px));
	}
	.app-shell__footer {
		padding-bottom: calc(3.75rem + 1px + env(safe-area-inset-bottom, 0px));
	}
	/* Desktop navigates from the masthead; the floating tab bar is mobile only (N6). */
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
		z-index: 10;
	}
</style>
