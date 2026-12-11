<script>
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { BETA, feedbackHref } from '#lib/beta.js';
	import { page } from '$app/state';
	import { goto, afterNavigate } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { hasOpenPlan, loadPlan } from '#lib/membership/billing.js';
	import { clampScroll, nextScrollHide } from '#lib/scrollHide.js';
	import { getProfile } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import NewsMenu from '#lib/components/NewsMenu/NewsMenu.svelte';
	import SiteSearch from '#lib/SiteSearch.svelte';
	import BriefPill from '#lib/brief/BriefPill.svelte';
	import { registerSlot } from '#lib/brief/dock.svelte.js';
	import { brief, setLive } from '#lib/brief/player.svelte.js';

	const ctx = useClerkContext();

	const sections = [
		{ id: 'menu', label: 'Menu', menu: true },
		{ id: 'feed', label: 'Feed', href: '/' },
		{ id: 'podcasts', label: 'Podcasts', href: '/podcasts' },
		{ id: 'map', label: 'Map', href: '/map' },
		{ id: 'analyze', label: 'Analyze', href: '/analyze' },
		{ id: 'doors', label: 'My doors', href: '/portfolio' },
		{ id: 'funnel', label: 'Deal Funnel', href: '/funnel' },
		{ id: 'learn', label: 'Learn', href: '/learn' },
		{ id: 'forums', label: 'Forums', href: '/forums' }
	];

	const active = $derived.by(() => {
		const path = page.url.pathname;
		if (path === '/' || /^\/(news|topics)(\/|$)/.test(path)) return 'feed';
		if (path.startsWith('/doors')) return 'doors';
		return sections.find((s) => s.href && s.href !== '/' && path.startsWith(s.href))?.id ?? '';
	});

	const hasBrief = $derived(brief.available && !brief.dismissed);
	const showBriefRow = $derived(hasBrief);
	let briefRowMounted = $state(false);

	$effect(() => {
		if (hasBrief) {
			briefRowMounted = true;
			return;
		}
		const timer = setTimeout(() => (briefRowMounted = false), 340);
		return () => clearTimeout(timer);
	});

	const newsMenu = {
		tiles: [
			{ icon: 'today', name: 'Feed', note: 'News, tools and market details', href: '/' },
			{ icon: 'map', name: 'Map', note: 'Every home, every layer', href: '/map' },
			{ icon: 'calculator', name: 'Calculators', note: 'Run any deal', href: '/analyze' },
			{ icon: 'reply', name: 'Forums', note: 'Ask people doing it', href: '/forums' },
			{ icon: 'home', name: 'Get started', note: 'First rental or tenth', href: '/start' },
			{ icon: 'wrench', name: 'Learn', note: 'How houses are built and fixed', href: '/learn' },
			{ icon: 'book', name: 'Free guides', note: 'PDFs from David’s books', href: '/guides' },
			{ icon: 'people', name: 'Mentorship', note: 'Coaching with David', href: '/mentorship' },
			{
				icon: 'scale',
				name: 'Compare markets',
				note: 'Two cities, side by side',
				href: '/map?compare=AUS'
			},
			{
				icon: 'growth',
				name: 'Deal Funnel',
				note: 'Deals you’re working to get',
				href: '/funnel'
			},
			{ icon: 'poll', name: 'Would you buy this?', note: 'Vote on real deals', href: '/polls' },
			{ icon: 'verify', name: 'How we check', note: 'Badges earned by proof', href: '/trust' },
			{ icon: 'star', name: 'Manager reviews', note: 'Reviews from members', href: '/managers' },
			{ icon: 'receipt', name: 'What did you pay?', note: 'Real prices by zip', href: '/prices' }
		],
		properties: [
			['single-family', 'Single-family'],
			['multifamily', 'Multifamily'],
			['duplex', 'Duplexes'],
			['short-term', 'Short-term rentals'],
			['fixer', 'Fixers'],
			['land', 'Land'],
			['commercial', 'Commercial']
		].map(([type, label]) => ({ label, href: `/properties/${type}` })),
		markets: [
			{ code: 'PHX', name: 'Phoenix' },
			{ code: 'AUS', name: 'Austin' },
			{ code: 'DFW', name: 'Dallas–Fort Worth' },
			{ code: 'IND', name: 'Indianapolis' },
			{ code: 'LAS', name: 'Las Vegas' },
			{ name: 'All markets' }
		].map((m) => ({ ...m, href: m.code ? `/markets/${m.code}` : '/markets' })),
		calculators: [
			{
				id: 'cash-flow',
				name: 'Cash flow',
				note: 'What’s left after every bill',
				href: '/analyze/cash-flow'
			}
		]
	};

	const moreLinks = $derived([
		{ label: 'Free guides', href: '/guides' },
		{ label: 'Mentorship', href: '/mentorship' },
		{ label: 'How we check', href: '/trust' },
		...(BETA ? [{ label: 'Send feedback', href: feedbackHref(page.url.pathname) }] : []),
		{ label: 'Terms & conditions', href: '/terms' },
		{ label: 'Privacy', href: '/privacy' }
	]);

	const { tiles, ...menuColumns } = newsMenu;
	const sectionRoutes = sections.map((section) => section.href);
	const desktopTiles = tiles.filter((tile) => !sectionRoutes.includes(tile.href));
	const tabRoutes = ['/', '/analyze', '/search'];
	const phoneTiles = tiles.filter((tile) => !tabRoutes.includes(tile.href));

	let searchOpen = $state(false);
	let searchQuery = $state('');

	let menuOpen = $state(false);
	let dropOpen = $state(false);

	let hidden = $state(false);
	let scrollAnchor = 0;

	const toggleDrop = () => (dropOpen = !dropOpen);

	function trackScroll() {
		const maxY = document.documentElement.scrollHeight - window.innerHeight;
		const y = clampScroll(window.scrollY, maxY);
		if (menuOpen || dropOpen) {
			scrollAnchor = y;
			hidden = false;
			return;
		}
		({ anchor: scrollAnchor, hidden } = nextScrollHide({ anchor: scrollAnchor, hidden }, y));
	}

	$effect(() => {
		window.addEventListener('scroll', trackScroll, { passive: true });
		return () => window.removeEventListener('scroll', trackScroll);
	});

	$effect(() => {
		if (!menuOpen && !dropOpen) return;
		const root = document.documentElement;
		const before = {
			overflow: root.style.overflow,
			gutter: root.style.scrollbarGutter
		};
		root.style.scrollbarGutter = 'stable';
		root.style.overflow = 'hidden';
		return () => {
			root.style.overflow = before.overflow;
			root.style.scrollbarGutter = before.gutter;
		};
	});

	afterNavigate(() => {
		menuOpen = false;
		dropOpen = false;
	});

	const account = $derived(ctx.auth?.userId ? 'metered' : 'signedOut');
	const userId = $derived(ctx.auth?.userId);
	let membership = $state(null);

	$effect(() => {
		const id = userId;
		if (!ctx.isLoaded || !id) return;
		loadPlan().then(
			(plan) => (membership = { userId: id, subscribed: hasOpenPlan(plan) }),
			() => {}
		);
	});

	const subscribeState = $derived.by(() => {
		if (!ctx.isLoaded) return 'unknown';
		if (!userId) return 'offered';
		if (membership?.userId !== userId) return 'unknown';
		return membership.subscribed ? 'member' : 'offered';
	});

	$effect(() => {
		if (ctx.auth?.userId && !me.handle) getProfile().catch(() => {});
	});

	// The live banner shows only while the channel is actually live on YouTube
	// (GET /api/v1/live, checked by the server at most once a minute). Re-asked every minute so
	// it appears when a stream starts and disappears when it ends, without a reload.
	let live = $state(null);
	const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
	function initialsOf(name) {
		return name
			.split(/\s+/)
			.filter(Boolean)
			.map((w) => w[0])
			.join('')
			.slice(0, 2)
			.toUpperCase();
	}
	async function checkLive() {
		try {
			const res = await fetch('/api/v1/live');
			const status = res.ok ? await res.json() : null;
			live = status?.live
				? {
						host: status.channel || 'RealTalk',
						initials: initialsOf(status.channel || 'RealTalk'),
						avatars: [],
						count: status.viewers ? compact.format(status.viewers) : '',
						title: status.title,
						href: '/live',
						external: false
					}
				: null;
			setLive(status);
		} catch {
			live = null;
			setLive(null);
		}
	}
	$effect(() => {
		checkLive();
		const timer = setInterval(checkLive, 60_000);
		return () => clearInterval(timer);
	});

	let header = $state();

	async function signOut() {
		await ctx.clerk?.signOut();
		goto('/');
	}
