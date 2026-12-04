<script>
	/**
	 * The site's header: the design system's Masthead, wired to this app — routes, Clerk sign-in
	 * state, and the live room. Desktop gets the full masthead with every section and the Menu
	 * dropdown (NewsMenu, canvas N2 — as drawn on the Analyze boards N4a/N4b); mobile gets the
	 * N6 bar (the bottom TabBar in the layout carries navigation there).
	 *
	 * Live is not a section. The live pill shows only while the channel is live on YouTube and
	 * opens the stream in a new tab; on desktop it sits between the search row and the sections. No tickers or market picker yet — there's no
	 * market-data API to source them from (rule 03: every number has a source).
	 */
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import { BETA } from '#lib/beta.js';
	import { page } from '$app/state';
	import { goto, afterNavigate } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { getProfile } from '#lib/forums/api.js';
	import { me } from '#lib/forums/me.svelte.js';
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import NewsMenu from '#lib/components/NewsMenu/NewsMenu.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Logo from '#lib/components/Logo/Logo.svelte';
	import SiteSearch from '#lib/SiteSearch.svelte';

	const ctx = useClerkContext();

	const sections = [
		{ id: 'menu', label: 'Menu', menu: true },
		{ id: 'news', label: 'News', href: '/' },
		{ id: 'map', label: 'Map', href: '/map' },
		{ id: 'analyze', label: 'Analyze', href: '/analyze' },
		{ id: 'funnel', label: 'Deal Funnel', href: '/funnel' },
		{ id: 'learn', label: 'Learn', href: '/learn' },
		{ id: 'forums', label: 'Forums', href: '/forums' },
		{ id: 'podcasts', label: 'Podcasts', href: '/podcasts' }
	];

	const active = $derived.by(() => {
		const path = page.url.pathname;
		if (path === '/' || path.startsWith('/news') || path.startsWith('/topics/')) return 'news';
		return sections.find((s) => s.href && s.href !== '/' && path.startsWith(s.href))?.id ?? '';
	});

	const newsMenu = {
		tiles: [
			{ icon: 'today', name: 'News brief', note: 'Today’s market news', href: '/' },
			{ icon: 'map', name: 'Map', note: 'Every home, every layer', href: '/map' },
			{ icon: 'calculator', name: 'Calculators', note: 'Run any deal', href: '/analyze' },
			{ icon: 'reply', name: 'Forums', note: 'Ask people doing it', href: '/forums' },
			{ icon: 'podcasts', name: 'Podcasts', note: 'Deals, out loud', href: '/podcasts' },
			{ icon: 'home', name: 'Get started', note: 'Never bought a rental?', href: '/start' },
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
			{ icon: 'star', name: 'Manager reviews', note: 'From verified owners', href: '/managers' },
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

	// Desktop drops the tile row — the sections row right above it already lists those places.
	const { tiles, ...menuColumns } = newsMenu;
	const tabRoutes = ['/', '/podcasts', '/analyze', '/forums', '/map'];
	const phoneTiles = tiles.filter((tile) => !tabRoutes.includes(tile.href));

	let searchOpen = $state(false);

	let menuOpen = $state(false);
	let dropOpen = $state(false);

	let hidden = $state(false);
	let lastScrollY = 0;
	let scrollPosition = $state(0);
	let mastheadHeight = $state(0);
	const SCROLL_REVEAL_ZONE = 80;
	const SCROLL_TOLERANCE = 4;

	const scrolled = $derived(scrollPosition > mastheadHeight);
	const compactShown = $derived(scrolled && (dropOpen || !hidden));

	const toggleDrop = () => (dropOpen = !dropOpen);

	function trackScroll() {
		const y = window.scrollY;
		const delta = y - lastScrollY;
		lastScrollY = y;
		scrollPosition = y;
		if (menuOpen || dropOpen || y < SCROLL_REVEAL_ZONE) hidden = false;
		else if (delta > SCROLL_TOLERANCE) hidden = true;
		else if (delta < -SCROLL_TOLERANCE) hidden = false;
	}

	$effect(() => {
		window.addEventListener('scroll', trackScroll, { passive: true });
		return () => window.removeEventListener('scroll', trackScroll);
	});

	$effect(() => {
		if (!menuOpen && !dropOpen) return;
		const root = document.documentElement;
		const { body } = document;
		const before = {
			root: root.style.overflow,
			body: body.style.overflow,
			gutter: root.style.scrollbarGutter
		};
		root.style.scrollbarGutter = 'stable';
		root.style.overflow = 'hidden';
		body.style.overflow = 'hidden';
		return () => {
			root.style.overflow = before.root;
			body.style.overflow = before.body;
			root.style.scrollbarGutter = before.gutter;
		};
	});

	afterNavigate(() => {
		menuOpen = false;
		dropOpen = false;
	});

	// Signed in: Subscribe + avatar. Membership status isn't exposed to the client yet, so a
	// subscriber still sees Subscribe (it leads to /membership, which shows their plan).
	const account = $derived(ctx.auth?.userId ? 'metered' : 'signedOut');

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
						href: status.url,
						external: true
					}
				: null;
		} catch {
			live = null;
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

<!-- Both variants render; CSS picks one by width, so the server-rendered page never flashes
     the wrong bar before hydration. -->
<div class="site-header site-header--desktop" class:site-header--hidden={hidden} bind:this={header}>
	<Masthead
		variant="desktop"
		{sections}
		{active}
		{account}
		freeLeft={null}
		avatar={me.avatarUrl || (ctx.user?.imageUrl ?? '')}
		avatarSeed={me.handle || (ctx.auth?.userId ?? '')}
		{live}
		{menuOpen}
		onsearchopen={() => (searchOpen = true)}
		onmenu={() => (menuOpen = !menuOpen)}
		onsection={(id) => goto(sections.find((s) => s.id === id)?.href ?? '/')}
		onsignin={() => goto(signInHref())}
		onsubscribe={() => (BETA ? goto(ctx.auth?.userId ? '/beta' : signInHref()) : openPlans())}
		onprofile={() => goto('/me/profile')}
		onsettings={() => goto('/me/settings/account')}
		onsignout={signOut}
	>
		{#snippet menu()}<NewsMenu {...menuColumns} onaction={() => goto('/analyze')} />{/snippet}
	</Masthead>
</div>
<div class="site-header site-header--mobile" bind:clientHeight={mastheadHeight}>
	<Masthead
		variant="mobile"
		{live}
		menuOpen={dropOpen}
		onmenu={toggleDrop}
		onsearchopen={() => (searchOpen = true)}
	/>
</div>

<div
	class="site-header__compact"
	class:site-header__compact--shown={compactShown}
	inert={!compactShown}
>
	<Button
		variant="ghost"
		size="compact"
		shape="circle"
		aria-label={dropOpen ? 'Close menu' : 'Menu'}
		aria-expanded={dropOpen}
		onclick={toggleDrop}
	>
		<Icon name={dropOpen ? 'x' : 'menu'} size={22} />
	</Button>
	<a href="/" class="site-header__compact-brand" aria-label="realtalk home">
		<Logo kind="lockup" tone="ink" size={20} />
	</a>
	<span aria-hidden="true"></span>
</div>

{#if dropOpen}
	{#if scrolled}
		<div class="site-header__scrim" aria-hidden="true" onclick={() => (dropOpen = false)}></div>
	{/if}
	<div class="site-header__drop" class:site-header__drop--floating={scrolled}>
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

<SiteSearch bind:open={searchOpen} />

<style>
	.site-header {
		position: sticky;
		top: 0;
		z-index: 30;
		transition: transform 220ms ease-out;
	}

	.site-header--hidden {
		transform: translateY(-100%);
	}

	@media (prefers-reduced-motion: reduce) {
		.site-header {
			transition: none;
		}
	}

	.site-header--mobile {
		display: none;
	}

	.site-header__compact {
		display: none;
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
			position: relative;
		}

		.site-header__compact {
			position: fixed;
			top: 0;
			left: 0;
			right: 0;
			z-index: 42;
			display: grid;
			grid-template-columns: 2.75rem 1fr 2.75rem;
			align-items: center;
			height: 3.5rem;
			box-sizing: border-box;
			padding: 0 0.75rem;
			background: var(--rt-blue);
			color: var(--rt-on-cta);
			transform: translateY(-100%);
			transition: transform 220ms ease-out;
			pointer-events: none;
		}

		.site-header__compact--shown {
			transform: none;
			pointer-events: auto;
		}

		.site-header__compact-brand {
			display: flex;
			justify-content: center;
			color: var(--rt-on-cta);
			text-decoration: none;
		}

		.site-header__compact :global(.rt-button),
		.site-header__compact :global(.rt-logo--lockup.rt-logo--ink),
		.site-header__compact :global(.rt-logo__word) {
			color: var(--rt-on-cta);
		}

		.site-header__drop {
			display: grid;
			grid-template-rows: 1fr;
			background: var(--rt-paper);
			box-shadow: inset 0 -1px 0 var(--rt-line);
			animation: site-header-expand 220ms ease-out;
		}

		.site-header__drop-inner {
			min-height: 0;
			overflow: hidden;
			padding-bottom: 1.5rem;
		}

		.site-header__scrim {
			display: block;
			position: fixed;
			inset: 0;
			z-index: 40;
			background: var(--rt-ink);
			opacity: 0.4;
		}

		.site-header__drop--floating {
			position: fixed;
			top: 3.5rem;
			left: 0;
			right: 0;
			z-index: 41;
			max-height: calc(100dvh - 3.5rem);
			overflow-y: auto;
			overscroll-behavior: contain;
			border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
			corner-shape: var(--rt-corner-shape);
			box-shadow: var(--rt-shadow-lift);
		}
	}

	@keyframes site-header-expand {
		from {
			grid-template-rows: 0fr;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.site-header__compact,
		.site-header__drop {
			transition: none;
			animation: none;
		}
	}
</style>
