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
	import { page } from '$app/state';
	import { goto, afterNavigate } from '$app/navigation';
	import Masthead from '#lib/components/Masthead/Masthead.svelte';
	import NewsMenu from '#lib/components/NewsMenu/NewsMenu.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Logo from '#lib/components/Logo/Logo.svelte';
	import { listArticles } from '#lib/articles.js';
	import { searchEntry, searchSite } from '#lib/siteSearch.js';

	const ctx = useClerkContext();

	const sections = [
		{ id: 'menu', label: 'Menu', menu: true },
		{ id: 'news', label: 'News', href: '/' },
		{ id: 'map', label: 'Map', href: '/map' },
		{ id: 'analyze', label: 'Analyze', href: '/analyze' },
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
			{
				icon: 'scale',
				name: 'Compare markets',
				note: 'Two cities, side by side',
				href: '/map?compare=AUS'
			},
			{
				icon: 'briefcase',
				name: 'My portfolio',
				note: 'Your homes, rents and cash flow',
				href: '/portfolio'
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
	const tabRoutes = ['/', '/podcasts', '/analyze', '/map'];
	const phoneTiles = tiles.filter((tile) => !tabRoutes.includes(tile.href));

	const sectionIcons = {
		news: 'today',
		map: 'map',
		analyze: 'analyze',
		forums: 'reply',
		podcasts: 'podcasts'
	};

	const pageEntries = [
		...tiles.map((tile) => searchEntry({ ...tile, kind: 'Page' })),
		...sections
			.filter((s) => s.href)
			.map((s) =>
				searchEntry({ name: s.label, icon: sectionIcons[s.id], href: s.href, kind: 'Page' })
			),
		...newsMenu.markets.map((m) =>
			searchEntry({
				name: m.name,
				note: m.code ?? 'Every market we cover',
				icon: 'pin',
				href: m.href,
				kind: 'Market',
				keywords: ['market', 'city']
			})
		),
		...newsMenu.properties.map((p) =>
			searchEntry({
				name: p.label,
				icon: 'home',
				href: p.href,
				kind: 'Property type',
				keywords: ['property']
			})
		),
		...newsMenu.calculators.map((c) =>
			searchEntry({
				...c,
				icon: 'calculator',
				kind: 'Calculator',
				keywords: ['calculator', 'analyze']
			})
		)
	];
	const suggestedEntries = pageEntries.filter((entry) => entry.kind === 'Page');

	let searchQuery = $state('');
	let articleEntries = $state([]);
	let articlesRequested = false;

	function loadArticlesForSearch() {
		if (articlesRequested) return;
		articlesRequested = true;
		listArticles()
			.then((articles) => {
				articleEntries = articles.map((a) =>
					searchEntry({
						name: a.headline,
						note: [a.topicLabel, a.outlet].filter(Boolean).join(' · '),
						icon: 'book',
						href: a.href,
						kind: 'Article',
						keywords: [a.dek, a.author]
					})
				);
			})
			.catch(() => {
				articlesRequested = false;
			});
	}

	$effect(() => {
		if (searchQuery.trim()) loadArticlesForSearch();
	});

	const searchResults = $derived(
		searchSite(searchQuery, [...pageEntries, ...articleEntries], suggestedEntries)
	);

	function openResult(result) {
		searchQuery = '';
		goto(result.href);
	}

	let menuOpen = $state(false);
	let dropOpen = $state(false);

	let hidden = $state(false);
	let lastScrollY = 0;
	let scrollPosition = $state(0);
	let mastheadHeight = $state(0);
	const SCROLL_REVEAL_ZONE = 80;
	const SCROLL_TOLERANCE = 4;

	const compactShown = $derived(dropOpen || (scrollPosition > mastheadHeight && !hidden));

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

	let bar = $state('default');
	$effect(() => {
		const requested = page.url.searchParams.get('bar');
		try {
			if (requested) sessionStorage.setItem('rt-bar', requested);
			bar = requested ?? sessionStorage.getItem('rt-bar') ?? 'default';
		} catch {
			bar = requested ?? 'default';
		}
	});
	afterNavigate(() => {
		menuOpen = false;
		dropOpen = false;
	});

	// Signed in: Subscribe + avatar. Membership status isn't exposed to the client yet, so a
	// subscriber still sees Subscribe (it leads to /membership, which shows their plan).
	const account = $derived(ctx.auth?.userId ? 'metered' : 'signedOut');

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
		{bar}
		{sections}
		{active}
		{account}
		freeLeft={null}
		avatar={ctx.user?.imageUrl ?? ''}
		{live}
		{menuOpen}
		bind:query={searchQuery}
		results={searchResults}
		onselect={openResult}
		onmenu={() => (menuOpen = !menuOpen)}
		onsection={(id) => goto(sections.find((s) => s.id === id)?.href ?? '/')}
		onsignin={() => goto('/auth')}
		onsubscribe={() => goto('/membership')}
		onaccount={() => goto('/me')}
	>
		{#snippet menu()}<NewsMenu {...menuColumns} onaction={() => goto('/analyze')} />{/snippet}
	</Masthead>
</div>
<div class="site-header site-header--mobile" bind:clientHeight={mastheadHeight}>
	<Masthead
		variant="mobile"
		{live}
		menuOpen={dropOpen}
		onmenu={() => (dropOpen = !dropOpen)}
		bind:query={searchQuery}
		results={searchResults}
		onselect={openResult}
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
		onclick={() => (dropOpen = !dropOpen)}
	>
		<Icon name={dropOpen ? 'x' : 'menu'} size={22} />
	</Button>
	<a href="/" class="site-header__compact-brand" aria-label="realtalk home">
		<Logo kind="lockup" tone="ink" size={20} />
	</a>
	<span aria-hidden="true"></span>
</div>

{#if dropOpen}
	<div class="site-header__scrim" aria-hidden="true" onclick={() => (dropOpen = false)}></div>
	<div class="site-header__drop">
		<NewsMenu
			tiles={phoneTiles}
			properties={menuColumns.properties}
			markets={menuColumns.markets}
			flat
			onaction={() => goto('/analyze')}
		/>
	</div>
{/if}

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

	.site-header__scrim {
		position: fixed;
		inset: 0;
		z-index: 40;
		background: var(--rt-ink);
		opacity: 0.4;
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
			background: var(--rt-paper);
			box-shadow: inset 0 -1px 0 var(--rt-line);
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
			color: var(--rt-ink);
			text-decoration: none;
		}

		.site-header__drop {
			position: fixed;
			top: 3.5rem;
			left: 0;
			right: 0;
			z-index: 41;
			box-sizing: border-box;
			max-height: calc(100dvh - 3.5rem);
			overflow-y: auto;
			overscroll-behavior: contain;
			padding: 0 0 calc(1.5rem + env(safe-area-inset-bottom, 0px));
			background: var(--rt-paper);
			border-radius: 0 0 var(--rt-radius-squircle-24) var(--rt-radius-squircle-24);
			corner-shape: var(--rt-corner-shape);
			box-shadow: var(--rt-shadow-lift);
			animation: site-header-down 220ms ease-out;
		}
	}

	@keyframes site-header-down {
		from {
			transform: translateY(-100%);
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