</script>

<svelte:window
	onclick={(e) => {
		if (menuOpen && header && !header.contains(e.target)) menuOpen = false;
	}}
	onkeydown={(e) => {
		if (e.key === 'Escape') {
			dropOpen = false;
		}
	}}
/>

<div
	class="site-header site-header--desktop"
	class:site-header--hidden={hidden}
	class:site-header--member={subscribeState === 'member'}
	class:site-header--plan-unknown={subscribeState === 'unknown'}
	bind:this={header}
>
	<Masthead
		variant="desktop"
		banner={BETA ? 'Every feature is free while we test.' : ''}
		bannerLink={BETA ? { label: 'Send feedback', href: feedbackHref(page.url.pathname) } : null}
		{sections}
		{active}
		{account}
		freeLeft={null}
		avatar={me.avatarUrl || (ctx.user?.imageUrl ?? '')}
		avatarSeed={me.handle || (ctx.auth?.userId ?? '')}
		{live}
		{menuOpen}
		{moreLinks}
		onsearchopen={() => (searchOpen = true)}
		onmenu={() => (menuOpen = !menuOpen)}
		onsection={(id) => goto(sections.find((s) => s.id === id)?.href ?? '/')}
		onsignin={() => goto(signInHref())}
		onsubscribe={() => (BETA ? goto(ctx.auth?.userId ? '/beta' : signInHref()) : openPlans())}
		onprofile={() => goto('/me/profile')}
		onsettings={() => goto('/me/settings/account')}
		onsignout={signOut}
	>
		{#snippet menu()}<NewsMenu
				tiles={desktopTiles}
				{...menuColumns}
				onaction={() => goto('/analyze')}
			/>{/snippet}
		{#snippet sectionsEnd()}<div class="site-header__slot" use:registerSlot></div>{/snippet}
	</Masthead>
</div>
<div
	class="site-header site-header--mobile"
	class:site-header--hidden={hidden}
	class:site-header--menu-open={dropOpen}
>
	<div class="site-header__bar">
		<Masthead
			variant="mobile"
			banner={BETA ? 'Beta: every feature is free while we test.' : ''}
			{sections}
			{active}
			{live}
			menuOpen={dropOpen}
			onmenu={toggleDrop}
			onsection={(id) => goto(sections.find((s) => s.id === id)?.href ?? '/')}
		/>
	</div>
	{#if briefRowMounted || hasBrief}
		<div
			class="site-header__brief"
			class:site-header__brief--open={showBriefRow}
			inert={!showBriefRow}
		>
			<div class="site-header__brief-clip">
				<div class="site-header__brief-pad"><BriefPill /></div>
			</div>
		</div>
	{/if}
</div>

{#if dropOpen}
	<button
		type="button"
		class="site-header__scrim"
		aria-label="Close menu"
		onclick={() => (dropOpen = false)}
	></button>
	<div class="site-header__drop" role="dialog" aria-label="Menu">
		<div class="site-header__drop-inner">
			<NewsMenu
				tiles={phoneTiles}
				properties={menuColumns.properties}
				markets={menuColumns.markets}
				flat
				onaction={() => goto('/analyze')}
			/>
		</div>
	</div>
{/if}

<SiteSearch bind:open={searchOpen} bind:query={searchQuery} />

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: 30;
		transition: transform 220ms ease-out;
	}

	.site-header:has(.rt-masthead__more-list) {
		z-index: 46;
	}

	.site-header--hidden {
		transform: translateY(-100%);
	}

	.site-header--plan-unknown :global(.rt-masthead-account .rt-button--primary) {
		visibility: hidden;
	}

	.site-header--member :global(.rt-masthead-account .rt-button--primary) {
		display: none;
	}

	.site-header :global(.rt-masthead__menu .rt-news-menu) {
		max-height: calc(100dvh - 9rem);
		overflow-y: auto;
		overscroll-behavior: contain;
		overscroll-behavior-x: none;
	}

	.site-header :global(.rt-masthead__menu--under-live .rt-news-menu) {
		max-height: calc(100dvh - 12.75rem);
	}

	@media (prefers-reduced-motion: reduce) {
		.site-header {
			transition: none;
		}
	}

	.site-header--mobile {
		display: none;
	}

	.site-header__brief {
		display: grid;
		grid-template-rows: 0fr;
		background: var(--rt-paper);
		transition: grid-template-rows 320ms var(--rt-motion-ease-out);
	}
	.site-header__brief--open {
		grid-template-rows: 1fr;
		animation: site-header-expand 320ms var(--rt-motion-ease-out);
	}
	.site-header__brief-clip {
		min-height: 0;
		overflow: hidden;
	}
	.site-header__brief-pad {
		box-sizing: border-box;
		max-width: 100rem;
		margin: 0 auto;
		padding: var(--rt-space-2) var(--rt-space-6);
	}
	.site-header--mobile .site-header__brief-pad {
		padding: var(--rt-space-2) var(--rt-space-4);
	}
	.site-header__slot {
		width: 100%;
		height: 3.25rem;
	}

	.site-header__drop,
	.site-header__scrim {
		display: none;
	}

	@media (max-width: 767px) {
		.site-header--desktop {
			display: none;
		}
		.site-header--mobile {
			display: block;
		}
	}

	@media (max-width: 767px) {
		.site-header--mobile {
			position: sticky;
			top: 0;
			z-index: 30;
		}

		.site-header--mobile.site-header--menu-open {
			z-index: 50;
			transform: none;
		}

		:global(.rt-search--mobile) {
			--rt-search-top: 5.75rem;
			--rt-search-bottom: calc(4.75rem + env(safe-area-inset-bottom, 0px));
		}

		.site-header__scrim {
			position: fixed;
			inset: 0;
			z-index: 70;
			display: block;
			border: 0;
			padding: 0;
			background: color-mix(in srgb, var(--rt-ink) 28%, transparent);
			animation: site-header-fade 220ms ease-out;
		}

		.site-header__drop {
			position: fixed;
			top: 0;
			bottom: 0;
			left: 0;
			z-index: 71;
			display: flex;
			flex-direction: column;
			width: min(85vw, 24rem);
			background: var(--rt-paper);
			box-shadow: var(--rt-shadow-lift);
			animation: site-header-slide 260ms var(--rt-motion-ease-out);
		}

		.site-header__drop-inner {
			flex: 1;
			min-height: 0;
			padding-top: env(safe-area-inset-top, 0px);
			overflow-y: auto;
			overscroll-behavior: contain;
			overscroll-behavior-x: none;
			padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px));
		}
	}

	@keyframes site-header-expand {
		from {
			grid-template-rows: 0fr;
		}
	}

	@keyframes site-header-slide {
		from {
			transform: translateX(-100%);
		}
	}

	@keyframes site-header-fade {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.site-header__drop,
		.site-header__scrim {
			animation: none;
		}
		.site-header__brief,
		.site-header__brief--open {
			transition: none;
			animation: none;
		}
	}
</style>
